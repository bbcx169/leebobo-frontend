import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ORIGIN_DISPLAY,
  DELIVERY_NOTICES,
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

  const quote = useMemo(
    () =>
      calculateDeliveryFee({
        city: selectedCity,
        district: selectedDistrict,
        customOtherArea,
        handlingId
      }),
    [selectedCity, selectedDistrict, customOtherArea, handlingId]
  );

  const handleSelectDistrict = (city, district) => {
    setSelectedCity(city);
    setSelectedDistrict(district);
  };

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-6">
      {/* 頁首橫幅 */}
      <header className="bg-gradient-to-br from-darkWood to-[#5A3A31] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-12 w-52 h-52 rounded-full bg-white/5 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute right-6 -bottom-10 w-32 h-32 rounded-full bg-amberRed/25 pointer-events-none"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          <div
            aria-hidden="true"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0"
          >
            <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10">
              <path
                d="M10 34C13 24 22 22 28 16C31 13 33 10 36 10"
                stroke="#D2B48C"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeDasharray="3.5 3.5"
              />
              <circle cx="36.5" cy="10" r="4" fill="#D2B48C" />
              <circle cx="36.5" cy="10" r="1.5" fill="#3E2723" />
              <rect x="8" y="21" width="19" height="14" rx="2.5" fill="#FFFFFF" />
              <path d="M27 25H34.5L39 30V35H27V25Z" fill="#FAF7F2" />
              <path d="M29.5 27.5H33.5L36.2 30.5H29.5V27.5Z" fill="#3E2723" />
              <circle cx="15" cy="36" r="3.5" fill="#3E2723" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="33" cy="36" r="3.5" fill="#3E2723" stroke="#FFFFFF" strokeWidth="2" />
              <path d="M4 25H7M2.5 29H6.5" stroke="#D2B48C" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-amberRed/40 border border-warmWood/40 px-3 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-warmWood" />
              依行政區透明計價
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-serif tracking-wide">
              雙北專車配送｜運費試算器
            </h1>
            <p className="text-xs sm:text-sm text-creamBg/85">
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
            className="bg-pureWhite/85 backdrop-blur-md rounded-2xl border border-warmWood/30 shadow-sm p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="calc-step1-heading"
                className="flex items-center gap-2.5 text-lg font-bold text-darkWood font-serif"
              >
                <span className="w-7 h-7 rounded-lg bg-darkWood text-white text-xs font-black inline-flex items-center justify-center shrink-0">
                  1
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
            className="bg-pureWhite/85 backdrop-blur-md rounded-2xl border border-warmWood/30 shadow-sm p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="calc-step2-heading"
                className="flex items-center gap-2.5 text-lg font-bold text-darkWood font-serif"
              >
                <span className="w-7 h-7 rounded-lg bg-darkWood text-white text-xs font-black inline-flex items-center justify-center shrink-0">
                  2
                </span>
                選擇交貨／搬運方式
              </h2>
              <span className="text-xs text-darkWood/55 font-medium">單選項目</span>
            </div>

            <HandlingSelector
              selectedHandlingId={handlingId}
              onSelectHandling={setHandlingId}
            />
          </section>
        </div>

        {/* 右欄：即時試算結果（桌機 Sticky） */}
        <aside aria-label="即時運費試算結果" className="lg:sticky lg:top-24 space-y-4">
          <div className="bg-pureWhite rounded-2xl border border-warmWood/30 shadow-lg overflow-hidden">
            <div className="bg-darkWood text-white px-5 py-4">
              <div className="text-xs font-bold text-warmWood mb-0.5">目前試算結果</div>
              <div className="text-xl font-black break-words">{quote.displayName}</div>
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
                      {quote.handlingFee > 0 && (
                        <div className="text-xs font-bold text-slate-600 mt-1">
                          搬運另計 +NT${quote.handlingFee} 起
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="text-3xl font-black text-amberRed">
                        NT${quote.totalShippingFee}
                        {quote.handlingFee > 0 ? ' 起' : ''}
                      </div>
                      {quote.handlingFee > 0 && (
                        <div className="text-xs font-bold text-darkWood/60 mt-1">
                          含搬運 +NT${quote.handlingFee} 起（實際依系統顯示為準）
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              <DeliveryAlerts quote={quote} />

              <div className="pt-2 space-y-2.5">
                <Link
                  to="/list"
                  className="w-full inline-flex items-center justify-center gap-2 bg-amberRed hover:bg-darkWood text-white font-bold py-3.5 px-5 rounded-xl shadow-md transition-colors"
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
                  className="w-full inline-flex items-center justify-center text-xs font-bold text-darkWood/65 hover:text-amberRed py-2 transition-colors"
                >
                  ← 返回訂購流程與常見問題
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* 雙北與其他地區運費價目表（純靜態 2 欄表格） */}
      <section aria-label="雙北與其他地區運費價目表">
        <DeliveryTierTable activeTierId={quote.tierId} />
      </section>

      {/* 配送須知與說明 */}
      <section
        aria-labelledby="calc-notice-heading"
        className="bg-darkWood text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
      >
        <h2
          id="calc-notice-heading"
          className="text-base sm:text-lg font-bold font-serif flex items-center gap-2"
        >
          <svg
            className="w-5 h-5 text-warmWood shrink-0"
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
          配送須知與說明
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DELIVERY_NOTICES.map((text, idx) => (
            <li
              key={idx}
              className="bg-white/10 border border-white/10 rounded-xl p-3.5 text-xs sm:text-sm text-creamBg/90 leading-relaxed flex gap-2.5"
            >
              <span className="text-warmWood font-black shrink-0">•</span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
