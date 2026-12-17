import React, { useState, useMemo } from 'react';
import { filterDistricts } from '../../config/deliveryPricing';

const CITY_FILTERS = [
  { id: '臺北市', label: '臺北市 (12)' },
  { id: '新北市', label: '新北市 (29)' },
  { id: '其他', label: '其他' },
  { id: 'all', label: '全部 (41)' }
];

export default function DistrictSelector({
  selectedCity,
  selectedDistrict,
  customOtherArea = '',
  onSelectDistrict,
  onCustomOtherAreaChange,
  compact = false
}) {
  // 預設顯示目前選中區所屬縣市分頁（未選時預設新北市），縮短初始版面高度
  const [cityFilter, setCityFilter] = useState(() => {
    if (selectedCity === '臺北市' || selectedCity === '新北市' || selectedCity === '其他') {
      return selectedCity;
    }
    return '新北市';
  });
  const [searchQuery, setSearchQuery] = useState('');

  const trimmedQuery = searchQuery.trim();

  // 有輸入搜尋文字時跨全部縣市與外縣市關鍵字搜尋，不需手動切換分頁
  const effectiveCityFilter = trimmedQuery ? 'all' : cityFilter;

  const filtered = useMemo(
    () => filterDistricts({ cityFilter: effectiveCityFilter, searchQuery: trimmedQuery }),
    [effectiveCityFilter, trimmedQuery]
  );

  const doubleTaipeiCount = filtered.filter(d => d.city !== '其他').length;
  const otherCount = filtered.filter(d => d.city === '其他').length;

  let countHint = '雙北 41 區＋其他地區';
  if (effectiveCityFilter === '其他') {
    countHint = '非雙北地區｜專人報價';
  } else if (!trimmedQuery && effectiveCityFilter === 'all') {
    countHint = '雙北 41 區＋其他地區';
  } else if (otherCount > 0 && doubleTaipeiCount === 0) {
    countHint = '非雙北地區｜專人報價';
  } else if (otherCount > 0) {
    countHint = `顯示 ${doubleTaipeiCount} 區＋其他`;
  } else {
    countHint = `顯示 ${doubleTaipeiCount} 區`;
  }

  const handleCityFilterClick = (nextCity) => {
    setCityFilter(nextCity);
    if (trimmedQuery) {
      setSearchQuery('');
    }
    if (nextCity === '其他' && selectedCity !== '其他') {
      onSelectDistrict('其他', '其他縣市');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCityFilter('all');
  };

  const citiesToRender = ['臺北市', '新北市', '其他'].filter(c =>
    filtered.some(d => d.city === c)
  );

  const gridColsClass = compact
    ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
    : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5';

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-darkWood/60">
          {trimmedQuery ? `跨區搜尋結果（${countHint}）` : countHint}
        </span>
      </div>

      {/* 縣市篩選與搜尋列 */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
        <div
          className="inline-flex flex-wrap bg-creamBg p-1 rounded-xl gap-1 border border-warmWood/25 shrink-0"
          role="tablist"
          aria-label="篩選縣市"
        >
          {CITY_FILTERS.map(tab => {
            const active = !trimmedQuery && cityFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCityFilterClick(tab.id)}
                className={`flex-1 sm:flex-initial px-3 py-2 rounded-lg text-xs sm:text-[13px] font-bold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-amberRed text-white shadow-sm'
                    : 'text-darkWood/65 hover:text-amberRed'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 min-w-[180px]">
          <svg
            className="w-4 h-4 text-darkWood/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.2" y2="16.2" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜尋行政區或外縣市，例如：大安、板橋、桃園…"
            aria-label="搜尋行政區或外縣市"
            className="w-full h-10 pl-9 pr-9 rounded-xl border border-warmWood/30 bg-creamBg/60 focus:bg-white focus:border-amberRed focus:ring-2 focus:ring-amberRed/15 outline-none text-sm text-darkWood transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="清除搜尋文字"
              className="w-6 h-6 rounded-full bg-warmWood/30 hover:bg-warmWood/50 text-darkWood text-xs font-bold flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* 行政區分組按鈕 */}
      {filtered.length === 0 ? (
        <div className="p-6 text-center rounded-xl bg-creamBg/70 border border-dashed border-warmWood/40 space-y-3">
          <p className="text-sm text-darkWood/70">
            找不到符合「{searchQuery}」的行政區，請嘗試其他關鍵字，或點選「其他」查看非雙北地區。
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 rounded-lg border border-warmWood/40 bg-white text-xs font-bold text-darkWood hover:bg-creamBg transition-colors"
          >
            清除搜尋條件
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {citiesToRender.map(city => {
            const items = filtered.filter(d => d.city === city);
            const isOtherGroup = city === '其他';
            const labelText = isOtherGroup ? '其他（非雙北地區）' : `${city}（${items.length} 區）`;
            const showCustomInput =
              isOtherGroup && (effectiveCityFilter === '其他' || selectedCity === '其他');

            return (
              <div key={city} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-darkWood/70">
                  <span
                    className={`w-1 h-3.5 rounded-full ${
                      isOtherGroup ? 'bg-slate-500' : 'bg-amberRed'
                    }`}
                  />
                  <span>{labelText}</span>
                </div>

                <div className={`grid ${gridColsClass} gap-2`}>
                  {items.map(d => {
                    const isSelected =
                      d.city === selectedCity && d.name === selectedDistrict;
                    const isRemote = d.tier.isRemote;
                    const priceLabel = isRemote ? '另報價' : `NT$${d.tier.price}`;

                    let btnStyle =
                      'bg-white border-warmWood/30 hover:border-amberRed/50 hover:bg-amberRed/5 text-darkWood';
                    let priceStyle = 'text-amberRed';

                    if (isRemote && !isSelected) {
                      btnStyle =
                        'bg-slate-50 border-slate-200 hover:border-slate-400 hover:bg-slate-100 text-darkWood';
                      priceStyle = 'text-slate-600';
                    }

                    if (isSelected && !isRemote) {
                      btnStyle =
                        'bg-amberRed/10 border-amberRed ring-2 ring-amberRed/20 text-darkWood shadow-sm';
                      priceStyle = 'text-amberRed';
                    }

                    if (isSelected && isRemote) {
                      btnStyle =
                        'bg-slate-200/75 border-slate-500 ring-2 ring-slate-400/25 text-slate-800 shadow-sm';
                      priceStyle = 'text-slate-700';
                    }

                    return (
                      <button
                        key={`${d.city}-${d.name}`}
                        type="button"
                        onClick={() => onSelectDistrict(d.city, d.name)}
                        aria-pressed={isSelected}
                        className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1.5 rounded-xl border transition-all text-center ${btnStyle}`}
                      >
                        <span className="text-[13.5px] font-bold leading-tight">{d.name}</span>
                        <span className={`text-xs font-bold ${priceStyle}`}>{priceLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {showCustomInput && (
                  <div className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <label
                      htmlFor="custom-other-area-input"
                      className="block text-xs font-bold text-slate-700"
                    >
                      填寫您的縣市／鄉鎮市區（選填）
                    </label>
                    <input
                      id="custom-other-area-input"
                      type="text"
                      value={customOtherArea}
                      onChange={(e) => onCustomOtherAreaChange(e.target.value)}
                      placeholder="例如：桃園市中壢區、台中市西屯區…"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-darkWood focus:outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-500/20"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
