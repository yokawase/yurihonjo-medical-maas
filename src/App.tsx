import React, { useState } from 'react';
import {
  Car, Calendar, MapPin, CheckCircle, XCircle, AlertCircle,
  Stethoscope, Activity, Users, HeartPulse, LayoutDashboard,
  ClipboardList, Video
} from 'lucide-react';
import { Role, Patient, Operator, Vehicle, Booking, MaaSUnit, ConsultationType } from './types';
import FamilyBookingSearch from './components/FamilyBookingSearch';
import NurseDashboard from './components/NurseDashboard';
import RemoteDoctorDashboard from './components/RemoteDoctorDashboard';
import ImpactDashboard from './components/ImpactDashboard';

// ============================================================
// Mock Data — PDFの由利本荘市データに基づいて拡充
// ============================================================

const MOCK_PATIENTS: Patient[] = [
  {
    id: 'p1',
    name: '佐藤 トメ（82歳）',
    age: 82,
    address: '鳥海地区',
    requiresWheelchair: true,
    hasNursingInsurance: true,
    careLevel: '要介護3',
    isUrgent: false,
    medicalHistory: '高血圧・糖尿病・変形性膝関節症',
  },
  {
    id: 'p2',
    name: '鈴木 一郎（78歳）',
    age: 78,
    address: '矢島地区',
    requiresWheelchair: false,
    hasNursingInsurance: true,
    careLevel: '要介護1',
    isUrgent: false,
    medicalHistory: '慢性心不全（安定期）・高血圧',
  },
  {
    id: 'p3',
    name: '工藤 ハル（91歳）',
    age: 91,
    address: '由利地区',
    requiresWheelchair: true,
    hasNursingInsurance: true,
    careLevel: '要介護5',
    isUrgent: true,
    medicalHistory: '認知症（中等度）・心房細動・骨粗鬆症',
  },
];

const MOCK_OPERATORS: Operator[] = [
  { id: 'o1', name: '由利本荘ケアタクシー', phoneNumber: '0184-22-xxxx', operatingHours: '07:00-19:00' },
  { id: 'o2', name: 'まごころ福祉タクシー', phoneNumber: '0184-33-xxxx', operatingHours: '08:00-18:00' },
  { id: 'o3', name: '鳥海おでかけサポート', phoneNumber: '0184-55-xxxx', operatingHours: '08:00-17:00' },
];

const MOCK_VEHICLES: Vehicle[] = [
  { id: 'v1', operatorId: 'o1', name: '車両A (ハイエース)', isWheelchairAccessible: true, acceptsInsurance: true, status: 'available' },
  { id: 'v2', operatorId: 'o1', name: '車両B (ノア)', isWheelchairAccessible: false, acceptsInsurance: true, status: 'available' },
  { id: 'v3', operatorId: 'o2', name: '車両C (キャラバン)', isWheelchairAccessible: true, acceptsInsurance: false, status: 'available' },
  { id: 'v4', operatorId: 'o3', name: '車両D (シエンタ)', isWheelchairAccessible: true, acceptsInsurance: true, status: 'available' },
];

// 医療MaaS号（移動診察室）— PDFのコンセプトより
const MOCK_MAAS_UNITS: MaaSUnit[] = [
  {
    id: 'm1',
    name: '医療MaaS1号（鳥海エリア）',
    isAvailable: true,
    coverageArea: '鳥海地区・矢島地区',
    equippedDevices: ['デジタル聴診器', 'ポータブルECG', '超音波装置', '血圧計'],
    currentNurse: '田中 恵子 看護師',
    assignedDoctorId: 'doc1',
  },
  {
    id: 'm2',
    name: '医療MaaS2号（矢島エリア）',
    isAvailable: false,
    coverageArea: '矢島地区・由利地区',
    equippedDevices: ['デジタル聴診器', 'ポータブルECG', '血圧計'],
    currentNurse: '佐々木 美穂 看護師',
    assignedDoctorId: 'doc2',
  },
];

