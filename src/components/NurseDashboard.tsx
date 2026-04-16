import React, { useState } from 'react';
import { Activity, CheckSquare, Square, Stethoscope, Heart, Thermometer, Wind, Scale, ClipboardList, Video } from 'lucide-react';
import { Booking, Patient, MaaSUnit, Vitals } from '../types';

interface Props {
  bookings: Booking[];
  patients: Patient[];
  maasUnits: MaaSUnit[];
}

// 本日のスケジュール（モック: nurse n1 の担当）
const TODAY_SCHEDULE = [
  { time: '09:30', patientId: 'p1', maasUnitId: 'm1', status: 'confirmed' },
  { time: '13:00', patientId: 'p3', maasUnitId: 'm1', status: 'confirmed' },
];

// 医療機器チェックリスト
const DEVICE_CHECKLIST = [
  { id: 'stethoscope', label: 'デジタル聴診器' },
  { id: 'ecg', label: 'ポータブルECG' },
  { id: 'ultrasound', label: '超音波装置' },
  { id: 'bp_monitor', label: '血圧計' },
  { id: 'spo2', label: 'パルスオキシメーター' },
  { id: 'thermometer', label: '体温計' },
  { id: 'tablet', label: 'タブレット端末（遠隔接続）' },
  { id: 'medical_kit', label: '応急処置キット' },
];

