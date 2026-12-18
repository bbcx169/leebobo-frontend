import React from 'react';
import { LARGE_AREA_WARNING_TEXT } from '../../config/deliveryPricing';

export default function DeliveryAlerts({ quote }) {
  if (!quote) return null;

  return (
    <div className="space-y-2.5">
      {quote.isRemote && quote.eligibleQuoteDiscount > 0 && (
        <div
          role="note"
          className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs leading-relaxed font-medium"
        >
          <svg
            className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 6L9 17l-5-5" />
          </svg>
          <span>
            符合滿額運費折抵（{quote.promoLabel}）：保留折抵資格，將於專人報價確認基本運費後扣除{' '}
            <strong>NT${quote.eligibleQuoteDiscount}</strong>（下限 NT$0；早班與搬運費不參與折抵）。
          </span>
        </div>
      )}

      {quote.isLargeAreaWarning && (
        <div
          role="note"
          className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs leading-relaxed font-medium"
        >
          <svg
            className="w-4 h-4 shrink-0 mt-0.5 text-amber-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <span>{LARGE_AREA_WARNING_TEXT}</span>
        </div>
      )}

      {quote.isRemote && (
        <div
          role="note"
          className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-100 border border-slate-300 text-slate-800 text-xs leading-relaxed font-medium"
        >
          <svg
            className="w-4 h-4 shrink-0 mt-0.5 text-slate-600"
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
          <span>
            {quote.isOther
              ? '跨縣市配送提醒：非雙北地區將依實際路線與車況另行報價（保留滿額運費折抵資格），建議填寫縣市／鄉鎮或完整地址以利專人與您聯繫回覆。'
              : '遠距專案提醒：將於確認完整地址與即時車況後，由專人與您聯繫提供正式運費報價（保留滿額運費折抵資格）。'}
          </span>
        </div>
      )}
    </div>
  );
}