// ============================================================
// ロールのメタデータ
// ============================================================
const ROLE_META: Record<Role, { label: string; icon: React.ReactNode; color: string; desc: string }> = {
  family: {
    label: '家族・ご本人',
    icon: <Users className="w-5 h-5" />,
    color: 'emerald',
    desc: '介護タクシーを予約する',
  },
  care_manager: {
    label: 'ケアマネ',
    icon: <ClipboardList className="w-5 h-5" />,
    color: 'teal',
    desc: '担当利用者を代理予約',
  },
  operator: {
    label: '事業者',
    icon: <Car className="w-5 h-5" />,
    color: 'stone',
    desc: '予約リクエストを管理',
  },
  nurse: {
    label: '訪問看護師',
    icon: <Stethoscope className="w-5 h-5" />,
    color: 'teal',
    desc: '本日のスケジュール・バイタル',
  },
  remote_doctor: {
    label: '遠隔医師',
    icon: <Video className="w-5 h-5" />,
    color: 'blue',
    desc: '待機患者・遠隔診察',
  },
};

// ============================================================
// App
// ============================================================
export default function App() {
  const [role, setRole] = useState<Role>('family');
  const [bookings, setBookings] = useState<Booking[]>([]);
  // 初期画面（ランディング）表示フラグ
  const [showLanding, setShowLanding] = useState<boolean>(true);

  const handleFamilyBook = (
    vehicle: Vehicle,
    date: string,
    time: string,
    requiresWheelchair: boolean,
    useInsurance: boolean,
    consultationType: ConsultationType,
    maasUnitId?: string,
  ) => {
    const newBooking: Booking = {
      id: `b${Date.now()}`,
      patientId: MOCK_PATIENTS[0].id,
      operatorId: vehicle.operatorId,
      vehicleId: vehicle.id,
      maasUnitId,
      consultationType,
      pickupDatetime: `${date} ${time}`,
      pickupLocation: '鳥海地区',
      dropoffLocation: consultationType === 'medical_maas' ? '（遠隔診察 / 由利組合総合病院）' : '由利組合総合病院',
      status: 'pending',
      requiresWheelchair,
      useInsurance,
    };
    setBookings(prev => [...prev, newBooking]);
    setRole('operator'); // デモ用：事業者画面へ遷移
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 font-sans">
      {/* ===== ヘッダー ===== */}
      <header className="bg-emerald-800 text-white shadow-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3">
          {/* タイトル行 */}
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => setShowLanding(true)}
              className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
            >
              <div className="bg-emerald-600 rounded-xl p-1.5">
                <HeartPulse className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h1 className="text-lg font-black tracking-tight leading-tight">由利本荘 医療MaaS</h1>
                <p className="text-emerald-200 text-xs">統合ケアモビリティプラットフォーム</p>
              </div>
            </button>
            <button
              onClick={() => setShowLanding(true)}
              className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 px-3 py-2 rounded-xl text-sm font-bold transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">概要</span>
            </button>
          </div>
          {/* ロール切替 */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(Object.keys(ROLE_META) as Role[]).map((r) => (
              <button
                key={r}
                id={`role-${r}`}
                onClick={() => { setRole(r); setShowLanding(false); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all flex-shrink-0 ${
                  role === r && !showLanding
                    ? 'bg-white text-emerald-800 shadow-md'
                    : 'bg-emerald-700 text-emerald-100 hover:bg-emerald-600'
                }`}
              >
                {ROLE_META[r].icon}
                {ROLE_META[r].label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ===== メインコンテンツ ===== */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* ランディング（概要/インパクトダッシュボード） */}
        {showLanding && <ImpactDashboard />}

        {/* 家族ビュー */}
        {!showLanding && role === 'family' && (
          <FamilyBookingSearch
            operators={MOCK_OPERATORS}
            vehicles={MOCK_VEHICLES}
            maasUnits={MOCK_MAAS_UNITS}
            onBook={handleFamilyBook}
          />
        )}

        {/* ケアマネビュー */}
        {!showLanding && role === 'care_manager' && (
          <CareManagerView
            bookings={bookings}
            setBookings={setBookings}
            patients={MOCK_PATIENTS}
          />
        )}

        {/* 事業者ビュー */}
        {!showLanding && role === 'operator' && (
          <OperatorDashboard
            bookings={bookings}
            setBookings={setBookings}
            patients={MOCK_PATIENTS}
          />
        )}

        {/* 看護師ビュー */}
        {!showLanding && role === 'nurse' && (
          <NurseDashboard
            bookings={bookings}
            patients={MOCK_PATIENTS}
            maasUnits={MOCK_MAAS_UNITS}
          />
        )}

        {/* 遠隔医師ビュー */}
        {!showLanding && role === 'remote_doctor' && (
          <RemoteDoctorDashboard
            patients={MOCK_PATIENTS}
            maasUnits={MOCK_MAAS_UNITS}
          />
        )}
      </main>
    </div>
  );
}

// ============================================================
// CareManagerView — ケアマネージャー向けビュー
// ============================================================
function CareManagerView({
  bookings,
  setBookings,
  patients,
}: {
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  patients: Patient[];
}) {
  const [selectedPatient, setSelectedPatient] = useState<string>(patients[0].id);
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [pickup, setPickup] = useState<string>('');
  const [dropoff, setDropoff] = useState<string>('由利組合総合病院');
  const [searchResults, setSearchResults] = useState<Vehicle[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);

  const patient = patients.find(p => p.id === selectedPatient)!;

  const handleSearch = () => {
    if (!date || !time || !pickup) {
      setErrorMsg('日付・時間・迎車場所をすべて入力してください。');
      return;
    }
    setErrorMsg('');
    setTimeout(() => {
      const results = MOCK_VEHICLES.filter(v => {
        if (patient.requiresWheelchair && !v.isWheelchairAccessible) return false;
        if (patient.hasNursingInsurance && !v.acceptsInsurance) return false;
        return true;
      });
      setSearchResults(results);
    }, 700);
  };

  const handleBook = (vehicle: Vehicle) => {
    const newBooking: Booking = {
      id: `b${Date.now()}`,
      patientId: patient.id,
      operatorId: vehicle.operatorId,
      vehicleId: vehicle.id,
      consultationType: 'transport_only',
      pickupDatetime: `${date} ${time}`,
      pickupLocation: pickup,
      dropoffLocation: dropoff,
      status: 'pending',
      requiresWheelchair: patient.requiresWheelchair,
      useInsurance: patient.hasNursingInsurance,
    };
    setBookings(prev => [...prev, newBooking]);
    setSearchResults(null);
    setBookingSuccess(true);
    setTimeout(() => setBookingSuccess(false), 4000);
  };

  return (
    <div className="grid md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-6">
        {/* 成功メッセージ */}
        {bookingSuccess && (
          <div className="bg-emerald-100 border-2 border-emerald-400 rounded-2xl p-5 flex items-center gap-3">
            <CheckCircle className="w-7 h-7 text-emerald-600 shrink-0" />
            <p className="text-emerald-800 font-bold text-xl">予約リクエストを送信しました。事業者の承認をお待ちください。</p>
          </div>
        )}

        {/* エラーメッセージ */}
        {errorMsg && (
          <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-5 flex items-center gap-3">
            <AlertCircle className="w-7 h-7 text-red-500 shrink-0" />
            <p className="text-red-800 font-bold text-xl">{errorMsg}</p>
          </div>
        )}

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-emerald-600" />
            タクシー空車検索・予約（代理）
          </h2>

          <div className="space-y-5">
            {/* 患者選択 */}
            <div>
              <label className="block text-lg font-bold text-stone-700 mb-2">対象の利用者</label>
              <select
                className="w-full p-4 text-xl border-2 border-stone-300 rounded-xl bg-stone-50 focus:border-emerald-500"
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
              >
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name} — {p.careLevel}</option>
                ))}
              </select>
            </div>

            {/* 患者情報バッジ */}
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 flex flex-wrap gap-2">
              <span className="bg-stone-200 text-stone-700 px-3 py-1 rounded-lg font-bold text-sm">{patient.careLevel}</span>
              <span className="bg-stone-200 text-stone-700 px-3 py-1 rounded-lg font-bold text-sm">📍 {patient.address}</span>
              {patient.requiresWheelchair && <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg font-bold text-sm">🦽 車椅子必須</span>}
              {patient.hasNursingInsurance && <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg font-bold text-sm">💳 介護保険</span>}
              {patient.isUrgent && <span className="bg-red-100 text-red-800 px-3 py-1 rounded-lg font-bold text-sm">⚡ 優先対応</span>}
              {patient.medicalHistory && <span className="bg-amber-50 text-amber-800 px-3 py-1 rounded-lg text-sm">{patient.medicalHistory}</span>}
            </div>

            {/* 日時 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-lg font-bold text-stone-700 mb-2">利用日</label>
                <input type="date" className="w-full p-4 text-xl border-2 border-stone-300 rounded-xl bg-stone-50 focus:border-emerald-500" value={date} onChange={e => setDate(e.target.value)} />
              </div>
              <div>
                <label className="block text-lg font-bold text-stone-700 mb-2">希望時間</label>
                <input type="time" className="w-full p-4 text-xl border-2 border-stone-300 rounded-xl bg-stone-50 focus:border-emerald-500" value={time} onChange={e => setTime(e.target.value)} />
              </div>
            </div>

            {/* 場所 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-lg font-bold text-stone-700 mb-2">迎車場所</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-4.5 w-5 h-5 text-stone-400" />
                  <input type="text" className="w-full pl-10 p-4 text-lg border-2 border-stone-300 rounded-xl bg-stone-50 focus:border-emerald-500" value={pickup} placeholder={patient.address} onChange={e => setPickup(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-lg font-bold text-stone-700 mb-2">目的地</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-4.5 w-5 h-5 text-stone-400" />
                  <input type="text" className="w-full pl-10 p-4 text-lg border-2 border-stone-300 rounded-xl bg-stone-50 focus:border-emerald-500" value={dropoff} onChange={e => setDropoff(e.target.value)} />
                </div>
              </div>
            </div>

            <button
              onClick={handleSearch}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xl font-bold py-5 px-4 rounded-2xl flex items-center justify-center gap-2 transition-colors shadow-md"
            >
              空車を検索する
            </button>
          </div>
        </div>

        {searchResults && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold">検索結果 ({searchResults.length}件)</h3>
            {searchResults.length === 0 ? (
              <div className="bg-white p-6 rounded-2xl border text-center text-stone-500">
                条件に合致する空車が見つかりませんでした。
              </div>
            ) : (
              searchResults.map(vehicle => {
                const operator = MOCK_OPERATORS.find(o => o.id === vehicle.operatorId);
                return (
                  <div key={vehicle.id} className="bg-white p-5 rounded-2xl border-2 border-stone-200 shadow-sm flex justify-between items-center hover:border-emerald-300 transition-colors">
                    <div>
                      <h4 className="font-bold text-xl">{operator?.name}</h4>
                      <p className="text-stone-500">{vehicle.name}</p>
                      <div className="flex gap-2 mt-2">
                        {vehicle.isWheelchairAccessible && <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-md font-bold">🦽 車椅子可</span>}
                        {vehicle.acceptsInsurance && <span className="text-sm bg-emerald-100 text-emerald-800 px-2 py-1 rounded-md font-bold">💳 保険OK</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => handleBook(vehicle)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl text-lg font-bold transition-colors shadow"
                    >
                      予約
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* サイドバー: 現在の予約状況 */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold">現在の予約状況</h3>
        {bookings.length === 0 ? (
          <p className="text-stone-500">予約はありません</p>
        ) : (
          <div className="space-y-3">
            {bookings.map(booking => (
              <BookingCard key={booking.id} booking={booking} patients={patients} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// BookingCard — 予約カード（共通）
// ============================================================
function BookingCard({ booking, patients }: { key?: React.Key; booking: Booking; patients: Patient[] }) {
  const patient = patients.find(p => p.id === booking.patientId);
  const operator = MOCK_OPERATORS.find(o => o.id === booking.operatorId);
  const statusConfig = {
    pending:     { label: 'リクエスト中', cls: 'bg-amber-100 text-amber-800' },
    confirmed:   { label: '予約確定',     cls: 'bg-emerald-100 text-emerald-800' },
    in_progress: { label: '対応中',       cls: 'bg-blue-100 text-blue-800' },
    completed:   { label: '完了',         cls: 'bg-stone-100 text-stone-600' },
    cancelled:   { label: 'キャンセル',   cls: 'bg-red-100 text-red-800' },
  };
  const sc = statusConfig[booking.status];
  return (
    <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm text-sm">
      <div className="flex justify-between items-start mb-2">
        <span className={`px-2 py-1 rounded-md text-xs font-bold ${sc.cls}`}>{sc.label}</span>
        <span className="text-stone-500 text-xs">{booking.pickupDatetime}</span>
      </div>
      {booking.consultationType === 'medical_maas' && (
        <span className="inline-block mb-2 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-md font-bold">🏥 医療MaaS</span>
      )}
      <p className="font-bold">{operator?.name}</p>
      <p className="text-stone-600">{patient?.name}</p>
      <div className="mt-2 pt-2 border-t border-stone-100 text-stone-500 flex flex-col gap-1">
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {booking.pickupLocation}</span>
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {booking.dropoffLocation}</span>
      </div>
    </div>
  );
}

// ============================================================
// OperatorDashboard — 事業者ダッシュボード
// ============================================================

function OperatorDashboard({
  bookings,
  setBookings,
  patients,
}: {
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  patients: Patient[];
}) {
  const myOperatorId = 'o1';
  const myBookings = bookings.filter(b => b.operatorId === myOperatorId);
  const pending = myBookings.filter(b => b.status === 'pending');
  const confirmed = myBookings.filter(b => b.status === 'confirmed');

  const handleStatusChange = (bookingId: string, newStatus: Booking['status']) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
  };

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold">事業者ダッシュボード</h2>
          <p className="text-stone-500">由利本荘ケアタクシー 様</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="bg-amber-100 text-amber-800 px-4 py-2 rounded-xl font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> 新規 {pending.length}件
          </div>
          <div className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-xl font-bold flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> 確定 {confirmed.length}件
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* 新規リクエスト */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-500" />
            新規リクエスト ({pending.length}件)
          </h3>
          <div className="space-y-4">
            {pending.length === 0 ? (
              <p className="text-stone-500">新規リクエストはありません</p>
            ) : (
              pending.map(booking => {
                const patient = patients.find(p => p.id === booking.patientId);
                const vehicle = MOCK_VEHICLES.find(v => v.id === booking.vehicleId);
                return (
                  <div key={booking.id} className="border-2 border-amber-200 bg-amber-50 p-5 rounded-2xl">
                    <div className="flex justify-between items-start mb-3">
                      <span className="font-black text-xl text-stone-800">{booking.pickupDatetime}</span>
                    </div>
                    {booking.consultationType === 'medical_maas' && (
                      <div className="mb-3 bg-blue-100 border border-blue-300 rounded-xl px-3 py-2 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-blue-600" />
                        <span className="text-blue-800 font-bold text-sm">医療MaaS連携リクエスト</span>
                      </div>
                    )}
                    <p className="font-bold text-lg">{patient?.name}</p>
                    <p className="text-sm text-stone-500">{patient?.careLevel}</p>
                    <div className="text-sm text-stone-600 mt-3 space-y-1">
                      <p>📍 迎車: {booking.pickupLocation}</p>
                      <p>🏥 目的: {booking.dropoffLocation}</p>
                      {vehicle && <p>🚗 希望車両: {vehicle.name}</p>}
                      {patient?.requiresWheelchair && <p className="text-blue-700 font-medium">🦽 車椅子対応必須</p>}
                    </div>
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => handleStatusChange(booking.id, 'confirmed')}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold text-lg transition-colors flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-5 h-5" /> 承認
                      </button>
                      <button
                        onClick={() => handleStatusChange(booking.id, 'cancelled')}
                        className="flex-1 bg-stone-200 hover:bg-stone-300 text-stone-800 py-3 rounded-xl font-bold text-lg transition-colors flex items-center justify-center gap-2"
                      >
                        <XCircle className="w-5 h-5" /> お断り
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 確定済みスケジュール */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            確定済みスケジュール ({confirmed.length}件)
          </h3>
          <div className="space-y-3">
            {confirmed.length === 0 ? (
              <p className="text-stone-500">確定済みの予約はありません</p>
            ) : (
              confirmed.map(booking => {
                const patient = patients.find(p => p.id === booking.patientId);
                return (
                  <div key={booking.id} className="border-l-4 border-emerald-500 bg-emerald-50 p-4 rounded-r-2xl">
                    <p className="font-black text-lg">{booking.pickupDatetime}</p>
                    <p className="font-bold mt-1">{patient?.name}</p>
                    {booking.consultationType === 'medical_maas' && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md font-bold">🏥 医療MaaS</span>
                    )}
                    <p className="text-xs text-stone-500 mt-1">{booking.pickupLocation} → {booking.dropoffLocation}</p>
                    <button
                      onClick={() => handleStatusChange(booking.id, 'in_progress')}
                      className="mt-2 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Car className="w-4 h-4" /> 配車開始
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 医療MaaS号 稼働状況 */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Stethoscope className="w-5 h-5 text-blue-600" />
          医療MaaS号 本日の稼働状況
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {MOCK_MAAS_UNITS_DISPLAY.map(unit => (
            <div key={unit.id} className={`p-5 rounded-2xl border-2 ${unit.isAvailable ? 'border-emerald-300 bg-emerald-50' : 'border-stone-200 bg-stone-50'}`}>
              <div className="flex justify-between items-start mb-2">
                <p className="font-bold text-lg">{unit.name}</p>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${unit.isAvailable ? 'bg-emerald-500 text-white' : 'bg-stone-400 text-white'}`}>
                  {unit.isAvailable ? '空き有り' : '稼働中'}
                </span>
              </div>
              <p className="text-stone-600 text-sm mb-2">{unit.currentNurse}</p>
              <div className="flex flex-wrap gap-1">
                {unit.equippedDevices.map(d => (
                  <span key={d} className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-md">{d}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// OperatorDashboard内で使える定数（MOCK_MAAS_UNITSを再定義）
const MOCK_MAAS_UNITS_DISPLAY: MaaSUnit[] = [
  {
    id: 'm1',
    name: '医療MaaS1号（鳥海エリア）',
    isAvailable: true,
    coverageArea: '鳥海地区・矢島地区',
    equippedDevices: ['デジタル聴診器', 'ポータブルECG', '超音波装置', '血圧計'],
    currentNurse: '田中 恵子 看護師',
  },
  {
    id: 'm2',
    name: '医療MaaS2号（矢島エリア）',
    isAvailable: false,
    coverageArea: '矢島地区・由利地区',
    equippedDevices: ['デジタル聴診器', 'ポータブルECG', '血圧計'],
    currentNurse: '佐々木 美穂 看護師',
  },
];
