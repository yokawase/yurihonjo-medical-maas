// --- 役割定義 ---
// family: 要介護者の家族
// care_manager: ケアマネージャー
// operator: 介護タクシー事業者
// nurse: 訪問看護師（医療MaaS号に乗車）
// remote_doctor: 遠隔医師（オンライン診察担当）
export type Role = 'family' | 'care_manager' | 'operator' | 'nurse' | 'remote_doctor';

// 予約種別: 移送のみ / 医療MaaS（移送+遠隔診察）
export type ConsultationType = 'transport_only' | 'medical_maas';

export interface Patient {
  id: string;
  name: string;
  age: number;
  address: string; // 由利本荘市内の居住地区
  requiresWheelchair: boolean;
  hasNursingInsurance: boolean;
  careLevel: string; // 要支援1〜2 / 要介護1〜5
  isUrgent?: boolean; // 緊急対応フラグ
  medicalHistory?: string; // 既往歴メモ
}

export interface Operator {
  id: string;
  name: string;
  phoneNumber?: string;
  operatingHours?: string; // 例: "08:00-18:00"
}

export interface Vehicle {
  id: string;
  operatorId: string;
  name: string;
  isWheelchairAccessible: boolean;
  acceptsInsurance: boolean;
  status?: 'available' | 'in_use' | 'maintenance';
}

// 医療MaaS号（医療機器搭載移動診察室）
export interface MaaSUnit {
  id: string;
  name: string; // 例: "医療MaaS1号（鳥海エリア）"
  isAvailable: boolean;
  coverageArea: string; // 対応エリア
  equippedDevices: string[]; // 搭載医療機器
  currentNurse?: string; // 乗車中の看護師名
  assignedDoctorId?: string; // 担当遠隔医師ID
}

// バイタルデータ（看護師が現地で計測）
export interface Vitals {
  bookingId: string;
  patientId: string;
  recordedAt: string;
  bloodPressureSystolic?: number;  // 収縮期血圧
  bloodPressureDiastolic?: number; // 拡張期血圧
  heartRate?: number;              // 心拍数
  bodyTemperature?: number;        // 体温
  oxygenSaturation?: number;      // SpO2
  weight?: number;                 // 体重(kg)
  notes?: string;                  // 特記事項
}

export interface Booking {
  id: string;
  patientId: string;
  operatorId: string;
  vehicleId?: string;
  maasUnitId?: string; // 医療MaaS号との紐付け
  consultationType: ConsultationType;
  pickupDatetime: string;
  pickupLocation: string;
  dropoffLocation: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  requiresWheelchair: boolean;
  useInsurance: boolean;
  medicalNotes?: string; // 診療連絡事項（看護師→医師）
  requestedBy?: string; // 予約操作者UID
}
