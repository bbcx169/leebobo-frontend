import React from 'react';
import { DELIVERY_TIERS } from '../../config/deliveryPricing';

export default function DeliveryTierTable({ activeTierId = null }) {
  return (
    <div className="bg-white rounded-2xl border border-warmWood/30 overflow-hidden shadow-sm">
      <div className="px-5 py-4 border-b border-warmWood/20 bg-creamBg/40">
        <h3 className="text-base sm:text-lg font-bold text-darkWood font-serif">
          雙北與其他地區運費價目表
        </h3>
        <p className="text-xs text-darkWood/60 mt-0.5">
          自動高亮您目前選中區域所屬的運費列。
        </p>
      </div>

      {/* 桌機與平板：純靜態 2 欄表格（單趟運費｜對應行政區） */}
      <div className="hidden sm:block">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-creamBg/60 border-b border-warmWood/20 text-left">
              <th scope="col" className="w-36 px-5 py-3 text-xs font-bold text-darkWood/70">
                單趟運費
              </th>
              <th scope="col" className="px-5 py-3 text-xs font-bold text-darkWood/70">
                對應行政區
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warmWood/20">
            {DELIVERY_TIERS.map(tier => {
              const isActive = activeTierId === tier.id;
              const rowClass = isActive
                ? tier.isRemote
                  ? 'bg-slate-100/90'
                  : 'bg-amberRed/10'
                : 'bg-white';
              const accentClass = isActive
                ? tier.isRemote
                  ? 'border-l-4 border-l-slate-600'
                  : 'border-l-4 border-l-amberRed'
                : 'border-l-4 border-l-transparent';

              return (
                <tr key={tier.id} className={`${rowClass} transition-colors`}>
                  <td
                    className={`px-5 py-3.5 align-middle font-black whitespace-nowrap ${accentClass} ${
                      tier.isRemote ? 'text-sm text-slate-600' : 'text-base text-darkWood'
                    }`}
                  >
                    {tier.isRemote ? '另行報價' : `NT$${tier.price}`}
                  </td>
                  <td className="px-5 py-3.5 align-middle text-[13px] text-darkWood/75 leading-relaxed">
                    {tier.taipei.length > 0 && (
                      <div>
                        <strong className="text-darkWood">臺北市：</strong>
                        {tier.taipei.join('、')}
                      </div>
                    )}
                    {tier.newTaipei.length > 0 && (
                      <div>
                        <strong className="text-darkWood">新北市：</strong>
                        {tier.newTaipei.join('、')}
                      </div>
                    )}
                    {tier.otherAreas.length > 0 && (
                      <div>
                        <strong className="text-darkWood">非雙北地區：</strong>
                        {tier.otherAreas.join('、')}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 手機版（< 640px）：純靜態直排卡片列，避免水平捲軸破版 */}
      <div className="sm:hidden divide-y divide-warmWood/20">
        {DELIVERY_TIERS.map(tier => {
          const isActive = activeTierId === tier.id;
          const rowClass = isActive
            ? tier.isRemote
              ? 'bg-slate-100/90 border-l-4 border-l-slate-600'
              : 'bg-amberRed/10 border-l-4 border-l-amberRed'
            : 'bg-white border-l-4 border-l-transparent';

          return (
            <div key={tier.id} className={`px-4 py-3.5 space-y-1.5 ${rowClass}`}>
              <div
                className={`font-black ${
                  tier.isRemote ? 'text-sm text-slate-600' : 'text-base text-darkWood'
                }`}
              >
                {tier.isRemote ? '另行報價' : `NT$${tier.price}`}
              </div>
              <div className="text-[13px] text-darkWood/75 leading-relaxed">
                {tier.taipei.length > 0 && (
                  <div>
                    <strong className="text-darkWood">臺北市：</strong>
                    {tier.taipei.join('、')}
                  </div>
                )}
                {tier.newTaipei.length > 0 && (
                  <div>
                    <strong className="text-darkWood">新北市：</strong>
                    {tier.newTaipei.join('、')}
                  </div>
                )}
                {tier.otherAreas.length > 0 && (
                  <div>
                    <strong className="text-darkWood">非雙北地區：</strong>
                    {tier.otherAreas.join('、')}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
