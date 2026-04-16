import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

// ============================================================
// Types (shared with frontend)
// ============================================================
type ConsultationType = 'transport_only' | 'medical_maas';

// ============================================================
// 1. requestBooking — 介護タクシー予約（既存・維持）
//
// 目的: 条件に合致する空き車両を検索し、重複予約を防ぎながら
//       予約リクエストを作成する。
// ============================================================
export const requestBooking = functions.https.onCall(async (data, context) => {
  // 1. 認証チェック
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      '予約を行うにはログインが必要です。'
    );
  }

  const {
    patientId,
    pickupDatetime,     // ISO 8601形式 (例: "2026-04-20T10:00:00+09:00")
    pickupLocation,
    dropoffLocation,
    requiresWheelchair,
    useInsurance,
  } = data;

  // 入力バリデーション
  if (!patientId || !pickupDatetime || !pickupLocation || !dropoffLocation) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      '必須パラメータが不足しています。'
    );
  }

  const requestedTimeMs = new Date(pickupDatetime).getTime();
  if (isNaN(requestedTimeMs)) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'pickupDatetime の形式が不正です。ISO 8601形式で指定してください。'
    );
  }

  // 予約の前後1時間をブロック
  const BUFFER_TIME_MS = 60 * 60 * 1000;

  try {
    const result = await db.runTransaction(async (transaction) => {

      // A. 条件に合う車両を検索
      let vehicleQuery = db.collection('vehicles').where('status', '==', 'available');
      if (requiresWheelchair) vehicleQuery = vehicleQuery.where('isWheelchairAccessible', '==', true);
      if (useInsurance) vehicleQuery = vehicleQuery.where('acceptsInsurance', '==', true);

      const vehiclesSnapshot = await transaction.get(vehicleQuery);
      if (vehiclesSnapshot.empty) {
        throw new functions.https.HttpsError(
          'not-found',
          '条件に合致する車両が見つかりません。条件を変更してお試しください。'
        );
      }

      let availableVehicle = null;

      // B. 重複チェック（前後1時間バッファ）
      for (const doc of vehiclesSnapshot.docs) {
        const conflictingSnapshot = await transaction.get(
          db.collection('bookings')
            .where('vehicleId', '==', doc.id)
            .where('status', 'in', ['pending', 'confirmed', 'in_progress'])
        );

        let isConflict = false;
        for (const bookingDoc of conflictingSnapshot.docs) {
          const existingTimeMs = new Date(bookingDoc.data().pickupDatetime).getTime();
          if (Math.abs(existingTimeMs - requestedTimeMs) < BUFFER_TIME_MS) {
            isConflict = true;
            break;
          }
        }

        if (!isConflict) {
          availableVehicle = { id: doc.id, ...doc.data() };
          break;
        }
      }

      if (!availableVehicle) {
        throw new functions.https.HttpsError(
          'resource-exhausted',
          '指定された日時は、条件に合う全ての車両が予約済みです。別の日時をご検討ください。'
        );
      }

      // C. 予約データの書き込み
      const newBookingRef = db.collection('bookings').doc();
      const bookingData = {
        bookingId: newBookingRef.id,
        patientId,
        requestedBy: context.auth.uid,
        operatorId: (availableVehicle as Record<string, unknown>).operatorId,
        vehicleId: availableVehicle.id,
        maasUnitId: null,
        consultationType: 'transport_only' as ConsultationType,
        pickupDatetime,
        pickupLocation,
        dropoffLocation,
        status: 'pending',
        requiresWheelchair: requiresWheelchair ?? false,
        useInsurance: useInsurance ?? false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      transaction.set(newBookingRef, bookingData);

      return {
        success: true,
        bookingId: newBookingRef.id,
        vehicle: availableVehicle,
      };
    });

    return result;

  } catch (error) {
    console.error('[requestBooking] Transaction failed:', error);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', '予約処理中にシステムエラーが発生しました。', error);
  }
});

