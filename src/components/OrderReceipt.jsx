// src/components/OrderReceipt.jsx

import React from 'react';
import { parseSpecificDetails } from '../utils/orderDetails';
import {
  ORIGIN_DISPLAY,
  LARGE_AREA_WARNING_TEXT,
  isPickupOrder,
  isQuoteRequiredOrder,
  isLargeAreaWarningOrder,
  formatOrderShippingText
} from '../config/deliveryPricing';

const OrderReceipt = ({ order, products }) => {
  if (!order || !order.payload) return null;

  const p = order.payload;
  const {
    cart,
    candyQty,
    broomQty,
    candySubtotal,
    broomRent,
    broomDeposit,
    totalPrice,
    orderNumber
  } = order;

  const displayTime = p.orderTime ? p.orderTime.split(':').slice(0, 2).join(':') : '';
  const isPickup = isPickupOrder(p);
  const isQuoteRequired = isQuoteRequiredOrder(p);
  const isLargeArea = isLargeAreaWarningOrder(p);
  const shippingDisplay = formatOrderShippingText(p);
  const handlingFee = isPickup ? 0 : (Number(p.handlingFee) || 0);
  const earlyMorningFee = isPickup ? 0 : (Number(p.earlyMorningFee) || 0);
  const shippingDiscount = !isPickup && !isQuoteRequired ? (Number(p.shippingDiscount) || 0) : 0;
  const eligibleQuoteDiscount = !isPickup && isQuoteRequired ? (Number(p.eligibleQuoteDiscount) || 0) : 0;
  const isConfirmedShipping = p.shippingStatus === 'confirmed';
  const hasStructuredFixedBreakdown =
    !isPickup &&
    !isQuoteRequired &&
    !isConfirmedShipping &&
    p.baseShippingFee !== undefined &&
    p.baseShippingFee !== null;

  const resolvedTotal =
    totalPrice !== undefined && totalPrice !== null
      ? Number(totalPrice)
      : Number(p.totalAmount) || 0;

  const remoteExtras = [];
  if (earlyMorningFee > 0) remoteExtras.push(`早班 +NT$${earlyMorningFee}`);
  if (handlingFee > 0) remoteExtras.push(`搬運 +NT$${handlingFee} 起`);

  const renderDetailRow = (label, value) => (
    <React.Fragment>
      <span className="text-darkWood/60 font-medium">{label}</span>
      <span className={`text-darkWood font-bold ${!value || value === '未提供' ? 'text-gray-400 font-normal' : ''}`}>
        {value || '未提供'}
      </span>
    </React.Fragment>
  );

  const { address: detailAddress, locationName: locationText } = parseSpecificDetails(p.specificDetails);

  const isWedding = p.eventType === '浪漫婚禮 / 喜宴';
  const names = p.recipientName ? p.recipientName.split(' / ') : [];
  const phones = p.recipientPhone ? p.recipientPhone.split(' / ') : [];

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl border border-warmWood/30 shadow-sm space-y-6 text-sm animate-[fadeIn_0.5s_ease-out]">

      {/* 標頭區塊 */}
      <div className="text-center border-b border-warmWood/20 pb-6 mb-2">
        <h2 className="text-3xl md:text-4xl font-bold text-amberRed mb-4 tracking-widest font-serif">
          李伯伯糖葫蘆
        </h2>
        <div className="text-darkWood/80 space-y-1 font-medium">
          <p className="text-base font-bold text-darkWood">
            訂購單編號 ： {orderNumber || p.orderNumber || '未提供'}
          </p>
          <p className="text-base opacity-90">
            訂購時間：{p.orderDate || '未提供'} {displayTime}
          </p>
        </div>
      </div>

      {/* 交貨方式區塊 */}
      <div className="space-y-3 pt-2">
        <h3 className="text-base font-bold text-amberRed border-b border-warmWood/20 pb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          交貨方式
        </h3>
        <div className="pt-1 flex flex-wrap items-center gap-2">
          {isPickup ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-600 border border-orange-200 rounded-lg text-sm font-bold shadow-sm">
              🏪 門市自取
            </span>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-sm font-bold shadow-sm">
                🚚 雙北專車配送
              </span>
              {p.handlingSummary && (
                <span className="inline-flex items-center px-3 py-1.5 bg-creamBg text-darkWood border border-warmWood/30 rounded-lg text-xs font-bold">
                  {p.handlingSummary}
                </span>
              )}
              {earlyMorningFee > 0 && (
                <span className="inline-flex items-center px-3 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold">
                  早班 09:30 前 +NT${earlyMorningFee}
                </span>
              )}
              {shippingDiscount > 0 && (
                <span className="inline-flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold">
                  滿額運費折 NT${shippingDiscount}
                </span>
              )}
              {isQuoteRequired && (
                <span className="inline-flex items-center px-3 py-1.5 bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold">
                  運費待報價
                </span>
              )}
              {eligibleQuoteDiscount > 0 && (
                <span className="inline-flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold">
                  保留滿額折 NT${eligibleQuoteDiscount} 資格
                </span>
              )}
            </>
          )}
        </div>

        {!isPickup && isQuoteRequired && eligibleQuoteDiscount > 0 && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs leading-relaxed font-medium">
            ✅ 符合滿額運費折抵資格：將於專人報價確認基本運費後扣除 <strong>NT${eligibleQuoteDiscount}</strong>（下限 NT$0；早班與搬運費不參與折抵）。
          </div>
        )}
        {!isPickup && isLargeArea && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs leading-relaxed font-medium">
            ⚠️ {LARGE_AREA_WARNING_TEXT}
          </div>
        )}
        {!isPickup && isQuoteRequired && (
          <div className="p-3 rounded-xl bg-slate-100 border border-slate-300 text-slate-800 text-xs leading-relaxed font-medium">
            ℹ️ 此筆訂單運費為「另行報價」，將於確認完整地址與即時車況後，由專人與您聯繫提供正式運費報價。
          </div>
        )}
      </div>

      {/* 區塊 1：活動資訊 */}
      <div className="space-y-3 pt-2">
        <h3 className="text-base font-bold text-amberRed border-b border-warmWood/20 pb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          活動資訊
        </h3>
        <div className="grid grid-cols-[88px_1fr] gap-y-2">
          {renderDetailRow('活動類型', p.eventType)}
          {renderDetailRow('活動日期', p.eventDate)}

          {isPickup ? (
            <>
              {renderDetailRow('取貨時間', '需配合商家時間地點自取')}
              {renderDetailRow('取貨地址', '需配合商家時間地點自取')}
            </>
          ) : (
            <>
              {renderDetailRow(
                '收貨時間',
                earlyMorningFee > 0 ? `${p.eventTime}（早班 +NT$${earlyMorningFee}）` : p.eventTime
              )}
              {p.shippingDisplayName && renderDetailRow('出貨起點', ORIGIN_DISPLAY)}
              {p.shippingDisplayName && renderDetailRow('收件區域', p.shippingDisplayName)}
              {renderDetailRow('地點名稱', locationText)}
              {renderDetailRow('配送地址', detailAddress)}
              {p.handlingTitle && renderDetailRow('交貨／搬運', p.handlingTitle)}
            </>
          )}
        </div>
      </div>

      {/* 區塊 2：聯絡資訊 */}
      <div className="space-y-3 pt-2">
        <h3 className="text-base font-bold text-amberRed border-b border-warmWood/20 pb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
          聯絡資訊
        </h3>
        <div className="grid grid-cols-[88px_1fr] gap-y-2">
          {renderDetailRow('訂購人', `${p.ordererName || '未提供'} (${p.ordererPhone || '未提供'})`)}
          {renderDetailRow('電子信箱', p.ordererEmail)}

          {isWedding ? (
            <>
              {renderDetailRow('收貨人 1', names[0] ? `${names[0]} (${phones[0]})` : '未提供')}
              {renderDetailRow('收貨人 2', names[1] ? `${names[1]} (${phones[1]})` : '未提供')}
            </>
          ) : (
            renderDetailRow(isPickup ? '取貨人' : '收貨人', `${p.recipientName || '未提供'} (${p.recipientPhone || '未提供'})`)
          )}

          {renderDetailRow('備註', p.notes)}
        </div>
      </div>

      {/* 區塊 3：購買項目 */}
      <div className="space-y-3 bg-creamBg/50 p-4 rounded-xl border border-warmWood/20">
        <h3 className="text-base font-bold text-darkWood border-b border-warmWood/20 pb-2">購買項目</h3>
        <div className="space-y-2">
          {Object.entries(cart || {}).filter(([id, q]) => parseInt(id, 10) !== 5 && q > 0).map(([id, q]) => {
            const product = products.find(prod => prod.id === parseInt(id, 10));
            if (!product) return null;
            return (
              <div key={id} className="flex justify-between text-darkWood font-medium">
                <span>{product.name} <span className="text-xs text-darkWood/60 ml-1">x {q}</span></span>
                <span>NT$ {(product.price * q).toLocaleString()}</span>
              </div>
            );
          })}
        </div>

        <div className="border-t border-warmWood/20 pt-3 mt-3 space-y-2">
          <div className="flex justify-between text-darkWood/70 text-xs">
            <span>商品小計 ({candyQty} 支)</span>
            <span>NT$ {candySubtotal?.toLocaleString()}</span>
          </div>

          {broomQty > 0 && (
            <>
              <div className="flex justify-between text-darkWood/70 text-xs">
                <span>掃帚租金 ({broomQty} 組)</span>
                <span>NT$ {broomRent?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold text-xs">
                <span>掃帚押金 (歸還後退回)</span>
                <span>NT$ {broomDeposit?.toLocaleString()}</span>
              </div>
            </>
          )}

          {hasStructuredFixedBreakdown ? (
            <>
              <div className="flex justify-between text-darkWood/70 text-xs">
                <span>基本單趟運費</span>
                <span>NT$ {Number(p.baseShippingFee).toLocaleString()}</span>
              </div>
              {shippingDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold text-xs">
                  <span>滿額運費折抵{p.promoLabel ? ` (${p.promoLabel})` : ''}</span>
                  <span>-NT$ {shippingDiscount.toLocaleString()}</span>
                </div>
              )}
              {earlyMorningFee > 0 && (
                <div className="flex justify-between text-darkWood/70 text-xs">
                  <span>早班指定到貨 (09:30 前)</span>
                  <span>+NT$ {earlyMorningFee.toLocaleString()}</span>
                </div>
              )}
              {handlingFee > 0 && (
                <div className="flex justify-between text-darkWood/70 text-xs">
                  <span>{p.handlingTitle || '司機協助搬運'}</span>
                  <span>+NT$ {handlingFee.toLocaleString()} 起</span>
                </div>
              )}
            </>
          ) : (
            <div className="flex justify-between items-start gap-2 text-darkWood/70 text-xs">
              <div>
                <span>配送運費</span>
                {shippingDisplay.subText && (
                  <span className="block text-[11px] text-darkWood/55 mt-0.5">{shippingDisplay.subText}</span>
                )}
              </div>
              <span className={isQuoteRequired ? 'font-bold text-slate-700 shrink-0' : 'shrink-0'}>
                {shippingDisplay.amountText}
              </span>
            </div>
          )}

          <div className="flex justify-between items-end text-darkWood font-bold text-lg pt-3 mt-3 border-t border-warmWood/30 gap-2">
            <span>{isConfirmedShipping ? '訂單總金額' : '預估總金額'}</span>
            <div className="text-right">
              {isQuoteRequired ? (
                <>
                  <span className="text-amberRed">
                    NT$ {resolvedTotal.toLocaleString()}
                    <span className="text-sm text-slate-600 ml-1">＋ 運費另報</span>
                  </span>
                  {eligibleQuoteDiscount > 0 && (
                    <span className="block text-[11px] font-bold text-emerald-700 mt-0.5">
                      符合滿額折抵：報價後折 NT${eligibleQuoteDiscount}
                    </span>
                  )}
                  {remoteExtras.length > 0 && (
                    <span className="block text-[11px] font-medium text-slate-600 mt-0.5">
                      另計：{remoteExtras.join('、')}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="text-amberRed">
                    NT$ {resolvedTotal.toLocaleString()}
                    {!isConfirmedShipping && !isPickup && handlingFee > 0 ? ' 起' : ''}
                  </span>
                  {!isConfirmedShipping && !isPickup && handlingFee > 0 && (
                    <span className="block text-[11px] font-medium text-darkWood/55 mt-0.5">
                      含預估搬運費（實際金額以確認後為準）
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 區塊 4：訂購需知 */}
      <div className="space-y-3 pt-2">
        <h3 className="text-base font-bold text-amberRed border-b border-warmWood/20 pb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          訂購需知
        </h3>
        <div className="bg-creamBg/50 p-4 rounded-xl border border-warmWood/20 text-darkWood/80 leading-relaxed text-sm">
          親愛的顧客您好：為了確保您的訂單能順利處理，建議您在下單前詳讀官網中的{' '}
          <a
            href="https://www.leebobo.com/process"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amberRed underline font-bold hover:text-amberRed/80 transition-colors"
          >
            訂購流程與常見問題 (FAQ)
          </a>
          。裡面整理了關於配送、訂單修改及常見疑問的說明，希望能幫助您擁有更流暢的訂購體驗，謝謝您的支持！
        </div>
      </div>

    </div>
  );
};

export default OrderReceipt;
