import React, { useState } from 'react';
import { Calendar, Clock, Search, Car, Check, AlertCircle, MapPin, Stethoscope, ChevronDown } from 'lucide-react';
import { Vehicle, Operator, MaaSUnit } from '../types';

// 由利本荘市の主要地区プリセット
const PICKUP_PRESETS = [
  '本荘地区（市街中心部）',
  '矢島地区',
  '由利地区',
  '西目地区',
  '鳥海地区',
  '東由利地区',
  '大内地区',
  '岩城地区',
];

interface Props {
  operators: Operator[];
  vehicles: Vehicle[];
  maasUnits: MaaSUnit[];
  onBook: (
    vehicle: Vehicle,
    date: string,
    time: string,
    requiresWheelchair: boolean,
    useInsurance: boolean,
    consultationType: 'transport_only' | 'medical_maas',
    maasUnitId?: string,
  ) => void;
}

export default function FamilyBookingSearch({ operators, vehicles, maasUnits, onBook }: Props) {
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [pickup, setPickup] = useState<string>('');
  const [requiresWheelchair, setRequiresWheelchair] = useState<boolean>(false);
  const [useInsurance, setUseInsurance] = useState<boolean>(false);
  const [wantsMaaS, setWantsMaaS] = useState<boolean>(false);
  const [showPickupPresets, setShowPickupPresets] = useState<boolean>(false);

  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Vehicle[] | null>(null);

  // 確認ダイアログ状態
  const [bookingTarget, setBookingTarget] = useState<Vehicle | null>(null);

  const handleSearch = () => {
    if (!date || !time) {
      // alert の代わりにインラインエラー
      setSearchResults([]); // 空配列でエラー表示をトリガー
      return;
    }
    setIsSearching(true);
    setSearchResults(null);
    setBookingTarget(null);

    setTimeout(() => {
      const results = vehicles.filter(v => {
        if (requiresWheelchair && !v.isWheelchairAccessible) return false;
        if (useInsurance && !v.acceptsInsurance) return false;
        return true;
      });
      setSearchResults(results);
      setIsSearching(false);
    }, 900);
  };

  const handleConfirmBook = () => {
    if (!bookingTarget) return;
    const availableMaaSUnit = wantsMaaS ? maasUnits.find(u => u.isAvailable) : undefined;
    onBook(bookingTarget, date, time, requiresWheelchair, useInsurance, wantsMaaS ? 'medical_maas' : 'transport_only', availableMaaSUnit?.id);
    setBookingTarget(null);
    setSearchResults(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      {/* 検索フォーム */}
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-md border-2 border-stone-200">
        <h2 className="text-2xl md:text-3xl font-bold text-stone-800 mb-8 border-b-4 border-emerald-500 pb-4 flex items-center gap-3">
          <Car className="w-8 h-8 text-emerald-600" />
          介護タクシーを探す
        </h2>

        <div className="space-y-10">
          {/* Step 1: 日時 */}
          <div className="space-y-4">
            <h3 className="text-xl md:text-2xl font-bold text-stone-800 flex items-center gap-3">
              <span className="bg-stone-800 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0">1</span>
              いつ利用しますか？
            </h3>
            <div className="grid md:grid-cols-2 gap-6 bg-stone-50 p-6 rounded-2xl border border-stone-200">
              <div>
                <label className="block text-lg font-bold text-stone-700 mb-3 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-emerald-600" /> 日付
                </label>
                <input
                  type="date"
                  id="booking-date"
                  className="w-full p-4 text-xl border-2 border-stone-300 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 bg-white"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-lg font-bold text-stone-700 mb-3 flex items-center gap-2">
                  <Clock className="w-6 h-6 text-emerald-600" /> 時間
                </label>
                <input
                  type="time"
                  id="booking-time"
                  className="w-full p-4 text-xl border-2 border-stone-300 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 bg-white"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Step 2: 出発地 */}
          <div className="space-y-4">
            <h3 className="text-xl md:text-2xl font-bold text-stone-800 flex items-center gap-3">
              <span className="bg-stone-800 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0">2</span>
              どこから乗りますか？
            </h3>
            <div className="relative">
              <div className="relative">
                <MapPin className="absolute left-4 top-4.5 w-6 h-6 text-emerald-600" />
                <input
                  type="text"
                  id="pickup-location"
                  className="w-full pl-12 p-4 text-xl border-2 border-stone-300 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 bg-white"
                  placeholder="地区名または住所を入力"
                  value={pickup}
                  onChange={e => setPickup(e.target.value)}
                  onFocus={() => setShowPickupPresets(true)}
                />
                <button
                  onClick={() => setShowPickupPresets(!showPickupPresets)}
                  className="absolute right-3 top-3 p-2 rounded-lg bg-stone-100 hover:bg-stone-200"
                >
                  <ChevronDown className={`w-5 h-5 text-stone-600 transition-transform ${showPickupPresets ? 'rotate-180' : ''}`} />
                </button>
              </div>
              {showPickupPresets && (
                <div className="absolute z-10 top-full left-0 right-0 bg-white border-2 border-emerald-300 rounded-2xl shadow-xl mt-1 overflow-hidden">
                  <p className="text-sm font-bold text-stone-500 px-4 py-2 bg-stone-50">由利本荘市の地区から選ぶ</p>
                  {PICKUP_PRESETS.map(preset => (
                    <button
                      key={preset}
                      onClick={() => { setPickup(preset); setShowPickupPresets(false); }}
                      className="w-full text-left px-4 py-3 text-lg font-medium text-stone-700 hover:bg-emerald-50 hover:text-emerald-800 border-t border-stone-100"
                    >
                      📍 {preset}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Step 3: 条件 */}
          <div className="space-y-4">
            <h3 className="text-xl md:text-2xl font-bold text-stone-800 flex items-center gap-3">
              <span className="bg-stone-800 text-white w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0">3</span>
              必要な条件を選んでください
            </h3>
            <div className="space-y-4">
              {/* 車椅子 */}
              <button
                id="toggle-wheelchair"
                onClick={() => setRequiresWheelchair(!requiresWheelchair)}
                className={`w-full p-5 rounded-2xl border-4 text-left flex items-center gap-4 transition-all ${
                  requiresWheelchair
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 shrink-0 ${
                  requiresWheelchair ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-stone-300 bg-white'
                }`}>
                  {requiresWheelchair && <Check className="w-6 h-6" />}
                </div>
                <div>
                  <span className="text-xl md:text-2xl font-bold block">🦽 車椅子のまま乗車する</span>
                  <span className="text-sm text-stone-500">スロープ・リフト付き車両を優先表示します</span>
                </div>
              </button>

              {/* 介護保険 */}
              <button
                id="toggle-insurance"
                onClick={() => setUseInsurance(!useInsurance)}
                className={`w-full p-5 rounded-2xl border-4 text-left flex items-center gap-4 transition-all ${
                  useInsurance
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 shrink-0 ${
                  useInsurance ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-stone-300 bg-white'
                }`}>
                  {useInsurance && <Check className="w-6 h-6" />}
                </div>
                <div>
                  <span className="text-xl md:text-2xl font-bold block">💳 介護保険を利用する</span>
                  <span className="text-sm text-stone-500">介護保険対応事業者のみ表示します</span>
                </div>
              </button>

              {/* 医療MaaS（遠隔診察） */}
              <button
                id="toggle-medical-maas"
                onClick={() => setWantsMaaS(!wantsMaaS)}
                className={`w-full p-5 rounded-2xl border-4 text-left flex items-center gap-4 transition-all ${
                  wantsMaaS
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 shrink-0 ${
                  wantsMaaS ? 'border-blue-500 bg-blue-500 text-white' : 'border-stone-300 bg-white'
                }`}>
                  {wantsMaaS && <Check className="w-6 h-6" />}
                </div>
                <div>
                  <span className="text-xl md:text-2xl font-bold block">🏥 移動中に遠隔診察も希望する</span>
                  <span className="text-sm text-stone-500">
                    医療MaaS号（看護師同乗・医療機器搭載）＋遠隔医師接続。
                    {wantsMaaS && (
                      <span className="inline-block bg-blue-200 text-blue-800 px-2 py-0.5 rounded-md font-bold ml-1">
                        ✨ 選択中
                      </span>
                    )}
                  </span>
                </div>
              </button>

              {/* 医療MaaS号の空き状況 */}
              {wantsMaaS && (
                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-5">
                  <h4 className="font-bold text-blue-800 text-lg mb-3 flex items-center gap-2">
                    <Stethoscope className="w-5 h-5" /> 本日利用可能な医療MaaS号
                  </h4>
                  <div className="space-y-3">
                    {maasUnits.map(unit => (
                      <div key={unit.id} className={`flex items-start gap-3 p-3 rounded-xl border ${unit.isAvailable ? 'bg-white border-blue-200' : 'bg-stone-50 border-stone-200 opacity-60'}`}>
                        <div className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${unit.isAvailable ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                        <div className="flex-1">
                          <p className={`font-bold text-lg ${unit.isAvailable ? 'text-blue-800' : 'text-stone-500'}`}>{unit.name}</p>
                          <p className="text-sm text-stone-500">{unit.currentNurse}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {unit.equippedDevices.map(d => (
                              <span key={d} className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-md">{d}</span>
                            ))}
                          </div>
                        </div>
                        <span className={`text-sm font-bold px-3 py-1 rounded-full ${unit.isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}>
                          {unit.isAvailable ? '空き有り' : '稼働中'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Step 4: 検索ボタン */}
          <div className="pt-2">
            {(!date || !time) && searchResults !== null && (
              <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 mb-4 flex items-center gap-3">
                <AlertCircle className="w-6 h-6 text-red-500 shrink-0" />
                <p className="text-red-800 font-bold text-lg">日付と時間を入力してください</p>
              </div>
            )}
            <button
              id="search-button"
              onClick={handleSearch}
              disabled={isSearching}
              className="w-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-900 text-2xl font-bold py-6 px-4 rounded-2xl shadow-lg flex items-center justify-center gap-3 transition-all disabled:opacity-70"
            >
              {isSearching ? (
                <span className="animate-pulse">🔍 空き車両を探しています...</span>
              ) : (
                <>
                  <Search className="w-8 h-8" />
                  この条件でタクシーを探す
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 検索結果 */}
      {searchResults !== null && (!date || !time) ? null : searchResults !== null && (
        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-md border-2 border-emerald-200">
          <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2">
            <Car className="w-8 h-8 text-emerald-600" />
            見つかったタクシー ({searchResults.length}件)
          </h2>

          {searchResults.length === 0 ? (
            <div className="bg-stone-100 p-8 rounded-2xl text-center">
              <AlertCircle className="w-16 h-16 text-stone-400 mx-auto mb-4" />
              <p className="text-xl font-bold text-stone-700 mb-2">
                ご希望の時間帯に空いているタクシーが見つかりませんでした。
              </p>
              <p className="text-lg text-stone-600">
                時間を少しずらして、再度検索をお試しください。
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {searchResults.map(vehicle => {
                const operator = operators.find(o => o.id === vehicle.operatorId);
                const isSelected = bookingTarget?.id === vehicle.id;
                return (
                  <div key={vehicle.id} className={`border-4 rounded-2xl p-6 transition-all ${isSelected ? 'border-emerald-500 bg-emerald-50' : 'border-stone-200 bg-white hover:border-emerald-300'}`}>
                    <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                      <div className="w-full">
                        <h3 className="text-2xl font-bold text-stone-800 mb-1">{operator?.name}</h3>
                        <p className="text-lg text-stone-600 mb-3">車両: {vehicle.name}</p>
                        <div className="flex flex-wrap gap-2">
                          {vehicle.isWheelchairAccessible && (
                            <span className="bg-blue-100 text-blue-800 border border-blue-300 px-3 py-1.5 rounded-lg text-lg font-bold">🦽 車椅子OK</span>
                          )}
                          {vehicle.acceptsInsurance && (
                            <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-lg text-lg font-bold">💳 介護保険OK</span>
                          )}
                          {wantsMaaS && (
                            <span className="bg-blue-100 text-blue-800 border border-blue-300 px-3 py-1.5 rounded-lg text-lg font-bold">🏥 医療MaaS対応</span>
                          )}
                        </div>
                        {operator?.phoneNumber && (
                          <p className="text-stone-500 text-sm mt-2">📞 {operator.phoneNumber}</p>
                        )}
                      </div>
                      <div className="w-full md:w-auto shrink-0">
                        {isSelected ? (
                          <div className="space-y-3">
                            <div className="bg-emerald-100 border-2 border-emerald-400 rounded-2xl p-4 text-center">
                              <p className="font-bold text-emerald-800 text-lg mb-1">この内容で予約しますか？</p>
                              <p className="text-stone-600 text-sm">{date} {time} 出発</p>
                              {pickup && <p className="text-stone-600 text-sm">📍 {pickup}</p>}
                              {wantsMaaS && <p className="text-blue-700 text-sm font-bold">🏥 医療MaaS希望</p>}
                            </div>
                            <div className="flex gap-3">
                              <button
                                id={`confirm-book-${vehicle.id}`}
                                onClick={handleConfirmBook}
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xl font-bold py-4 rounded-xl shadow-md transition-colors"
                              >
                                ✅ 予約する
                              </button>
                              <button
                                onClick={() => setBookingTarget(null)}
                                className="flex-1 bg-stone-200 hover:bg-stone-300 text-stone-700 text-xl font-bold py-4 rounded-xl transition-colors"
                              >
                                戻る
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            id={`select-vehicle-${vehicle.id}`}
                            onClick={() => setBookingTarget(vehicle)}
                            className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white text-xl font-bold py-4 px-8 rounded-xl shadow-md transition-colors"
                          >
                            予約を申し込む
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
