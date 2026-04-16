import React, { useState } from 'react';
import { Video, Clock, MapPin, AlertTriangle, CheckCircle, FileText, Stethoscope, Zap } from 'lucide-react';
import { Patient, MaaSUnit } from '../types';

interface Props {
  patients: Patient[];
  maasUnits: MaaSUnit[];
}

// 本日の待機患者（遠隔医師のモックデータ）
const WAITING_PATIENTS = [
  {
    patientId: 'p1',
    maasUnitId: 'm1',
    scheduledTime: '09:45',
    chiefComplaint: '左腕の痛み・息切れ',
    vitalsSent: true,
    vitals: { bp: '158/92', hr: 88, spo2: 96, temp: 36.8 },
    isUrgent: false,
  },
  {
    patientId: 'p3',
    maasUnitId: 'm1',
    scheduledTime: '13:15',
    chiefComplaint: '浮腫・体重増加（1週間で+3kg）',
    vitalsSent: false,
    vitals: null,
    isUrgent: true,
  },
];

// 完了済み診察
const COMPLETED_CONSULTATIONS = [
  { patientId: 'p2', time: '昨日 14:30', diagnosis: '高血圧フォローアップ', prescription: '降圧薬継続' },
];

export default function RemoteDoctorDashboard({ patients, maasUnits }: Props) {
  const [activeConsultation, setActiveConsultation] = useState<string | null>(null);
  const [consultationNotes, setConsultationNotes] = useState<Record<string, string>>({});

  const handleStartConsultation = (patientId: string) => {
    setActiveConsultation(patientId);
  };

  const handleEndConsultation = (patientId: string) => {
    // 実際はFirestoreに完了記録を書き込む
    setActiveConsultation(null);
  };

  return (
    <div className="space-y-8">
      {/* ヘッダー */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-700 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-white/20 rounded-xl p-2">
            <Stethoscope className="w-8 h-8" />
          </div>
          <div>
            <p className="text-blue-200 text-sm">遠隔医師ダッシュボード</p>
            <h2 className="text-2xl font-bold">山田 健一 医師</h2>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 mt-2">
          <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-bold">
            📍 由利組合総合病院 在宅診療科
          </span>
          <span className="bg-emerald-400 text-emerald-900 px-3 py-1 rounded-full text-sm font-bold">
            🟢 オンライン診察 受付中
          </span>
          <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-bold">
            本日 {WAITING_PATIENTS.length}名 待機中
          </span>
        </div>
      </div>

      {/* 待機中患者リスト */}
      <div>
        <h3 className="text-2xl font-bold text-stone-800 mb-4 flex items-center gap-2">
          <Clock className="w-7 h-7 text-blue-600" />
          待機中の患者
        </h3>
        <div className="space-y-5">
          {WAITING_PATIENTS.map((item) => {
            const patient = patients.find(p => p.id === item.patientId);
            const unit = maasUnits.find(u => u.id === item.maasUnitId);
            const isActive = activeConsultation === item.patientId;

            return (
              <div
                key={item.patientId}
                className={`bg-white rounded-2xl border-4 p-6 shadow-sm transition-all ${
                  item.isUrgent ? 'border-red-400' : isActive ? 'border-blue-500' : 'border-stone-200'
                }`}
              >
                {/* 患者ヘッダー */}
                <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {item.isUrgent && (
                        <span className="bg-red-100 text-red-800 text-sm font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                          <AlertTriangle className="w-4 h-4" /> 優先対応
                        </span>
                      )}
                      <span className="text-stone-500 text-lg">{item.scheduledTime} 予定</span>
                    </div>
                    <h4 className="text-2xl font-black text-stone-800">{patient?.name}</h4>
                    <p className="text-stone-500">{patient?.careLevel} | {patient?.address}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-stone-500 font-medium">医療MaaS号</p>
                    <p className="font-bold text-blue-700">{unit?.name}</p>
                    <p className="text-sm text-stone-500">{unit?.currentNurse}</p>
                  </div>
                </div>

                {/* 主訴 */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                  <p className="text-sm font-bold text-amber-700 mb-1">本日の主訴</p>
                  <p className="text-xl font-bold text-amber-900">{item.chiefComplaint}</p>
                </div>

                {/* バイタル */}
                {item.vitalsSent && item.vitals ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    {[
                      { label: '血圧', value: item.vitals.bp, unit: 'mmHg', alert: false },
                      { label: '心拍数', value: `${item.vitals.hr}`, unit: 'bpm', alert: item.vitals.hr > 100 },
                      { label: 'SpO₂', value: `${item.vitals.spo2}`, unit: '%', alert: item.vitals.spo2 < 95 },
                      { label: '体温', value: `${item.vitals.temp}`, unit: '℃', alert: item.vitals.temp >= 37.5 },
                    ].map((v) => (
                      <div key={v.label} className={`rounded-xl p-3 text-center border-2 ${v.alert ? 'bg-red-50 border-red-300' : 'bg-stone-50 border-stone-200'}`}>
                        <p className="text-xs font-bold text-stone-500 mb-1">{v.label}</p>
                        <p className={`text-xl font-black ${v.alert ? 'text-red-700' : 'text-stone-800'}`}>{v.value}</p>
                        <p className="text-xs text-stone-400">{v.unit}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-stone-100 rounded-xl p-4 mb-4 flex items-center gap-3">
                    <Clock className="w-5 h-5 text-stone-400" />
                    <p className="text-stone-500">バイタル未送信 — 看護師からの送信をお待ちください</p>
                  </div>
                )}

                {/* 既往歴 */}
                {patient?.medicalHistory && (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 mb-4 flex items-start gap-2">
                    <FileText className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-800"><strong>既往歴:</strong> {patient.medicalHistory}</p>
                  </div>
                )}

                {/* 診察中エリア */}
                {isActive && (
                  <div className="bg-blue-900 rounded-2xl p-5 mb-4">
                    <div className="flex items-center gap-3 mb-4">
                      <Video className="w-6 h-6 text-blue-300 animate-pulse" />
                      <p className="text-white font-bold text-lg">遠隔診察中…</p>
                    </div>
                    <textarea
                      rows={3}
                      className="w-full bg-blue-800 text-white placeholder-blue-400 border border-blue-600 rounded-xl p-3 text-base focus:border-blue-400 focus:ring-2 focus:ring-blue-400"
                      placeholder="診察メモ・指示内容を入力..."
                      value={consultationNotes[item.patientId] ?? ''}
                      onChange={(e) => setConsultationNotes(prev => ({ ...prev, [item.patientId]: e.target.value }))}
                    />
                    <button
                      onClick={() => handleEndConsultation(item.patientId)}
                      className="w-full mt-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <CheckCircle className="w-5 h-5" /> 診察完了・記録を保存
                    </button>
                  </div>
                )}

                {/* アクションボタン */}
                {!isActive && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleStartConsultation(item.patientId)}
                      disabled={!item.vitalsSent}
                      className={`flex-1 font-bold py-4 rounded-xl flex items-center justify-center gap-2 text-xl transition-colors ${
                        item.vitalsSent
                          ? item.isUrgent
                            ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg'
                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg'
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      {item.isUrgent ? <Zap className="w-6 h-6" /> : <Video className="w-6 h-6" />}
                      {item.isUrgent ? '緊急診察 開始' : '遠隔診察 開始'}
                    </button>
                    <div className="flex items-center text-center">
                      <MapPin className="w-5 h-5 text-stone-400 mx-auto" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 完了済み診察 */}
      <div>
        <h3 className="text-xl font-bold text-stone-800 mb-4 flex items-center gap-2">
          <CheckCircle className="w-6 h-6 text-emerald-600" />
          完了済み診察
        </h3>
        <div className="space-y-3">
          {COMPLETED_CONSULTATIONS.map((record, idx) => {
            const patient = patients.find(p => p.id === record.patientId);
            return (
              <div key={idx} className="bg-white border-l-4 border-emerald-500 rounded-r-2xl p-5 shadow-sm flex justify-between items-center">
                <div>
                  <p className="font-bold text-lg text-stone-800">{patient?.name}</p>
                  <p className="text-stone-500 text-sm">{record.time}</p>
                  <p className="text-stone-700 mt-1">{record.diagnosis}</p>
                </div>
                <div className="text-right">
                  <span className="bg-emerald-100 text-emerald-800 text-sm font-bold px-3 py-1 rounded-lg">
                    {record.prescription}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
