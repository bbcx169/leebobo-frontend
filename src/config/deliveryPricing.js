// src/config/deliveryPricing.js
// 定價版本：v3（2026-12-18 實測定案版｜路線 B＋早班 +NT$80＋比較版 2 滿額折抵）

export const ORIGIN_DISPLAY = '新北市三重區';
export const EARLY_MORNING_FEE = 80;

// 滿額運費折抵門檻（依門檻由高至低排列；僅計糖葫蘆商品小計，不含掃帚租金與押金）
export const PROMO_TIERS = [
  { id: 'promo_8000', threshold: 8000, discount: 420, label: '滿 NT$8,000' },
  { id: 'promo_4500', threshold: 4500, discount: 200, label: '滿 NT$4,500' }
];

// 獨立試算頁之單筆商品金額快選選項
export const CALCULATOR_PROMO_OPTIONS = [
  { id: 'none', goodsSubtotal: 0, title: '未滿 NT$4,500', sub: '基本運費原價計收' },
  { id: 'promo_4500', goodsSubtotal: 4500, title: '滿 NT$4,500', sub: '折基本運費 NT$200' },
  { id: 'promo_8000', goodsSubtotal: 8000, title: '滿 NT$8,000', sub: '最高折基本運費 NT$420' }
];

// 獨立試算頁之到貨時段選項
export const DELIVERY_SLOT_OPTIONS = [
  { id: 'regular', isEarlyMorning: false, title: '一般時段（09:30 後）', sub: '不另加價' },
  { id: 'early', isEarlyMorning: true, title: '指定上午 09:30（含）前到貨', sub: '+NT$80 早班調度費' }
];

export const DELIVERY_TIERS = [
  { id: 'tier1', price: 420, isRemote: false, isOther: false, taipei: ['大同區', '大安區'], newTaipei: ['蘆洲區', '五股區'], otherAreas: [] },
  { id: 'tier2', price: 480, isRemote: false, isOther: false, taipei: ['士林區', '萬華區', '中山區', '中正區'], newTaipei: ['三重區', '板橋區'], otherAreas: [] },
  { id: 'tier3', price: 560, isRemote: false, isOther: false, taipei: ['北投區', '松山區', '信義區'], newTaipei: ['泰山區', '新莊區', '中和區', '林口區', '永和區'], otherAreas: [] },
  { id: 'tier4', price: 620, isRemote: false, isOther: false, taipei: ['內湖區'], newTaipei: ['八里區', '樹林區', '土城區'], otherAreas: [] },
  { id: 'tier5', price: 750, isRemote: false, isOther: false, taipei: ['南港區', '文山區'], newTaipei: ['新店區', '淡水區'], otherAreas: [] },
  {
    id: 'remote',
    price: null,
    isRemote: true,
    isOther: false,
    taipei: [],
    newTaipei: [
      '鶯歌區', '汐止區', '深坑區', '三峽區', '石碇區',
      '三芝區', '烏來區', '萬里區', '瑞芳區', '石門區',
      '坪林區', '平溪區', '金山區', '雙溪區', '貢寮區'
    ],
    otherAreas: []
  },
  { id: 'other', price: null, isRemote: true, isOther: true, taipei: [], newTaipei: [], otherAreas: ['其他縣市'] }
];

export const HANDLING_OPTIONS = [
  {
    id: 'none',
    title: '一樓／平面點交',
    fee: 0,
    sub: '預設免費（不含等候與搬運）',
    summary: '一樓／平面點交（含）',
    lineText: '一樓／平面點交'
  },
  {
    id: 'elevator',
    title: '司機協助搬運（有電梯・單點）',
    fee: 110,
    sub: '+NT$110 起',
    summary: '有電梯單點（+NT$110 起）',
    lineText: '司機協助搬運（有電梯・送件地單點，+NT$110 起）'
  },
  {
    id: 'stairs_low',
    title: '司機協助搬運（無電梯 B1–3 樓）',
    fee: 140,
    sub: '+NT$140 起',
    summary: '無電梯 B1–3 樓（+NT$140 起）',
    lineText: '司機協助搬運（無電梯 B1–3 樓・送件地單點，+NT$140 起）'
  },
  {
    id: 'stairs_high',
    title: '司機協助搬運（無電梯 4–6 樓）',
    fee: 210,
    sub: '+NT$210 起',
    summary: '無電梯 4–6 樓（+NT$210 起）',
    lineText: '司機協助搬運（無電梯 4–6 樓・送件地單點，+NT$210 起）'
  }
];

