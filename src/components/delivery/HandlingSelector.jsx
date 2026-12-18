import React from 'react';
import { HANDLING_OPTIONS, HANDLING_SINGLE_POINT_NOTE } from '../../config/deliveryPricing';

export default function HandlingSelector({ selectedHandlingId = 'none', onSelectHandling }) {
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {HANDLING_OPTIONS.map(opt => {
          const isSelected = opt.id === selectedHandlingId;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectHandling(opt.id)}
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
                  {opt.title}
                </span>
                <span
                  className={`block text-xs font-bold mt-0.5 ${
                    isSelected ? 'text-amberRed' : 'text-darkWood/60'
                  }`}
                >
                  {opt.sub}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-darkWood/60 leading-relaxed">{HANDLING_SINGLE_POINT_NOTE}</p>
    </div>
  );
}
