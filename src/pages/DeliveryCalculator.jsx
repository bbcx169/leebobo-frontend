import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ORIGIN_DISPLAY,
  DELIVERY_NOTICES,
  DELIVERY_SLOT_OPTIONS,
  CALCULATOR_PROMO_OPTIONS,
  calculateDeliveryFee
} from '../config/deliveryPricing';
import DistrictSelector from '../components/delivery/DistrictSelector';
import HandlingSelector from '../components/delivery/HandlingSelector';
import DeliveryTierTable from '../components/delivery/DeliveryTierTable';
import DeliveryAlerts from '../components/delivery/DeliveryAlerts';

export default function DeliveryCalculator() {
  const [selectedCity, setSelectedCity] = useState('新北市');
  const [selectedDistrict, setSelectedDistrict] = useState('板橋區');
  const [customOtherArea, setCustomOtherArea] = useState('');
  const [handlingId, setHandlingId] = useState('none');
  const [isEarlyMorning, setIsEarlyMorning] = useState(false);
  const [selectedPromoOptionId, setSelectedPromoOptionId] = useState('none');

  const selectedPromoOption =
    CALCULATOR_PROMO_OPTIONS.find(opt => opt.id === selectedPromoOptionId) ||
    CALCULATOR_PROMO_OPTIONS[0];

  const quote = useMemo(
    () =>
      calculateDeliveryFee({
        city: selectedCity,
        district: selectedDistrict,
        customOtherArea,
        handlingId,
        isEarlyMorning,
        goodsSubtotal: selectedPromoOption.goodsSubtotal
      }),
    [
      selectedCity,
      selectedDistrict,
      customOtherArea,
      handlingId,
      isEarlyMorning,
      selectedPromoOption.goodsSubtotal
    ]
  );

  const handleSelectDistrict = (city, district) => {
    setSelectedCity(city);
    setSelectedDistrict(district);
  };

  const isFixedFree = !quote.isRemote && quote.totalShippingFee === 0 && quote.shippingDiscount > 0;

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-6">
      {/* 頁首橫幅（與主站一致的輕盈暖白玻璃風格） */}
      <header className="bg-gradient-to-r from-[#A52A2A]/10 via-pureWhite/85 to-[#D2B48C]/20 backdrop-blur-md border border-[#A52A2A]/20 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-warmWood/20 blur-2xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute right-8 -bottom-10 w-28 h-28 rounded-full bg-amberRed/10 blur-xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          <div
            aria-hidden="true"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-pureWhite border border-warmWood/40 shadow-sm flex items-center justify-center shrink-0"
          >
            <svg viewBox="0 0 64 64" fill="none" className="w-11 h-11">
              {/* 貨廂主體 */}
              <path
                d="M11 14H36C37.6569 14 39 15.3431 39 17V45H11C9.34315 45 8 43.6569 8 42V17C8 15.3431 9.34315 14 11 14Z"
                fill="#FBB24C"
              />
              {/* 貨廂右側立體陰影 */}
              <path
                d="M35.5 14H36C37.6569 14 39 15.3431 39 17V45H35.5V14Z"
                fill="#E99635"
              />
              {/* 貨廂中段橫條 */}
              <rect x="8" y="28.5" width="27.5" height="4.8" fill="#EA9834" />
              <rect x="35.5" y="28.5" width="3.5" height="4.8" fill="#D88224" />

              {/* 車頭主體 */}
              <path
                d="M39 21.5H49.6C50.9 21.5 52 22.3 52.4 23.5L56 33.5V42C56 43.6569 54.6569 45 53 45H39V21.5Z"
                fill="#D9514C"
              />
              {/* 車頭前緣微陰影 */}
              <path
                d="M53.8 33.5H56V42C56 43.6569 54.6569 45 53 45H51.6C52.9 44.5 53.8 43.4 53.8 42V33.5Z"
                fill="#C03E39"
              />
              {/* 擋風玻璃（與車頭前斜邊齊平） */}
              <path
                d="M44.5 26H53.3L56 33.5H44.5V26Z"
                fill="#DCE4F4"
              />
              <path
                d="M51.1 26H53.3L56 33.5H53.8L51.1 26Z"
                fill="#C3CFE8"
              />

              {/* 車輪 */}
              <circle cx="17.5" cy="45.5" r="4.6" fill="#4D536B" />
              <circle cx="46.5" cy="45.5" r="4.6" fill="#4D536B" />
            </svg>
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amberRed bg-pureWhite/80 border border-amberRed/25 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-amberRed" />
              依行政區透明計價
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-serif tracking-wide text-amberRed">
              雙北專車配送｜運費試算器
            </h1>
            <p className="text-xs sm:text-sm text-darkWood/75 font-medium">
              出貨起點：{ORIGIN_DISPLAY}
            </p>
          </div>
        </div>
      </header>

      {/* 主內容區（桌機雙欄／手機單欄） */}
      <main className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)] gap-6 items-start">
        {/* 左欄：步驟 1 與步驟 2 */}
        <div className="space-y-6">
          <section
            aria-labelledby="calc-step1-heading"
            className="bg-pureWhite/80 backdrop-blur-md rounded-2xl border border-warmWood/30 shadow-sm p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="calc-step1-heading"
                className="flex items-center gap-2.5 text-lg font-bold text-darkWood font-serif"
              >
                <span className="w-7 h-7 rounded-lg bg-amberRed/10 text-amberRed border border-amberRed/20 text-xs font-black inline-flex items-center justify-center shrink-0">
                  01
                </span>
                選擇收件行政區
              </h2>
            </div>

            <DistrictSelector
              selectedCity={selectedCity}
              selectedDistrict={selectedDistrict}
              customOtherArea={customOtherArea}
              onSelectDistrict={handleSelectDistrict}
              onCustomOtherAreaChange={setCustomOtherArea}
            />
          </section>

          <section
            aria-labelledby="calc-step2-heading"
            className="bg-pureWhite/80 backdrop-blur-md rounded-2xl border border-warmWood/30 shadow-sm p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="calc-step2-heading"
                className="flex items-center gap-2.5 text-lg font-bold text-darkWood font-serif"
              >
                <span className="w-7 h-7 rounded-lg bg-amberRed/10 text-amberRed border border-amberRed/20 text-xs font-black inline-flex items-center justify-center shrink-0">
                  02
                </span>
                選擇交貨方式與條件
              </h2>
              <span className="text-xs text-darkWood/55 font-medium">單選項目</span>
            </div>

            {/* 2.1 交貨／搬運方式 */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-darkWood">交貨／搬運方式</h3>
                <span className="text-xs text-darkWood/55">搬運費不參與滿額折抵</span>
              </div>
              <HandlingSelector
                selectedHandlingId={handlingId}
                onSelectHandling={setHandlingId}
              />
            </div>

            {/* 2.2 到貨時段（早班加價） */}
            <div className="pt-4 border-t border-warmWood/25 space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-darkWood">到貨時段</h3>
                <span className="text-xs text-darkWood/55">早班調度費不參與滿額折抵</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DELIVERY_SLOT_OPTIONS.map(slot => {
                  const isSelected = slot.isEarlyMorning === isEarlyMorning;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setIsEarlyMorning(slot.isEarlyMorning)}
                      className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-amberRed bg-amberRed/5 ring-2 ring-amberRed/15'
                          : 'border-warmWood/30 bg-white hover:border-amberRed/40 hover:bg-creamBg/50'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-amberRed' : 'border-darkWood/30'
                        }`}
                      >
                        {isSelected && <span className="w-2 h-2 rounded-full bg-amberRed" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-bold text-darkWood leading-snug">
                          {slot.title}
                        </span>
                        <span
                          className={`block text-xs font-bold mt-0.5 ${
                            isSelected ? 'text-amberRed' : 'text-darkWood/60'
                          }`}
                        >
                          {slot.sub}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2.3 單筆商品金額（滿額運費折抵） */}
            <div className="pt-4 border-t border-warmWood/25 space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-darkWood">單筆糖葫蘆商品金額（滿額運費折抵）</h3>
                <span className="text-xs text-darkWood/55">不含道具租金與押金</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CALCULATOR_PROMO_OPTIONS.map(opt => {
                  const isSelected = opt.id === selectedPromoOptionId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedPromoOptionId(opt.id)}
                      className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-500/15'
                          : 'border-warmWood/30 bg-white hover:border-emerald-400 hover:bg-emerald-50/30'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-emerald-600' : 'border-darkWood/30'
                        }`}
                      >
                        {isSelected && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-bold text-darkWood leading-snug">
                          {opt.title}
                        </span>
                        <span
                          className={`block text-xs font-bold mt-0.5 ${
                            isSelected ? 'text-emerald-700' : 'text-darkWood/60'
                          }`}
                        >
                          {opt.sub}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-darkWood/60 leading-relaxed">
                ※ 最高折抵至基本運費 NT$0（絕不倒扣商品價）；遠距 15 區與其他縣市保留折抵資格，由專人報價確認基本運費後扣除。
              </p>
            </div>
          </section>
        </div>

        {/* 右欄：即時試算結果（桌機 Sticky） */}
        <aside aria-label="即時運費試算結果" className="lg:sticky lg:top-24 space-y-4">
          <div className="bg-pureWhite/90 backdrop-blur-md rounded-2xl border border-warmWood/35 shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-amberRed/10 to-warmWood/20 border-b border-warmWood/30 px-5 py-4">
              <div className="text-xs font-bold text-amberRed mb-0.5">目前試算結果</div>
              <div className="text-xl font-black font-serif text-darkWood break-words">{quote.displayName}</div>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-2.5 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-darkWood/65 shrink-0">出貨起點</span>
                  <span className="font-bold text-darkWood text-right">{ORIGIN_DISPLAY}</span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-darkWood/65 shrink-0">基本單趟運費</span>
                  <span className="font-bold text-darkWood text-right">
                    {quote.isRemote ? '另行報價' : `NT$${quote.baseShippingFee}`}
                  </span>
                </div>

                {!quote.isRemote && quote.shippingDiscount > 0 && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-darkWood/65 shrink-0">滿額運費折抵（{quote.promoLabel}）</span>
                    <span className="font-bold text-emerald-700 text-right">-NT${quote.shippingDiscount}</span>
                  </div>
                )}

                {quote.isRemote && quote.eligibleQuoteDiscount > 0 && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-darkWood/65 shrink-0">滿額折抵資格（{quote.promoLabel}）</span>
                    <span className="font-bold text-emerald-700 text-right">
                      報價後折 NT${quote.eligibleQuoteDiscount}
                    </span>
                  </div>
                )}

                {quote.earlyMorningFee > 0 && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-darkWood/65 shrink-0">早班指定到貨（09:30 前）</span>
                    <span className="font-bold text-darkWood text-right">+NT${quote.earlyMorningFee}</span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <span className="text-darkWood/65 shrink-0">交貨／搬運方式</span>
                  <span className="font-bold text-darkWood text-right">
                    {quote.handling.summary}
                  </span>
                </div>
              </div>

              <div className="border-t border-dashed border-warmWood/40 pt-4 flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold text-darkWood">預估單趟運費</span>
                <div className="text-right">
                  {quote.isRemote ? (
                    <>
                      <div className="text-2xl font-black text-slate-600">另行報價</div>
                      {quote.remoteExtras.length > 0 && (
                        <div className="text-xs font-bold text-slate-600 mt-1">
                          另計：{quote.remoteExtras.join('、')}
                        </div>
                      )}
                    </>
                  ) : isFixedFree ? (
                    <div className="text-2xl font-black text-emerald-700">NT$0（免運）</div>
                  ) : (
                    <>
                      <div className="text-3xl font-black text-amberRed">
                        NT${quote.totalShippingFee}
                        {quote.handlingFee > 0 ? ' 起' : ''}
                      </div>
                      {(quote.shippingDiscount > 0 || quote.earlyMorningFee > 0 || quote.handlingFee > 0) && (
                        <div className="text-xs font-medium text-darkWood/60 mt-1">
                          {[
                            quote.shippingDiscount > 0 ? `已折 NT$${quote.shippingDiscount}` : '',
                            quote.earlyMorningFee > 0 ? `含早班 +NT$${quote.earlyMorningFee}` : '',
                            quote.handlingFee > 0 ? `含搬運 +NT$${quote.handlingFee} 起` : ''
                          ]
                            .filter(Boolean)
                            .join('｜')}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              <DeliveryAlerts quote={quote} />
            </div>
          </div>
        </aside>
      </main>

      {/* 雙北與其他地區運費價目表（純靜態 2 欄表格） */}
      <section aria-label="雙北與其他地區運費價目表">
        <DeliveryTierTable activeTierId={quote.tierId} />
      </section>

      {/* 配送須知與說明（6 點常態文案） */}
      <section
        aria-labelledby="calc-notice-heading"
        className="bg-pureWhite/80 backdrop-blur-md border border-warmWood/30 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
      >
        <h2
          id="calc-notice-heading"
          className="text-base sm:text-lg font-bold font-serif text-darkWood flex items-center gap-2 border-b border-warmWood/25 pb-3"
        >
          <span className="p-1.5 rounded-lg bg-amberRed/10 text-amberRed inline-flex items-center justify-center">
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </span>
          配送須知與說明
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DELIVERY_NOTICES.map((text, idx) => (
            <li
              key={idx}
              className="bg-creamBg/75 border border-warmWood/25 rounded-xl p-3.5 text-xs sm:text-sm text-darkWood/80 leading-relaxed flex gap-2.5"
            >
              <span className="text-amberRed font-black shrink-0">•</span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 底部行動按鈕區（置於配送須知與說明下方） */}
      <div className="max-w-md mx-auto pt-2 space-y-3 text-center">
        <Link
          to="/list"
          className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amberRed to-[#802020] hover:opacity-95 text-white font-bold py-4 px-6 rounded-full shadow-md hover:shadow-lg transition-all"
        >
          前往挑選商品訂購
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2.5"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </Link>
        <Link
          to="/process"
          className="inline-flex items-center justify-center text-sm font-bold text-darkWood/65 hover:text-amberRed py-1 transition-colors"
        >
          ← 返回訂購流程與常見問題
        </Link>
      </div>
    </div>
  );
}