// ============================================================
// 2. requestMaaSBooking — 医療MaaS予約（新規）
//
// 目的: 介護タクシー予約 + 医療MaaS号の確保を同一トランザクション
//       で行い、どちらか一方でも取れない場合は全体をキャンセル。
//       PDFの「交通+医療の一体化」コンセプトを実装。
// ============================================================
export const requestMaaSBooking = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', '予約を行うにはログインが必要です。');
  }

  const {
    patientId,
    pickupDatetime,
    pickupLocation,
    dropoffLocation,
    requiresWheelchair,
    useInsurance,
    preferredMaasUnitId, // クライアントからの医療MaaS号の希望
  } = data;

  if (!patientId || !pickupDatetime || !pickupLocation) {
    throw new functions.https.HttpsError('invalid-argument', '必須パラメータが不足しています。');
  }

  const requestedTimeMs = new Date(pickupDatetime).getTime();
  const BUFFER_TIME_MS = 60 * 60 * 1000;

  try {
    const result = await db.runTransaction(async (transaction) => {

      // A. 介護タクシー車両を確保（requestBookingと同じロジック）
      let vehicleQuery = db.collection('vehicles').where('status', '==', 'available');
      if (requiresWheelchair) vehicleQuery = vehicleQuery.where('isWheelchairAccessible', '==', true);
      if (useInsurance) vehicleQuery = vehicleQuery.where('acceptsInsurance', '==', true);

      const vehiclesSnapshot = await transaction.get(vehicleQuery);
      if (vehiclesSnapshot.empty) {
        throw new functions.https.HttpsError('not-found', '条件に合致する介護タクシー車両が見つかりません。');
      }

      let availableVehicle: Record<string, unknown> | null = null;
      for (const doc of vehiclesSnapshot.docs) {
        const conflictingSnapshot = await transaction.get(
          db.collection('bookings')
            .where('vehicleId', '==', doc.id)
            .where('status', 'in', ['pending', 'confirmed', 'in_progress'])
        );
        let isConflict = false;
        for (const b of conflictingSnapshot.docs) {
          if (Math.abs(new Date(b.data().pickupDatetime).getTime() - requestedTimeMs) < BUFFER_TIME_MS) {
            isConflict = true; break;
          }
        }
        if (!isConflict) { availableVehicle = { id: doc.id, ...doc.data() }; break; }
      }

      if (!availableVehicle) {
        throw new functions.https.HttpsError(
          'resource-exhausted', '指定日時の介護タクシーが全て予約済みです。'
        );
      }

      // B. 医療MaaS号を確保
      let maasUnitId: string | null = null;
      let maasQuery = db.collection('maasUnits').where('isAvailable', '==', true);

      if (preferredMaasUnitId) {
        // 希望のMaaS号が指定された場合、それを優先チェック
        const preferredDoc = await transaction.get(db.collection('maasUnits').doc(preferredMaasUnitId));
        if (preferredDoc.exists && preferredDoc.data()?.isAvailable) {
          maasUnitId = preferredMaasUnitId;
        }
      }

      if (!maasUnitId) {
        const maasSnapshot = await transaction.get(maasQuery);
        if (maasSnapshot.empty) {
          throw new functions.https.HttpsError(
            'resource-exhausted',
            '現在、空き医療MaaS号がありません。後日改めてお試しください。'
          );
        }
        // MaaS号の予約重複チェック
        for (const maasDoc of maasSnapshot.docs) {
          const maasBookingsSnapshot = await transaction.get(
            db.collection('bookings')
              .where('maasUnitId', '==', maasDoc.id)
              .where('status', 'in', ['pending', 'confirmed', 'in_progress'])
          );
          let isConflict = false;
          for (const b of maasBookingsSnapshot.docs) {
            if (Math.abs(new Date(b.data().pickupDatetime).getTime() - requestedTimeMs) < BUFFER_TIME_MS) {
              isConflict = true; break;
            }
          }
          if (!isConflict) { maasUnitId = maasDoc.id; break; }
        }
      }

      if (!maasUnitId) {
        throw new functions.https.HttpsError(
          'resource-exhausted', '指定日時の医療MaaS号が全て稼働中です。'
        );
      }

      // C. 予約データ書き込み（タクシー + 医療MaaS 一体化）
      const newBookingRef = db.collection('bookings').doc();
      const bookingData = {
        bookingId: newBookingRef.id,
        patientId,
        requestedBy: context.auth.uid,
        operatorId: availableVehicle.operatorId,
        vehicleId: availableVehicle.id,
        maasUnitId,
        consultationType: 'medical_maas' as ConsultationType,
        pickupDatetime,
        pickupLocation,
        dropoffLocation: dropoffLocation ?? '遠隔診察（車内）',
        status: 'pending',
        requiresWheelchair: requiresWheelchair ?? false,
        useInsurance: useInsurance ?? false,
        medicalNotes: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      transaction.set(newBookingRef, bookingData);

      return {
        success: true,
        bookingId: newBookingRef.id,
        vehicle: availableVehicle,
        maasUnitId,
      };
    });

    return result;

  } catch (error) {
    console.error('[requestMaaSBooking] Transaction failed:', error);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', '医療MaaS予約処理中にエラーが発生しました。', error);
  }
});