export default function NurseDashboard({ bookings, patients, maasUnits }: Props) {
  const [checkedDevices, setCheckedDevices] = useState<Set<string>>(new Set());
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const [vitals, setVitals] = useState<Partial<Vitals>>({});
  const [vitalsSubmitted, setVitalsSubmitted] = useState(false);

  const toggleDevice = (id: string) => {
    const next = new Set(checkedDevices);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCheckedDevices(next);
  };

  const checkPercent = Math.round((checkedDevices.size / DEVICE_CHECKLIST.length) * 100);
  const allChecked = checkPercent === 100;

  const handleSubmitVitals = () => {
    // 実際はFirestore Cloud Function呼び出し
    setVitalsSubmitted(true);
  };

  return (
    <div className="space-y-8">
      {/* ヘッダー */}
      <div className="bg-gradient-to-r from-teal-700 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-white/20 rounded-xl p-2">
            <Stethoscope className="w-8 h-8" />
          </div>
          <div>
            <p className="text-teal-100 text-sm font-medium">訪問看護師ダッシュボード</p>
            <h2 className="text-2xl font-bold">田中 恵子 看護師</h2>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-bold">
            🚐 医療MaaS1号（鳥海エリア）担当
          </span>
          <span className={`px-3 py-1 rounded-full text-sm font-bold ${allChecked ? 'bg-emerald-400 text-emerald-900' : 'bg-amber-400 text-amber-900'}`}>
            {allChecked ? '✅ 出発準備完了' : `🔧 機器確認 ${checkPercent}%`}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* 本日のスケジュール */}
        <div className="bg-white rounded-2xl border-2 border-stone-200 p-6 shadow-sm">
          <h3 className="text-xl font-bold text-stone-800 mb-5 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-teal-600" />
            本日の訪問スケジュール
          </h3>
          <div className="space-y-4">
            {TODAY_SCHEDULE.map((sched, idx) => {
              const patient = patients.find(p => p.id === sched.patientId);
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedPatient(sched.patientId)}
                  className={`w-full text-left border-4 rounded-2xl p-5 transition-all ${
                    selectedPatient === sched.patientId
                      ? 'border-teal-500 bg-teal-50'
                      : 'border-stone-200 bg-white hover:border-teal-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-2xl font-black text-stone-800">{sched.time}</span>
                    <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-lg text-sm font-bold">確定</span>
                  </div>
                  <p className="text-xl font-bold text-stone-800">{patient?.name}</p>
                  <p className="text-stone-500 text-sm">{patient?.address}</p>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <span className="bg-stone-100 text-stone-700 text-xs px-2 py-1 rounded-lg font-medium">{patient?.careLevel}</span>
                    {patient?.requiresWheelchair && <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-lg font-medium">車椅子</span>}
                    {patient?.isUrgent && <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-lg font-bold">⚡ 優先対応</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 医療機器チェックリスト */}
        <div className="bg-white rounded-2xl border-2 border-stone-200 p-6 shadow-sm">
          <h3 className="text-xl font-bold text-stone-800 mb-2 flex items-center gap-2">
            <Activity className="w-6 h-6 text-teal-600" />
            出発前 機器チェック
          </h3>
          {/* プログレスバー */}
          <div className="mb-5">
            <div className="flex justify-between text-sm text-stone-600 mb-1">
              <span>{checkedDevices.size} / {DEVICE_CHECKLIST.length} 確認済み</span>
              <span className="font-bold">{checkPercent}%</span>
            </div>
            <div className="w-full bg-stone-100 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-500 ${allChecked ? 'bg-emerald-500' : 'bg-teal-500'}`}
                style={{ width: `${checkPercent}%` }}
              />
            </div>
          </div>
          <div className="space-y-2">
            {DEVICE_CHECKLIST.map((device) => {
              const checked = checkedDevices.has(device.id);
              return (
                <button
                  key={device.id}
                  onClick={() => toggleDevice(device.id)}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                    checked ? 'border-emerald-400 bg-emerald-50' : 'border-stone-200 bg-white hover:bg-stone-50'
                  }`}
                >
                  {checked
                    ? <CheckSquare className="w-6 h-6 text-emerald-600 shrink-0" />
                    : <Square className="w-6 h-6 text-stone-400 shrink-0" />
                  }
                  <span className={`text-lg font-medium ${checked ? 'text-emerald-800 line-through' : 'text-stone-700'}`}>
                    {device.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* バイタル入力フォーム */}
      {selectedPatient && (
        <div className="bg-white rounded-2xl border-2 border-teal-200 p-6 shadow-sm">
          <h3 className="text-xl font-bold text-stone-800 mb-5 flex items-center gap-2">
            <Heart className="w-6 h-6 text-red-500" />
            バイタル入力 — {patients.find(p => p.id === selectedPatient)?.name}
          </h3>
          {vitalsSubmitted ? (
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-6 text-center">
              <p className="text-2xl font-bold text-emerald-700 mb-2">✅ バイタル送信完了</p>
              <p className="text-stone-600">遠隔医師に送信されました。診察開始をお待ちください。</p>
              <button
                onClick={() => { setVitalsSubmitted(false); setVitals({}); }}
                className="mt-4 bg-teal-600 text-white px-6 py-3 rounded-xl font-bold text-lg"
              >
                再入力
              </button>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 mb-5">
                {[
                  { key: 'bloodPressureSystolic', label: '収縮期血圧', unit: 'mmHg', icon: Heart },
                  { key: 'bloodPressureDiastolic', label: '拡張期血圧', unit: 'mmHg', icon: Heart },
                  { key: 'heartRate', label: '心拍数', unit: 'bpm', icon: Activity },
                  { key: 'bodyTemperature', label: '体温', unit: '℃', icon: Thermometer },
                  { key: 'oxygenSaturation', label: 'SpO₂', unit: '%', icon: Wind },
                  { key: 'weight', label: '体重', unit: 'kg', icon: Scale },
                ].map(({ key, label, unit, icon: Icon }) => (
                  <div key={key}>
                    <label className="block text-sm font-bold text-stone-600 mb-1 flex items-center gap-1">
                      <Icon className="w-4 h-4" /> {label} ({unit})
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      className="w-full p-4 text-xl border-2 border-stone-300 rounded-xl focus:border-teal-500 focus:ring-4 focus:ring-teal-100 bg-stone-50"
                      value={(vitals as Record<string, number | undefined>)[key] ?? ''}
                      onChange={(e) => setVitals(prev => ({ ...prev, [key]: parseFloat(e.target.value) || undefined }))}
                      placeholder="—"
                    />
                  </div>
                ))}
              </div>
              <div className="mb-5">
                <label className="block text-sm font-bold text-stone-600 mb-1">特記事項（医師への申し送り）</label>
                <textarea
                  rows={3}
                  className="w-full p-4 text-lg border-2 border-stone-300 rounded-xl focus:border-teal-500 focus:ring-4 focus:ring-teal-100 bg-stone-50"
                  placeholder="例：患者さんが左腕の痛みを訴えています。"
                  value={vitals.notes ?? ''}
                  onChange={(e) => setVitals(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>
              <button
                onClick={handleSubmitVitals}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white text-2xl font-bold py-5 rounded-2xl flex items-center justify-center gap-3 shadow-lg transition-colors"
              >
                <Video className="w-8 h-8" />
                バイタルを送信して診察を開始する
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