export const OTHER_KEYWORDS = [
  '非雙北', '外縣市', '跨縣市', '基隆', '桃園', '新竹', '宜蘭',
  '中南部', '花東', '苗栗', '台中', '彰化', '南投', '雲林', '嘉義',
  '台南', '高雄', '屏東', '花蓮', '台東', '離島', '澎湖', '金門', '馬祖'
];

export const LARGE_AREA_WARNING_TEXT =
  '此行政區幅員較大，若實際收件點位於山區、靠海或邊界地段，將於確認訂單前另行核對報價。';

export const HANDLING_SINGLE_POINT_NOTE =
  '※ 搬運協助係指送件地單點搬運（若取件地亦需搬運則分開計算）。';

export const DELIVERY_NOTICES = [
  '預設為一樓／平面點交，不含等候與上下樓搬運。',
  '司機協助搬運係指送件地單點另計（取件地若需搬運則分開計算）：有電梯 +NT$110 起｜無電梯 B1–3 樓 +NT$140 起、4–6 樓 +NT$210 起。',
  '指定上午 09:30（含）前到貨另加 NT$80 調度費（不參與滿額折抵）。',
  '單筆糖葫蘆商品（不含道具租金與押金）滿 NT$4,500 折基本運費 NT$200；滿 NT$8,000 折 NT$420（最高折至基本運費 NT$0；遠距 15 區與其他縣市由專人報價確認後扣除）。',
  '山區、靠海、偏遠聚落或行政區邊界地段，將於確認訂單前另行核對報價。',
  '大雨、國定假日、連假前夕、臨時急單、大型車型、多點卸貨或跨縣市需求，將另行確認報價。'
];

export function normalizeTW(str = '') {
  return String(str || '').trim().replace(/臺/g, '台');
}

const LARGE_AREA_NORMALIZED_SET = new Set([
  '台北市北投區', '台北市士林區', '台北市文山區', '台北市內湖區',
  '新北市林口區', '新北市淡水區', '新北市新店區'
]);

export const ALL_DISTRICTS = [];
const DISTRICT_LOOKUP = new Map();

for (const tier of DELIVERY_TIERS) {
  for (const name of tier.taipei) {
    const entry = { city: '臺北市', name, tier };
    ALL_DISTRICTS.push(entry);
    DISTRICT_LOOKUP.set(normalizeTW('臺北市' + name), entry);
  }
  for (const name of tier.newTaipei) {
    const entry = { city: '新北市', name, tier };
    ALL_DISTRICTS.push(entry);
    DISTRICT_LOOKUP.set(normalizeTW('新北市' + name), entry);
  }
  for (const name of tier.otherAreas) {
    const entry = { city: '其他', name, tier };
    ALL_DISTRICTS.push(entry);
    DISTRICT_LOOKUP.set('其他' + name, entry);
  }
}

export function getHandlingOption(handlingId = 'none') {
  return HANDLING_OPTIONS.find(h => h.id === handlingId) || HANDLING_OPTIONS[0];
}

/**
 * 判斷到貨時間字串（例如 "08:30"、"09:30"、"09:31"、"11:00"）是否落在早班加價範圍（09:30（含）前）
 */
