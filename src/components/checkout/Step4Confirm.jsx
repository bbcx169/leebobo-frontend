// src/components/checkout/Step4Confirm.jsx

import React from 'react';
import { ORIGIN_DISPLAY } from '../../config/deliveryPricing';
import DeliveryAlerts from '../delivery/DeliveryAlerts';

const Step4Confirm = ({
  formData,
  cart,
  products,
  broomQty,
  broomRent,
  broomDeposit,
  deliveryQuote,
  fullAddress,
  totalPrice
}) => {
  const isPickup = formData.deliveryMethod === 'pickup';
  const isQuoteRequired = !isPickup && deliveryQuote?.shippingStatus === 'quote_required';
  const handlingFee = !isPickup ? (deliveryQuote?.handlingFee || 0) : 0;
  const earlyMorningFee = !isPickup ? (deliveryQuote?.earlyMorningFee || 0) : 0;
  const shippingDiscount = !isPickup && !isQuoteRequired ? (deliveryQuote?.shippingDiscount || 0) : 0;
  const eligibleQuoteDiscount = !isPickup && isQuoteRequired ? (deliveryQuote?.eligibleQuoteDiscount || 0) : 0;

  const renderDetailRow = (label, value) => (
    <React.Fragment>
      <span className="text-darkWood/60 font-medium">{label}</span>
      <span className={`text-darkWood font-bold ${!value || value === '未提供' ? 'text-gray-400 font-normal' : ''}`}>
        {value || '未提供'}
      </span>
    </React.Fragment>
  );

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      <h2 className="text-2xl font-bold text-darkWood mb-6 font-serif flex items-center gap-2">
        <span className="bg-amberRed/10 p-2 rounded-lg text-amberRed">04</span> 確認訂單明細
      </h2>

      <div className="bg-white p-6 rounded-2xl border border-warmWood/30 shadow-sm space-y-6 text-sm">

        {/* 交貨方式視覺標籤 */}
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
                {deliveryQuote && (
                  <span className="inline-flex items-center px-3 py-1.5 bg-creamBg text-darkWood border border-warmWood/30 rounded-lg text-xs font-bold">
                    {deliveryQuote.handling.summary}
                  </span>
                )}
                {earlyMorningFee > 0 && (
                  <span className="inline-flex items-center px-3 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold">
                    早班 09:30 前 +NT${earlyMorningFee}
                  </span>
                )}
                {shippingDiscount > 0 && (
                  <span className="inline-flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold">
                    {deliveryQuote.promoLabel}・運費折 NT${shippingDiscount}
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
          {!isPickup && deliveryQuote && (
            <DeliveryAlerts quote={deliveryQuote} />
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
            {renderDetailRow('活動類型', formData.eventType === 'wedding' ? '浪漫婚禮 / 喜宴' : formData.eventType === 'school' ? '校園活動 / 園遊會' : '其他')}
            {renderDetailRow('活動日期', formData.weddingDate || formData.generalDate)}
            {isPickup ? (
              <>
                {renderDetailRow('取貨時間', '需配合商家時間地點自取')}
                {renderDetailRow('取貨地址', '需配合商家時間地點自取')}
              </>
            ) : (
              <>
                {renderDetailRow(
                  '收貨時間',
                  earlyMorningFee > 0
                    ? `${formData.weddingTime || formData.generalTime}（早班指定到貨 +NT$${earlyMorningFee}）`
                    : (formData.weddingTime || formData.generalTime)
                )}
                {renderDetailRow('出貨起點', ORIGIN_DISPLAY)}
                {renderDetailRow('收件區域', deliveryQuote?.displayName || '')}
                {renderDetailRow('地點名稱', formData.eventType === 'wedding' ? formData.weddingLocation : formData.generalLocation)}
                {renderDetailRow('配送地址', fullAddress)}
                {renderDetailRow('交貨／搬運', deliveryQuote?.handling?.title || '一樓／平面點交')}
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
            {renderDetailRow('訂購人', `${formData.ordererName || '未提供'} (${formData.ordererPhone || '未提供'})`)}
            {renderDetailRow('電子信箱', formData.ordererEmail)}

            {formData.eventType === 'wedding' ? (
              <>
                {renderDetailRow('收貨人 1', `${formData.recipientName || '未提供'} (${formData.recipientPhone || '未提供'})`)}
                {renderDetailRow('收貨人 2', `${formData.recipientName2 || '未提供'} (${formData.recipientPhone2 || '未提供'})`)}
              </>
            ) : (
              renderDetailRow(isPickup ? '取貨人' : '收貨人', `${formData.recipientName || '未提供'} (${formData.recipientPhone || '未提供'})`)
            )}

            {renderDetailRow('備註', formData.notes)}
          </div>
        </div>

        {/* 區塊 3：購買明細 */}
        <div className="bg-creamBg/50 p-5 rounded-xl border border-warmWood/20">
          <h3 className="text-base font-bold text-darkWood border-b border-warmWood/20 pb-2 mb-3">購買明細</h3>
          <div className="space-y-3 mb-4">
            {Object.entries(cart).map(([id, qty]) => {
              if (parseInt(id, 10) === 5 || qty === 0) return null;
              const product = products.find(p => p.id === parseInt(id, 10));
              return (
                <div key={id} className="flex justify-between items-center">
                  <span className="text-darkWood font-medium">{product?.name} <span className="text-darkWood/50 ml-1 text-xs">x {qty}</span></span>
                  <span className="text-darkWood font-bold">NT$ {(product?.price * qty).toLocaleString()}</span>
                </div>
              );
            })}

            {broomQty > 0 && (
              <>
                <div className="flex justify-between items-center">
                  <span className="text-darkWood font-medium">承租掃帚 (租金) <span className="text-darkWood/50 ml-1 text-xs">x {broomQty}</span></span>
                  <span className="text-darkWood font-bold">NT$ {broomRent.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-emerald-600 font-medium">掃帚押金 (歸還後退回)</span>
                  <span className="text-emerald-600 font-bold">NT$ {broomDeposit.toLocaleString()}</span>
                </div>
              </>
            )}

            {isPickup ? (
              <div className="flex justify-between items-center">
                <span className="text-darkWood font-medium">配送運費 <span className="text-darkWood/55 text-xs ml-1">(門市自取)</span></span>
                <span className="text-darkWood font-bold">NT$ 0</span>
              </div>
            ) : isQuoteRequired ? (
              <>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="text-darkWood font-medium">基本單趟運費</div>
                    {eligibleQuoteDiscount > 0 && (
                      <div className="text-xs text-emerald-700 font-bold mt-0.5">
                        滿額折抵（{deliveryQuote?.promoLabel}）：報價確認後扣除 NT${eligibleQuoteDiscount}（下限 NT$0）
                      </div>
                    )}
                    {deliveryQuote?.remoteExtras?.length > 0 && (
                      <div className="text-xs text-slate-600 mt-0.5">
                        另計：{deliveryQuote.remoteExtras.join('、')}
                      </div>
                    )}
                  </div>
                  <span className="text-slate-700 font-bold shrink-0">另行報價</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between items-center">
                  <span className="text-darkWood font-medium">
                    基本單趟運費 <span className="text-darkWood/55 text-xs ml-1">({deliveryQuote?.displayName})</span>
                  </span>
                  <span className="text-darkWood font-bold">NT$ {(deliveryQuote?.baseShippingFee || 0).toLocaleString()}</span>
                </div>
                {shippingDiscount > 0 && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-emerald-700 font-bold">
                      滿額運費折抵（{deliveryQuote?.promoLabel}）
                    </span>
                    <span className="text-emerald-700 font-bold">-NT$ {shippingDiscount.toLocaleString()}</span>
                  </div>
                )}
                {earlyMorningFee > 0 && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-darkWood/75 font-medium">早班指定到貨（09:30 前）</span>
                    <span className="text-darkWood font-bold">+NT$ {earlyMorningFee.toLocaleString()}</span>
                  </div>
                )}
                {handlingFee > 0 && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-darkWood/75 font-medium">
                      {deliveryQuote?.handling?.title}
                    </span>
                    <span className="text-darkWood font-bold">+NT$ {handlingFee.toLocaleString()} 起</span>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="pt-4 border-t border-warmWood/20 flex justify-between items-end gap-2">
            <span className="text-sm font-bold text-darkWood shrink-0">預估總金額</span>
            <div className="text-right">
              {isQuoteRequired ? (
                <>
                  <span className="text-xl sm:text-2xl font-black text-amberRed">
                    NT$ {totalPrice.toLocaleString()}
                    <span className="text-sm sm:text-base text-slate-600 ml-1">＋ 運費另報</span>
                  </span>
                  {eligibleQuoteDiscount > 0 && (
                    <div className="text-xs text-emerald-700 font-bold mt-0.5">
                      符合滿額折抵：報價後折 NT${eligibleQuoteDiscount}
                    </div>
                  )}
                  {deliveryQuote?.remoteExtras?.length > 0 && (
                    <div className="text-xs text-slate-600 mt-0.5">
                      另計：{deliveryQuote.remoteExtras.join('、')}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <span className="text-2xl font-black text-amberRed">
                    NT$ {totalPrice.toLocaleString()}
                    {handlingFee > 0 ? ' 起' : ''}
                  </span>
                  {handlingFee > 0 && (
                    <div className="text-[11px] text-darkWood/60 mt-0.5">
                      含預估搬運費（實際金額以確認後為準）
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step4Confirm;
