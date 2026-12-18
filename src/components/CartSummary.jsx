// src/components/CartSummary.jsx

import React from 'react';
import { products } from '../constants/data';

const CartSummary = ({
  cart,
  updateCart,
  handleQuantityChange,
  navigateTo,
  candyQty,
  broomQty,
  candySubtotal,
  broomRent,
  broomDeposit,
  deliveryMethod,
  deliveryQuote,
  shippingFee,
  totalPrice
}) => {
  const isPickup = deliveryMethod === 'pickup';
  const isDedicatedVan = deliveryMethod === 'dedicated_van';
  const isQuoteRequired = isDedicatedVan && deliveryQuote?.shippingStatus === 'quote_required';
  const handlingFee = isDedicatedVan ? (deliveryQuote?.handlingFee || 0) : 0;
  const earlyMorningFee = isDedicatedVan ? (deliveryQuote?.earlyMorningFee || 0) : 0;
  const shippingDiscount = isDedicatedVan && !isQuoteRequired ? (deliveryQuote?.shippingDiscount || 0) : 0;
  const eligibleQuoteDiscount = isDedicatedVan && isQuoteRequired ? (deliveryQuote?.eligibleQuoteDiscount || 0) : 0;
  const isFixedFree = isDedicatedVan && !isQuoteRequired && shippingFee === 0 && shippingDiscount > 0;

  // 兩段式滿額運費折抵進度（僅計糖葫蘆商品小計，排除掃帚租金與押金）
  const promoProgressPct = Math.min((candySubtotal / 8000) * 100, 100);
  const tier1MarkerPct = (4500 / 8000) * 100; // 56.25%

  let shippingValueText = '尚未選擇';
  let shippingSubText = '請於步驟 2 選擇配送方式';

  if (isPickup) {
    shippingValueText = 'NT$ 0';
    shippingSubText = '門市自取';
  } else if (isDedicatedVan && deliveryQuote) {
    if (isQuoteRequired) {
      shippingValueText = '另行報價';
      const remoteParts = [deliveryQuote.displayName];
      if (eligibleQuoteDiscount > 0) {
        remoteParts.push(`報價後折 NT$${eligibleQuoteDiscount}`);
      }
      if (earlyMorningFee > 0) {
        remoteParts.push(`早班 +NT$${earlyMorningFee}`);
      }
      if (handlingFee > 0) {
        remoteParts.push(`搬運 +NT$${handlingFee} 起`);
      }
      shippingSubText = remoteParts.join('・');
    } else {
      if (isFixedFree) {
        shippingValueText = 'NT$ 0（免運）';
      } else {
        shippingValueText =
          handlingFee > 0
            ? `NT$ ${Number(shippingFee).toLocaleString()} 起`
            : `NT$ ${Number(shippingFee).toLocaleString()}`;
      }

      const fixedParts = [deliveryQuote.displayName];
      if (shippingDiscount > 0) {
        fixedParts.push(`已折 NT$${shippingDiscount}`);
      }
      if (earlyMorningFee > 0) {
        fixedParts.push(`含早班 +NT$${earlyMorningFee}`);
      }
      if (handlingFee > 0) {
        fixedParts.push(`含搬運 +NT$${handlingFee} 起`);
      } else if (shippingDiscount === 0 && earlyMorningFee === 0) {
        fixedParts.push('一樓／平面點交');
      }
      shippingSubText = fixedParts.join('・');
    }
  }

  return (
    <section className="w-full lg:w-5/12 bg-pureWhite/65 backdrop-blur-[12px] border border-pureWhite shadow-[0_10px_30px_-10px_rgba(165,42,42,0.08)] rounded-2xl p-6 md:p-8 lg:sticky lg:top-28 flex flex-col">

      <h2 className="text-2xl font-bold text-darkWood mb-6 flex items-center gap-2 shrink-0 font-serif">
        <svg className="w-6 h-6 text-amberRed" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
        </svg>
        挑選甜蜜組合
      </h2>

      <div className="space-y-4 mb-4 overflow-y-auto custom-scrollbar pr-2 min-h-[200px] max-h-[350px] xl:max-h-[450px]">
        {Object.keys(cart).length === 0 ? (
          <div className="text-center py-10 flex flex-col items-center justify-center h-full">
            <p className="text-darkWood/50 mb-5 text-lg">您的購物車目前是空的喔！</p>
            <button type="button" onClick={() => navigateTo('/list')} className="group inline-flex items-center gap-2 px-6 py-2.5 border-2 border-amberRed text-amberRed rounded-full font-bold tracking-widest hover:bg-amberRed hover:text-white transition-all shadow-sm hover:shadow-md">
              <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
              返回選購
            </button>
          </div>
        ) : (
          Object.entries(cart).map(([id, qty]) => {
            const p = products.find(prod => prod.id === parseInt(id, 10));
            if (!p) return null;
            return (
              <div key={id} className="flex items-center justify-between p-3 bg-pureWhite/60 rounded-xl border border-pureWhite shadow-sm group transition-all hover:bg-white">

                <div className="flex-1 pr-2">
                  <h3 className="font-bold text-darkWood line-clamp-1">{p.name}</h3>
                  <span className="text-amberRed font-medium text-sm">NT$ {p.price}</span>
                </div>

                <div className="flex items-center gap-2 bg-pureWhite rounded-lg p-1 border border-warmWood/20 shadow-sm">
                  <button type="button" onClick={() => updateCart(p.id, -1)} className="w-7 h-7 flex items-center justify-center rounded text-darkWood/60 hover:bg-creamBg transition-colors">-</button>
                  <input
                    type="number"
                    min="0"
                    value={qty}
                    onChange={(e) => handleQuantityChange(p.id, e.target.value)}
                    className="w-9 text-center font-bold text-darkWood bg-transparent border-none outline-none focus:ring-0 p-0 m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    style={{ MozAppearance: 'textfield' }}
                  />
                  <button type="button" onClick={() => updateCart(p.id, 1)} className="w-7 h-7 flex items-center justify-center rounded text-darkWood/60 hover:bg-creamBg transition-colors">+</button>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuantityChange(p.id, 0)}
                  className="ml-2 w-8 h-8 shrink-0 flex items-center justify-center rounded-lg text-darkWood/30 hover:bg-red-50 hover:text-amberRed transition-all shadow-sm border border-transparent hover:border-red-100"
                  title="移除此商品"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                </button>

              </div>
            );
          })
        )}
      </div>

      {/* 最低起訂量提示 ＋ 兩段式專車運費滿額折抵進度條 */}
      {(candyQty > 0 || broomQty > 0) && (
        <div className="shrink-0 bg-pureWhite/80 rounded-xl p-4 mb-5 border border-warmWood/30 shadow-sm space-y-3.5 animate-[fadeIn_0.5s_ease-out]">
          {candyQty < 50 ? (
            <p className="text-[13px] text-amberRed font-bold flex items-center gap-1.5">
              <svg className="w-4 h-4 animate-bounce shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              還差 {50 - candyQty} 支達最低出貨門檻 (50支)
            </p>
          ) : (
            <p className="text-[13px] text-emerald-600 font-bold flex items-center gap-1.5">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
              已達 50 支最低出貨門檻
            </p>
          )}

          {/* 專車配送滿額運費折抵進度條（門市自取不顯示） */}
          {!isPickup && (
            <div className="pt-3 border-t border-warmWood/20 space-y-2">
              <div className="flex flex-wrap justify-between items-baseline gap-1 text-xs font-bold">
                <span className="text-darkWood/80">
                  專車運費滿額折抵
                  <span className="text-[10px] font-normal text-darkWood/55 ml-1">(僅計糖葫蘆，不含掃帚)</span>
                </span>
              </div>

              <p className={`text-xs font-bold leading-relaxed ${candySubtotal >= 4500 ? 'text-emerald-700' : 'text-amberRed'}`}>
                {candySubtotal < 4500 ? (
                  <>再買 NT$ {(4500 - candySubtotal).toLocaleString()}，專車基本運費現折 NT$200！</>
                ) : candySubtotal < 8000 ? (
                  <>✅ 已享基本運費折 NT$200！再買 NT$ {(8000 - candySubtotal).toLocaleString()}，升級最高折 NT$420！</>
                ) : (
                  <>🎉 已達最高折抵門檻（專車基本運費最高折 NT$420）！</>
                )}
              </p>

              <div className="relative w-full bg-creamBg rounded-full h-2.5 border border-warmWood/25 overflow-hidden shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    candySubtotal >= 8000
                      ? 'bg-emerald-600'
                      : candySubtotal >= 4500
                        ? 'bg-gradient-to-r from-amberRed to-emerald-500'
                        : 'bg-gradient-to-r from-warmWood to-amberRed'
                  }`}
                  style={{ width: `${promoProgressPct}%` }}
                />
                {/* NT$4,500 門檻標記線 */}
                <span
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 w-0.5 bg-white/90"
                  style={{ left: `${tier1MarkerPct}%` }}
                />
              </div>

              <div className="relative flex justify-between text-[10px] font-bold text-darkWood/55">
                <span>$0</span>
                <span
                  className={`absolute -translate-x-1/2 ${candySubtotal >= 4500 ? 'text-emerald-700' : ''}`}
                  style={{ left: `${tier1MarkerPct}%` }}
                >
                  $4,500 折$200
                </span>
                <span className={candySubtotal >= 8000 ? 'text-emerald-700' : ''}>
                  $8,000 折$420
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 結帳明細總計區塊 */}
      <div className="shrink-0 mt-auto pt-2 border-t border-warmWood/40">
        <div className="space-y-3 mt-4 mb-4">
          <div className="flex justify-between text-sm text-darkWood/70">
            <span>商品小計 ({candyQty} 支)</span>
            <span>NT$ {candySubtotal.toLocaleString()}</span>
          </div>
          {broomQty > 0 && (
            <>
              <div className="flex justify-between text-sm text-darkWood/70">
                <span>掃帚租金 ({broomQty} 組)</span>
                <span>NT$ {broomRent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-darkWood/70 items-center">
                <span className="flex items-center gap-1.5">
                  掃帚押金
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shadow-sm tracking-widest">
                    (歸還後退回)
                  </span>
                </span>
                <span>NT$ {broomDeposit.toLocaleString()}</span>
              </div>
            </>
          )}
          <div className="flex justify-between items-start gap-2 text-sm text-darkWood/70">
            <div className="min-w-0">
              <div>配送運費</div>
              <div className="text-xs text-darkWood/55 mt-0.5 leading-relaxed">{shippingSubText}</div>
            </div>
            <span
              className={`font-bold shrink-0 ${
                isQuoteRequired
                  ? 'text-slate-600'
                  : isFixedFree
                    ? 'text-emerald-700'
                    : 'text-darkWood'
              }`}
            >
              {shippingValueText}
            </span>
          </div>
        </div>
        <hr className="border-warmWood/40 mb-4" />
        <div className="flex justify-between items-end gap-2">
          <span className="text-darkWood font-bold text-lg shrink-0">預估總金額</span>
          <div className="text-right">
            {isQuoteRequired ? (
              <div>
                <div className="text-xl sm:text-2xl font-bold text-amberRed">
                  NT$ {totalPrice.toLocaleString()}
                  <span className="text-sm sm:text-base font-bold text-slate-600 ml-1">＋ 運費另報</span>
                </div>
                {eligibleQuoteDiscount > 0 && (
                  <div className="text-xs text-emerald-700 font-bold mt-0.5">
                    符合滿額折抵：報價後折 NT${eligibleQuoteDiscount}
                  </div>
                )}
                {(earlyMorningFee > 0 || handlingFee > 0) && (
                  <div className="text-xs text-slate-600 font-medium mt-0.5">
                    另計：
                    {[
                      earlyMorningFee > 0 ? `早班 +NT$${earlyMorningFee}` : '',
                      handlingFee > 0 ? `搬運 +NT$${handlingFee} 起` : ''
                    ]
                      .filter(Boolean)
                      .join('、')}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <span className="text-sm text-amberRed mr-1 font-bold">NT$</span>
                <span className="text-3xl font-bold text-amberRed inline-block">
                  {totalPrice.toLocaleString()}
                </span>
                {handlingFee > 0 && (
                  <span className="text-sm font-bold text-amberRed ml-1">起</span>
                )}
                {handlingFee > 0 && (
                  <div className="text-[11px] text-darkWood/55 mt-0.5">
                    含預估搬運費（實支金額以確認後為準）
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CartSummary;