export function isEarlyMorningTime(timeStr = '') {
  const match = String(timeStr || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return false;
  const totalMinutes = Number(match[1]) * 60 + Number(match[2]);
  return totalMinutes >= 0 && totalMinutes <= 9 * 60 + 30;
}

export function getDistrictDisplayName(city, district, customOtherArea = '') {
  if (city !== '其他' && district !== '其他縣市') {
    const entry = DISTRICT_LOOKUP.get(normalizeTW(city) + normalizeTW(district));
    return entry ? `${entry.city}${entry.name}` : `${city}${district}`;
  }
  const custom = String(customOtherArea || '').trim();
  return custom || '其他（非雙北地區）';
}

export function resolvePromoTier(goodsSubtotal = 0) {
  const safeSubtotal = Math.max(0, Number(goodsSubtotal) || 0);
  return (
    PROMO_TIERS.find(t => safeSubtotal >= t.threshold) || {
      id: 'none',
      threshold: 0,
      discount: 0,
      label: '未滿折抵門檻'
    }
  );
}

/**
 * 依收件縣市、行政區、搬運選項、早班到貨與糖葫蘆商品小計計算運費
 * - goodsSubtotal 必須僅傳入「糖葫蘆商品小計」（排除掃帚租金、掃帚押金、運費、早班與搬運費）
 * - 任何非雙北或未知縣市／行政區皆安全落入 `other`（另行報價，並保留折抵資格）
 */
export function calculateDeliveryFee({
  city = '',
  district = '',
  customOtherArea = '',
  handlingId = 'none',
  isEarlyMorning = false,
  goodsSubtotal = 0
} = {}) {
  const handling = getHandlingOption(handlingId);
  const normKey = normalizeTW(city) + normalizeTW(district);

  let entry = DISTRICT_LOOKUP.get(normKey);
  if (!entry) {
    entry = DISTRICT_LOOKUP.get('其他其他縣市');
  }

  const isRemote = entry.tier.isRemote;
  const isOther = entry.tier.isOther;
  const earlyMorningFee = isEarlyMorning ? EARLY_MORNING_FEE : 0;
  const handlingFee = handling.fee;
  const safeSubtotal = Math.max(0, Number(goodsSubtotal) || 0);
  const promo = resolvePromoTier(safeSubtotal);

  const baseShippingFee = isRemote ? null : entry.tier.price;
  const shippingDiscount = isRemote ? null : Math.min(promo.discount, baseShippingFee);
  const eligibleQuoteDiscount = isRemote ? promo.discount : 0;
  const discountedBaseFee = isRemote ? null : baseShippingFee - shippingDiscount;
  const totalShippingFee = isRemote ? null : discountedBaseFee + earlyMorningFee + handlingFee;
  const isLargeAreaWarning = LARGE_AREA_NORMALIZED_SET.has(
    normalizeTW(entry.city) + normalizeTW(entry.name)
  );

  const resolvedCustom =
    isOther && !String(customOtherArea || '').trim() && city && city !== '其他'
      ? `${city}${district}`.trim()
      : customOtherArea;

  const displayName = getDistrictDisplayName(entry.city, entry.name, resolvedCustom);

  const remoteExtras = [];
  if (earlyMorningFee > 0) remoteExtras.push(`早班 +NT$${earlyMorningFee}`);
  if (handlingFee > 0) remoteExtras.push(`搬運 +NT$${handlingFee} 起`);

  const formattedTotal = isRemote
    ? (remoteExtras.length > 0 ? `另行報價（另計：${remoteExtras.join('、')}）` : '另行報價')
    : (handlingFee > 0
        ? `NT$${totalShippingFee} 起`
        : (totalShippingFee === 0 && shippingDiscount > 0 ? 'NT$0（免運）' : `NT$${totalShippingFee}`));

  return {
    tierId: entry.tier.id,
    city: entry.city,
    district: entry.name,
    displayName,
    customOtherArea: String(resolvedCustom || '').trim(),
    handling,
    promoId: promo.id,
    promoLabel: promo.label,
    goodsSubtotal: safeSubtotal,
    isEarlyMorning: Boolean(isEarlyMorning),
    earlyMorningFee,
    baseShippingFee,
    shippingDiscount,
    eligibleQuoteDiscount,
    discountedBaseFee,
    handlingFee,
    totalShippingFee,
    shippingStatus: isRemote ? 'quote_required' : 'fixed',
    isRemote,
    isOther,
    isLargeAreaWarning,
    remoteExtras,
    formattedTotal
  };
}

/**
 * 搜尋過濾（供行政區快選與搜尋欄使用）
 */
export function filterDistricts({ cityFilter = 'all', searchQuery = '' } = {}) {
  const normQ = normalizeTW(searchQuery);
  return ALL_DISTRICTS.filter(d => {
    const matchCity = cityFilter === 'all' || d.city === cityFilter;
    const matchBasic =
      !normQ ||
      normalizeTW(d.name).includes(normQ) ||
      normalizeTW(d.city).includes(normQ);
    const matchOtherKeyword =
      d.city === '其他' &&
      d.name === '其他縣市' &&
      OTHER_KEYWORDS.some(k => k.includes(normQ) || normQ.includes(k));
    return matchCity && (matchBasic || matchOtherKeyword);
  });
}

export function isPickupOrder(order = {}) {
  return (
    order?.deliveryMethod === 'pickup' ||
    order?.deliveryCity === '自取' ||
    order?.deliveryCity === 'pickup'
  );
}

export function isQuoteRequiredOrder(order = {}) {
  if (isPickupOrder(order)) return false;
  if (order?.shippingStatus === 'confirmed') return false;
  return (
    order?.shippingStatus === 'quote_required' ||
    order?.totalShippingFee === null ||
    order?.shippingFee === null
  );
}

export function isLargeAreaWarningOrder(order = {}) {
  if (isPickupOrder(order)) return false;
  if (typeof order?.isLargeAreaWarning === 'boolean') {
    return order.isLargeAreaWarning;
  }
  if (order?.shippingCity && order?.shippingDistrict) {
    return LARGE_AREA_NORMALIZED_SET.has(
      normalizeTW(order.shippingCity) + normalizeTW(order.shippingDistrict)
    );
  }
  return false;
}

export function getResolvedShippingFeeNumber(order = {}) {
  if (isPickupOrder(order)) return 0;
  if (isQuoteRequiredOrder(order)) return null;

  const rawFee =
    order?.confirmedShippingFee !== undefined && order?.confirmedShippingFee !== null
      ? order.confirmedShippingFee
      : order?.shippingFee !== undefined && order?.shippingFee !== null
        ? order.shippingFee
        : order?.totalShippingFee;

  if (rawFee === null || rawFee === undefined || rawFee === '') return null;
  const num = Number(rawFee);
  return Number.isFinite(num) ? num : null;
}

export function formatOrderShippingText(order = {}) {
  if (isPickupOrder(order)) {
    return {
      amountText: 'NT$ 0',
      subText: '門市自取',
      isQuoteRequired: false
    };
  }

  const handlingFee = Number(order?.handlingFee) || 0;
  const earlyMorningFee = Number(order?.earlyMorningFee) || 0;
  const shippingDiscount = Number(order?.shippingDiscount) || 0;
  const eligibleQuoteDiscount = Number(order?.eligibleQuoteDiscount) || 0;
  const isConfirmed = order?.shippingStatus === 'confirmed';

  if (isQuoteRequiredOrder(order)) {
    const parts = [];
    if (eligibleQuoteDiscount > 0) {
      parts.push(`核定基本運費後折 NT$${eligibleQuoteDiscount}`);
    }
    if (earlyMorningFee > 0) {
      parts.push(`早班 +NT$${earlyMorningFee}`);
    }
    if (handlingFee > 0) {
      parts.push(`搬運 +NT$${handlingFee} 起`);
    }
    return {
      amountText: '另行報價',
      subText: parts.length > 0 ? parts.join('｜') : '由專人確認後報價',
      isQuoteRequired: true
    };
  }

  const fee = getResolvedShippingFeeNumber(order) ?? 0;
  if (isConfirmed) {
    return {
      amountText: `NT$ ${fee.toLocaleString()}`,
      subText: '專人已確認運費',
      isQuoteRequired: false
    };
  }

  const subParts = [];
  if (shippingDiscount > 0) {
    subParts.push(`已折 NT$${shippingDiscount}`);
  }
  if (earlyMorningFee > 0) {
    subParts.push(`含早班 +NT$${earlyMorningFee}`);
  }
  if (handlingFee > 0) {
    subParts.push(`含預估搬運 +NT$${handlingFee} 起`);
  }

  const amountText =
    handlingFee > 0
      ? `NT$ ${fee.toLocaleString()} 起`
      : (fee === 0 && shippingDiscount > 0 ? 'NT$ 0（免運）' : `NT$ ${fee.toLocaleString()}`);

  return {
    amountText,
    subText: subParts.join('｜'),
    isQuoteRequired: false
  };
}
