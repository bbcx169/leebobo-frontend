import React, { useState, useEffect } from 'react';
import { formatSpecificDetails, parseSpecificDetails } from '../../utils/orderDetails';
import {
  isPickupOrder,
  isQuoteRequiredOrder,
  isLargeAreaWarningOrder
} from '../../config/deliveryPricing';

export default function AdminModals({
  alertMsg,
  setAlertMsg,

  editModal,
  setEditModal,
  isUpdating,
  onUpdateOrderTime,

  resendModal,
  setResendModal,
  isResending,
  onResendPDF,

  deleteModal,
  setDeleteModal,
  isDeleting,
  onDeleteOrder
}) {
  const [helperBaseFee, setHelperBaseFee] = useState('');

  const { locationName: locName, address: addrValue } = parseSpecificDetails(editModal?.specificDetails);

  const editOrder = editModal?.order || null;
  const isEditPickup = isPickupOrder(editOrder);
  const isEditQuoteRequired = isQuoteRequiredOrder(editOrder);
  const isEditLargeArea = isLargeAreaWarningOrder(editOrder);

  const eligibleQuoteDiscount = !isEditPickup ? (Number(editOrder?.eligibleQuoteDiscount) || 0) : 0;
  const existingShippingDiscount = !isEditPickup ? (Number(editOrder?.shippingDiscount) || 0) : 0;
  const earlyMorningFee = !isEditPickup ? (Number(editOrder?.earlyMorningFee) || 0) : 0;
  const handlingFee = !isEditPickup ? (Number(editOrder?.handlingFee) || 0) : 0;

  useEffect(() => {
    setHelperBaseFee('');
  }, [editModal?.isOpen, editOrder?.id]);

  const baseOrderSubtotal =
    (Number(editOrder?.candyTotal) || 0) +
    (Number(editOrder?.broomRent) || 0) +
    (Number(editOrder?.broomDeposit) || 0);
  const parsedConfirmedFee =
    editModal?.confirmedShippingFee !== '' &&
    editModal?.confirmedShippingFee !== undefined &&
    editModal?.confirmedShippingFee !== null
      ? Number(editModal.confirmedShippingFee)
      : null;
  const hasValidConfirmedFee =
    parsedConfirmedFee !== null && Number.isFinite(parsedConfirmedFee) && parsedConfirmedFee >= 0;
  const previewTotalAmount = isEditPickup
    ? baseOrderSubtotal
    : hasValidConfirmedFee
      ? baseOrderSubtotal + parsedConfirmedFee
      : null;

  const showQuoteHelper =
    !isEditPickup &&
    isEditQuoteRequired &&
    (eligibleQuoteDiscount > 0 || earlyMorningFee > 0 || handlingFee > 0);

  const handleHelperBaseFeeChange = (rawVal) => {
    setHelperBaseFee(rawVal);
    if (rawVal === '') return;
    const baseNum = Number(rawVal);
    if (!Number.isFinite(baseNum) || baseNum < 0) return;
    const discountedBase = Math.max(0, Math.round(baseNum) - eligibleQuoteDiscount);
    const computedFinal = discountedBase + earlyMorningFee + handlingFee;
    setEditModal({ ...editModal, confirmedShippingFee: String(computedFinal) });
  };

  const handleLocationPartChange = (type, value) => {
    const newLocName = type === 'locName' ? value : locName;
    const newAddrValue = type === 'addrValue' ? value : addrValue;

    const formattedDetails = formatSpecificDetails({
      isPickup: isEditPickup,
      locationName: newLocName,
      address: newAddrValue
    });

    setEditModal({
      ...editModal,
      specificDetails: formattedDetails
    });
  };

  return (
    <>
      {/* 1. 系統提示 Modal */}
      {alertMsg && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-auto shadow-xl transform transition-all animate-[fadeIn_0.2s_ease-out]">
            <h3 className="text-lg font-bold text-gray-900 mb-3">系統訊息</h3>
            <div className="text-gray-600 mb-6 whitespace-pre-line text-sm leading-relaxed">
              {Array.isArray(alertMsg) ? alertMsg.join('\n') : alertMsg}
            </div>
            <button
              onClick={() => setAlertMsg(null)}
              className="w-full bg-amberRed text-white font-bold py-2.5 rounded-xl hover:bg-red-800 transition-colors"
            >
              確定
            </button>
          </div>
        </div>
      )}

      {/* 2. 修改訂單資訊 Modal（含確認運費回填與待報價折抵輔助計算器） */}
      {editModal?.isOpen && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl border border-gray-100 animate-[fadeIn_0.2s_ease-out] my-auto max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-2 border-b border-gray-100 pb-3 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
              修改訂單資訊
            </h3>
            <p className="text-sm text-gray-500 mb-4 mt-3">訂單編號：<span className="font-bold text-gray-800">#{editModal.order?.orderNumber}</span></p>

            <div className="space-y-4 mb-6">
              {/* 原始配送選擇與提醒（保留原始紀錄不覆蓋） */}
              {!isEditPickup && (
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-gray-700">
                      客戶選擇：{editOrder?.shippingDisplayName || editOrder?.deliveryCity || '專車配送'}
                    </span>
                    {isEditQuoteRequired && (
                      <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                        運費待報價
                      </span>
                    )}
                    {eligibleQuoteDiscount > 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                        可折 NT${eligibleQuoteDiscount}
                      </span>
                    )}
                    {earlyMorningFee > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                        早班 +NT${earlyMorningFee}
                      </span>
                    )}
                    {isEditLargeArea && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300 font-bold">
                        大範圍覆核
                      </span>
                    )}
                  </div>
                  {editOrder?.handlingSummary && (
                    <div className="text-gray-600">搬運方式：{editOrder.handlingSummary}</div>
                  )}
                  {!isEditQuoteRequired && existingShippingDiscount > 0 && (
                    <div className="text-emerald-700 font-bold">
                      已套用滿額折抵：-NT${existingShippingDiscount}（糖葫蘆小計 NT${Number(editOrder?.candyTotal || 0).toLocaleString()}）
                    </div>
                  )}
                  {isEditLargeArea && (
                    <div className="text-amber-800 font-medium">
                      ⚠️ 大範圍行政區，派車前請確認實際地址是否位於山區、靠海或邊界地段。
                    </div>
                  )}
                </div>
              )}

              {/* 日期與時間 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1">新活動日期</label>
                  <input
                    type="date"
                    value={editModal.eventDate}
                    onChange={e => setEditModal({ ...editModal, eventDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1">新活動時間</label>
                  <input
                    type="time"
                    value={editModal.eventTime}
                    onChange={e => setEditModal({ ...editModal, eventTime: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>
              </div>

              {/* 確認運費回填（非自取訂單顯示；待報價含折抵／早班／搬運時附輔助計算器） */}
              {!isEditPickup && (
                <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200 space-y-3">
                  {showQuoteHelper && (
                    <div className="p-3 rounded-lg bg-white border border-emerald-200 space-y-1.5">
                      <label className="block text-xs font-bold text-emerald-800">
                        核定基本運費（輔助試算，輸入後自動帶入最終運費）
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={helperBaseFee}
                        onChange={e => handleHelperBaseFeeChange(e.target.value)}
                        placeholder="輸入專車核定基本車資（尚未扣折抵）"
                        className="w-full px-3 py-2 bg-emerald-50/40 border border-emerald-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold text-gray-800"
                      />
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        公式：max(0, 基本車資
                        {eligibleQuoteDiscount > 0 ? ` - 折抵 ${eligibleQuoteDiscount}` : ''})
                        {earlyMorningFee > 0 ? ` + 早班 ${earlyMorningFee}` : ''}
                        {handlingFee > 0 ? ` + 搬運參考 ${handlingFee}` : ''}
                      </p>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-blue-900">
                      確認運費（NT$）{isEditQuoteRequired ? ' — 最終實收運費' : ' — 可依實際調整'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={editModal.confirmedShippingFee ?? ''}
                      onChange={e => setEditModal({ ...editModal, confirmedShippingFee: e.target.value })}
                      placeholder={isEditQuoteRequired ? '尚未報價，請輸入最終實收運費' : '輸入確認後運費'}
                      className="w-full px-4 py-2.5 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-gray-800"
                    />
                  </div>

                  <div className="flex flex-wrap justify-between gap-1 text-xs text-gray-600 pt-1">
                    <span>商品＋掃帚小計：NT$ {baseOrderSubtotal.toLocaleString()}</span>
                    <span className="font-bold text-blue-800">
                      {previewTotalAmount !== null
                        ? `新總金額：NT$ ${previewTotalAmount.toLocaleString()}`
                        : '總金額：運費另報'}
                    </span>
                  </div>
                </div>
              )}

              {/* 拆分地點名稱 */}
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">地點名稱 (餐廳/門市/大樓)</label>
                <input
                  type="text"
                  value={locName}
                  onChange={e => handleLocationPartChange('locName', e.target.value)}
                  placeholder="例如：寧夏夜市攤位、某某婚宴會館"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>

              {/* 拆分詳細地址 */}
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">詳細地址</label>
                <input
                  type="text"
                  value={addrValue}
                  onChange={e => handleLocationPartChange('addrValue', e.target.value)}
                  placeholder="例如：臺北市大同區寧夏路..."
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>

              {/* 修改備註 */}
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">修改備註</label>
                <textarea
                  value={editModal.notes || ''}
                  onChange={e => setEditModal({ ...editModal, notes: e.target.value })}
                  placeholder="請輸入訂單備註 (若無則留白)..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm min-h-[60px] resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setEditModal({ isOpen: false, order: null, eventDate: '', eventTime: '', specificDetails: '', notes: '', confirmedShippingFee: '' })}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={onUpdateOrderTime}
                disabled={isUpdating}
                className="flex-1 px-4 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {isUpdating ? '處理中...' : '確認修改'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. 補發 PDF Modal */}
      {resendModal?.isOpen && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl border border-gray-100 animate-[fadeIn_0.2s_ease-out]">
            <h3 className="text-xl font-bold text-gray-900 mb-2 border-b border-gray-100 pb-3 flex items-center gap-2">
              <svg className="w-5 h-5 text-amberRed" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
              補發訂單明細 PDF
            </h3>
            <p className="text-sm text-gray-500 mb-4 mt-3">系統將重新發送訂單 <span className="font-bold text-gray-800">#{resendModal.order?.orderNumber}</span> 的 PDF 明細至客戶信箱。</p>

            <div className="mb-6">
              <label className="block text-xs font-bold text-gray-400 mb-1">接收人 Email</label>
              <input
                type="email"
                value={resendModal.email}
                onChange={e => setResendModal({ ...resendModal, email: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-amberRed outline-none"
                placeholder="請輸入電子信箱"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setResendModal({ isOpen: false, order: null, email: '' })}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={onResendPDF}
                disabled={isResending}
                className="flex-1 px-4 py-2.5 bg-amberRed text-white font-bold rounded-xl hover:bg-red-800 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {isResending ? '發送中...' : '確認發送'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. 刪除訂單 Modal */}
      {deleteModal?.isOpen && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl border border-red-100 animate-[fadeIn_0.2s_ease-out]">
            <h3 className="text-xl font-bold text-gray-900 mb-2 border-b border-gray-100 pb-3 flex items-center gap-2">
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>
              刪除訂單
            </h3>
            <div className="text-sm text-gray-600 mb-4 mt-3 leading-relaxed">
              <p>即將刪除 Firebase Firestore 中的訂單：</p>
              <p className="mt-2 font-bold text-gray-900">#{deleteModal.order?.orderNumber}</p>
              <p className="mt-2 text-red-600 font-bold">此操作無法復原，請輸入完整訂單編號後再刪除。</p>
            </div>

            <div className="mb-6">
              <label className="block text-xs font-bold text-gray-400 mb-1">確認訂單編號</label>
              <input
                type="text"
                value={deleteModal.confirmText || ''}
                onChange={e => setDeleteModal({ ...deleteModal, confirmText: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                placeholder={`請輸入 ${deleteModal.order?.orderNumber || ''}`}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ isOpen: false, order: null, confirmText: '' })}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={onDeleteOrder}
                disabled={isDeleting || deleteModal.confirmText !== deleteModal.order?.orderNumber}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex justify-center items-center gap-2"
              >
                {isDeleting ? '刪除中...' : '確認刪除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