// ============================================================
// 3. submitVitals — 看護師バイタル送信（新規）
//
// 目的: 医療MaaS号内でバイタルを計測した看護師が送信する。
//       遠隔医師への通知と予約レコードへのバイタル紐付けを行う。
// ============================================================
export const submitVitals = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', '認証が必要です。');
  }

  const {
    bookingId,
    patientId,
    bloodPressureSystolic,
    bloodPressureDiastolic,
    heartRate,
    bodyTemperature,
    oxygenSaturation,
    weight,
    notes,
  } = data;

  if (!bookingId || !patientId) {
    throw new functions.https.HttpsError('invalid-argument', 'bookingId と patientId は必須です。');
  }

  try {
    // バイタルをサブコレクションに保存
    const vitalsRef = db
      .collection('bookings')
      .doc(bookingId)
      .collection('vitals')
      .doc();

    const vitalsData = {
      vitalsId: vitalsRef.id,
      bookingId,
      patientId,
      recordedBy: context.auth.uid,
      recordedAt: admin.firestore.FieldValue.serverTimestamp(),
      bloodPressureSystolic: bloodPressureSystolic ?? null,
      bloodPressureDiastolic: bloodPressureDiastolic ?? null,
      heartRate: heartRate ?? null,
      bodyTemperature: bodyTemperature ?? null,
      oxygenSaturation: oxygenSaturation ?? null,
      weight: weight ?? null,
      notes: notes ?? null,
    };

    await vitalsRef.set(vitalsData);

    // 予約レコードに「バイタル送信済み」フラグを更新
    await db.collection('bookings').doc(bookingId).update({
      vitalsSentAt: admin.firestore.FieldValue.serverTimestamp(),
      vitalsSentBy: context.auth.uid,
    });

    console.log(`[submitVitals] Vitals submitted for booking ${bookingId}`);

    return {
      success: true,
      vitalsId: vitalsRef.id,
      message: 'バイタルを遠隔医師に送信しました。',
    };

  } catch (error) {
    console.error('[submitVitals] Error:', error);
    throw new functions.https.HttpsError('internal', 'バイタル送信中にエラーが発生しました。', error);
  }
});

// ============================================================
// 4. updateBookingStatus — 予約ステータス更新（事業者用）
//
// 目的: 事業者が予約の承認/お断り/配車開始/完了を行う。
// ============================================================
export const updateBookingStatus = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', '認証が必要です。');
  }

  const { bookingId, newStatus } = data;
  const validStatuses = ['confirmed', 'cancelled', 'in_progress', 'completed'];

  if (!bookingId || !newStatus || !validStatuses.includes(newStatus)) {
    throw new functions.https.HttpsError('invalid-argument', '無効なパラメータです。');
  }

  try {
    const bookingRef = db.collection('bookings').doc(bookingId);
    const bookingDoc = await bookingRef.get();

    if (!bookingDoc.exists) {
      throw new functions.https.HttpsError('not-found', '予約が見つかりません。');
    }

    await bookingRef.update({
      status: newStatus,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedBy: context.auth.uid,
    });

    return { success: true, bookingId, newStatus };

  } catch (error) {
    console.error('[updateBookingStatus] Error:', error);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', 'ステータス更新中にエラーが発生しました。', error);
  }
});
