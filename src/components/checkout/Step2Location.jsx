import React, { useState } from 'react';
import { ORIGIN_DISPLAY } from '../../config/deliveryPricing';
import DistrictSelector from '../delivery/DistrictSelector';
import HandlingSelector from '../delivery/HandlingSelector';
import DeliveryTierTable from '../delivery/DeliveryTierTable';
import DeliveryAlerts from '../delivery/DeliveryAlerts';

const Step2Location = ({
  formData,
  handleFormChange,
  onSelectDeliveryMethod,
  onSelectDistrict,
  onCustomOtherAreaChange,
  onSelectHandling,
  deliveryQuote
}) => {
  const [showTierTable, setShowTierTable] = useState(false);

  const isPickup = formData.deliveryMethod === 'pickup';
  const isDedicatedVan = formData.deliveryMethod === 'dedicated_van';

  const renderTimeOptions = () => {
    const options = [<option key="empty" value="" disabled>請選擇時間</option>];
    for (let m = 6 * 60 + 30; m <= 19 * 60; m += 30) {
      const h = Math.floor(m / 60);
      const mins = m % 60;
      const timeStr = `${String(h).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
      options.push(<option key={timeStr} value={timeStr}>{timeStr}</option>);
    }
    return options;
  };

  const addressPrefix = deliveryQuote
    ? deliveryQuote.isOther
      ? (deliveryQuote.customOtherArea || '外縣市')
      : deliveryQuote.displayName
    : '請先選擇行政區';

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      <h2 className="text-2xl font-bold text-darkWood mb-4 font-serif flex items-center gap-2">
        <span className="bg-amberRed/10 p-2 rounded-lg text-amberRed">02</span> 場地與物流資訊
      </h2>

      {/* 配送方式單選 */}
      <div className="space-y-2.5">
        <label className="block text-sm font-bold text-darkWood">配送方式 *</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            aria-pressed={isDedicatedVan}
            onClick={() => onSelectDeliveryMethod('dedicated_van')}
            className={`p-4 rounded-xl border-2 text-left transition-all flex items-start gap-3 ${
              isDedicatedVan
                ? 'border-amberRed bg-amberRed/5 shadow-sm'
                : 'border-warmWood/30 bg-pureWhite hover:border-amberRed/40'
            }`}
          >
            <span className="text-2xl leading-none mt-0.5" aria-hidden="true">🚚</span>
            <span className="min-w-0">
              <span className="block font-bold text-darkWood text-base">雙北專車配送</span>
              <span className="block text-xs text-darkWood/65 mt-1 leading-relaxed">
                出貨起點：{ORIGIN_DISPLAY}（含外縣市另報價）
              </span>
            </span>
          </button>

          <button
            type="button"
            aria-pressed={isPickup}
            onClick={() => onSelectDeliveryMethod('pickup')}
            className={`p-4 rounded-xl border-2 text-left transition-all flex items-start gap-3 ${
              isPickup
                ? 'border-amberRed bg-amberRed/5 shadow-sm'
                : 'border-warmWood/30 bg-pureWhite hover:border-amberRed/40'
            }`}
          >
            <span className="text-2xl leading-none mt-0.5" aria-hidden="true">🏪</span>
            <span className="min-w-0">
              <span className="block font-bold text-darkWood text-base">門市自取</span>
              <span className="block text-xs text-darkWood/65 mt-1 leading-relaxed">
                免運費・需配合商家時間地點自取
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* 選擇「雙北專車配送」時展開運費試算器模組 */}
      {isDedicatedVan && (
        <div className="space-y-6">
          {/* 行政區快選 */}
          <div className="p-4 sm:p-5 rounded-2xl bg-pureWhite border border-warmWood/30 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-darkWood">收件行政區 *</h3>
              <span className="text-xs text-darkWood/60">出貨起點：{ORIGIN_DISPLAY}</span>
            </div>
            <DistrictSelector
              selectedCity={formData.shippingCity}
              selectedDistrict={formData.shippingDistrict}
              customOtherArea={formData.customOtherArea}
              onSelectDistrict={onSelectDistrict}
              onCustomOtherAreaChange={onCustomOtherAreaChange}
              compact
            />
          </div>

          {/* 交貨／搬運方式 */}
          <div className="p-4 sm:p-5 rounded-2xl bg-pureWhite border border-warmWood/30 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-darkWood">交貨／搬運方式 *</h3>
              <span className="text-xs text-darkWood/55">單選項目</span>
            </div>
            <HandlingSelector
              selectedHandlingId={formData.handlingOptionId || 'none'}
              onSelectHandling={onSelectHandling}
            />
          </div>

          {/* 即時運費預覽與大範圍／遠距提醒 */}
          {deliveryQuote && (
            <div className="p-4 sm:p-5 rounded-2xl bg-creamBg/70 border border-warmWood/35 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-darkWood/60 font-medium">目前選擇區域</div>
                  <div className="text-base font-black text-darkWood">{deliveryQuote.displayName}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-darkWood/60 font-medium">預估單趟運費</div>
                  <div
                    className={`text-xl font-black ${
                      deliveryQuote.isRemote ? 'text-slate-600' : 'text-amberRed'
                    }`}
                  >
                    {deliveryQuote.isRemote
                      ? '另行報價'
                      : deliveryQuote.handlingFee > 0
                        ? `NT$${deliveryQuote.totalShippingFee} 起`
                        : `NT$${deliveryQuote.totalShippingFee}`}
                  </div>
                  {deliveryQuote.isRemote && deliveryQuote.handlingFee > 0 && (
                    <div className="text-xs font-bold text-slate-600">
                      搬運另計 +NT${deliveryQuote.handlingFee} 起
                    </div>
                  )}
                </div>
              </div>

              <DeliveryAlerts quote={deliveryQuote} />

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowTierTable(prev => !prev)}
                  aria-expanded={showTierTable}
                  className="text-xs font-bold text-amberRed hover:text-darkWood underline underline-offset-4 transition-colors"
                >
                  {showTierTable ? '收合運費價目表 ▴' : '查看雙北與其他地區運費價目表 ▾'}
                </button>
              </div>

              {showTierTable && (
                <div className="pt-2">
                  <DeliveryTierTable activeTierId={deliveryQuote.tierId} />
                </div>
              )}
            </div>
          )}

          {/* 既有收貨時間、地點名稱與詳細地址欄位 */}
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-darkWood mb-2">收貨時間 *</label>
              <select
                name={formData.eventType === 'wedding' ? 'weddingTime' : 'generalTime'}
                required
                value={formData.weddingTime || formData.generalTime}
                onChange={handleFormChange}
                className="w-full px-4 py-3 rounded-xl border border-warmWood/30 bg-pureWhite outline-none"
              >
                {renderTimeOptions()}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-darkWood mb-2">地點名稱 *</label>
              <input
                type="text"
                name={formData.eventType === 'wedding' ? 'weddingLocation' : 'generalLocation'}
                required
                placeholder={formData.eventType === 'wedding' ? '例：○○婚宴會館○○廳' : '例：OO國小'}
                value={formData.eventType === 'wedding' ? formData.weddingLocation : formData.generalLocation}
                onChange={handleFormChange}
                className="w-full px-4 py-3 rounded-xl border border-warmWood/30 bg-pureWhite outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-darkWood mb-2">完整地址 *</label>
              <div className="flex flex-col gap-2">
                <div className="flex items-stretch w-full rounded-xl border border-warmWood/30 overflow-hidden bg-pureWhite">
                  <div className="bg-creamBg text-darkWood/80 px-3 sm:px-4 py-3 border-r border-warmWood/30 font-bold text-xs sm:text-sm flex items-center shrink-0">
                    {addressPrefix}
                  </div>
                  <input
                    type="text"
                    name={formData.eventType === 'wedding' ? 'weddingAddress' : 'generalAddress'}
                    required
                    placeholder={
                      deliveryQuote?.isOther
                        ? '請填寫完整縣市、鄉鎮市區與門牌樓層'
                        : '例：文化路一段 100 號 3 樓'
                    }
                    value={formData.eventType === 'wedding' ? formData.weddingAddress : formData.generalAddress}
                    onChange={handleFormChange}
                    className="w-full px-4 py-3 outline-none bg-transparent text-sm sm:text-base"
                  />
                </div>
                <p className="text-xs text-darkWood/65 font-medium leading-relaxed pl-1">
                  💡 溫馨提醒：預設為一樓／平面點交；若需司機協助搬運上樓，請於上方「交貨／搬運方式」選擇對應加購項目。
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 選擇「門市自取」 */}
      {isPickup && (
        <div>
          <label className="block text-sm font-medium text-darkWood mb-2">取貨方式</label>
          <input
            type="text"
            disabled
            value="需配合商家時間地點自取"
            className="w-full px-4 py-3 rounded-xl border border-warmWood/30 bg-gray-100 text-gray-500"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-darkWood mb-2">特殊備註</label>
        <textarea
          name="notes"
          rows="3"
          placeholder="若有特殊進場動線、聯絡時間或搬運留意事項請在此填寫..."
          value={formData.notes}
          onChange={handleFormChange}
          className="w-full px-4 py-3 rounded-xl border border-warmWood/30 bg-pureWhite outline-none resize-none"
        />
      </div>
    </div>
  );
};

export default Step2Location;
