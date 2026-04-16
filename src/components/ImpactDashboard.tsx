import React from 'react';
import {
  TrendingUp, TrendingDown, Heart, AlertTriangle, ArrowRight,
  CheckCircle, Activity, DollarSign, Users
} from 'lucide-react';

// PDFのABMシミュレーション結果に基づくKPIデータ
const KPI_DATA = [
  {
    id: 'qaly',
    icon: Heart,
    label: 'QALY改善効果',
    value: '+218.5',
    unit: '年',
    description: 'エージェントベースモデル（ABM）シミュレーション試算',
    color: 'emerald',
    trend: 'up',
  },
  {
    id: 'cost',
    icon: DollarSign,
    label: '地域医療費削減効果',
    value: '▲1,100',
    unit: '万円/年',
    description: '受診抑制→重症化→高額医療費のスパイラル防止',
    color: 'blue',
    trend: 'down',
  },
  {
    id: 'transport',
    icon: Users,
    label: '交通弱者カバー率',
    value: '94',
    unit: '%',
    description: '由利本荘市全14地区への移動診察室展開目標',
    color: 'amber',
    trend: 'up',
  },
  {
    id: 'poc',
    icon: Activity,
    label: 'PoC達成率',
    value: '38',
    unit: '%',
    description: '勝手にPoC進行中（2026年4月時点）',
    color: 'purple',
    trend: 'up',
  },
];

// ネガティブスパイラル → 医療MaaSによる解決フロー
const SPIRAL_ITEMS = [
  { label: '交通手段の喪失', icon: '🚗' },
  { label: '受診困難・抑制', icon: '🏥' },
  { label: '健康状態の悪化', icon: '😰' },
  { label: '重症化・入院', icon: '🚨' },
  { label: '医療費増大', icon: '💸' },
];

const colorMap: Record<string, { bg: string; text: string; border: string; badge: string }> = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', badge: 'bg-emerald-600' },
  blue:    { bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    badge: 'bg-blue-600' },
  amber:   { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   badge: 'bg-amber-500' },
  purple:  { bg: 'bg-purple-50',  text: 'text-purple-700',  border: 'border-purple-200',  badge: 'bg-purple-600' },
};

export default function ImpactDashboard() {
  return (
    <div className="space-y-10">
      {/* ヒーローヘッダー */}
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-700 rounded-3xl p-8 text-white shadow-xl">
        <div className="max-w-3xl">
          <span className="inline-block bg-amber-400 text-amber-900 text-sm font-bold px-3 py-1 rounded-full mb-4">
            🚀 勝手にPoC — 民間主導で地域医療を救う
          </span>
          <h2 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
            人口減少・超高齢化時代の<br />
            <span className="text-amber-300">医療MaaS×交通DX</span>
          </h2>
          <p className="text-emerald-100 text-lg leading-relaxed">
            由利本荘市では高齢化率が<strong className="text-white">40%超</strong>に達し、
            交通手段を失った高齢者が「介護難民」化しています。
            移動診察室（医療MaaS号）と介護タクシーのデジタル連携で、
            <strong className="text-amber-300">患者が病院に行くのではなく、医療が患者の元へ訪れる</strong>
            社会を実現します。
          </p>
        </div>
      </div>

      {/* ネガティブスパイラルと解決策 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* スパイラル図 */}
        <div className="bg-white rounded-2xl border-2 border-red-100 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <AlertTriangle className="w-6 h-6 text-red-500" />
            <h3 className="text-xl font-bold text-stone-800">地域医療崩壊のスパイラル</h3>
          </div>
          <div className="space-y-2">
            {SPIRAL_ITEMS.map((item, idx) => (
              <div key={idx}>
                <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl p-3">
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-lg font-bold text-red-800">{item.label}</span>
                </div>
                {idx < SPIRAL_ITEMS.length - 1 && (
                  <div className="flex justify-center my-1">
                    <TrendingDown className="w-5 h-5 text-red-400" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 解決策 */}
        <div className="bg-white rounded-2xl border-2 border-emerald-100 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-5">
            <CheckCircle className="w-6 h-6 text-emerald-600" />
            <h3 className="text-xl font-bold text-stone-800">医療MaaSによる解決</h3>
          </div>
          <div className="space-y-3">
            {[
              { icon: '🚕', title: '介護タクシーDX', desc: '全事業者が繋がる統一予約プラットフォーム' },
              { icon: '🏥', title: '移動診察室（MaaS号）', desc: 'デジタル聴診器・ポータブルECG・超音波搭載' },
              { icon: '👩‍⚕️', title: '遠隔診療連携', desc: '車内から専門医にリアルタイム相談' },
              { icon: '📊', title: 'データ駆動型PDCA', desc: 'ABMシミュレーションで政策立案を支援' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-4 bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <span className="text-2xl shrink-0">{item.icon}</span>
                <div>
                  <p className="font-bold text-emerald-900 text-lg">{item.title}</p>
                  <p className="text-stone-600 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ABM KPIカード */}
      <div>
        <h3 className="text-xl font-bold text-stone-800 mb-4 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-emerald-600" />
          ABMシミュレーション予測効果
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KPI_DATA.map((kpi) => {
            const Icon = kpi.icon;
            const c = colorMap[kpi.color];
            return (
              <div key={kpi.id} className={`${c.bg} border-2 ${c.border} rounded-2xl p-5 shadow-sm`}>
                <div className={`w-10 h-10 ${c.badge} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className={`text-4xl font-black ${c.text} mb-1`}>{kpi.value}</p>
                <p className="text-sm font-bold text-stone-500">{kpi.unit}</p>
                <p className="font-bold text-stone-800 mt-2">{kpi.label}</p>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">{kpi.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* PoC進捗バー */}
      <div className="bg-white rounded-2xl border-2 border-purple-100 p-6 shadow-sm">
        <h3 className="text-xl font-bold text-stone-800 mb-4 flex items-center gap-2">
          <Activity className="w-6 h-6 text-purple-600" />
          勝手にPoC 進捗状況（2026年4月時点）
        </h3>
        <div className="space-y-4">
          {[
            { label: '介護タクシー統一プラットフォーム（本システム）', value: 75, color: 'bg-emerald-500' },
            { label: '医療MaaS号 実証運行（鳥海・矢島エリア）', value: 40, color: 'bg-blue-500' },
            { label: '遠隔医師ネットワーク構築（専門医連携）', value: 20, color: 'bg-amber-500' },
            { label: '行政・病院・事業者の公式連携協定', value: 10, color: 'bg-purple-500' },
          ].map((item, idx) => (
            <div key={idx}>
              <div className="flex justify-between text-sm font-medium text-stone-700 mb-1">
                <span>{item.label}</span>
                <span>{item.value}%</span>
              </div>
              <div className="w-full bg-stone-100 rounded-full h-4 overflow-hidden">
                <div
                  className={`${item.color} h-4 rounded-full transition-all duration-1000`}
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-stone-500">
          <ArrowRight className="w-4 h-4 text-purple-500" />
          詳細: ABMシミュレーション（Mesa）による効果測定を平行実施中
        </div>
      </div>
    </div>
  );
}
