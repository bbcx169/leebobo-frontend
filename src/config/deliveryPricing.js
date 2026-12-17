// src/config/deliveryPricing.js

export const ORIGIN_DISPLAY = '新北市三重區';

export const DELIVERY_TIERS = [
  { id: 'tier1', price: 300, isRemote: false, isOther: false, taipei: [], newTaipei: ['三重區', '蘆洲區', '五股區'], otherAreas: [] },
  { id: 'tier2', price: 350, isRemote: false, isOther: false, taipei: ['士林區', '大同區', '萬華區', '中山區', '中正區'], newTaipei: ['泰山區', '新莊區'], otherAreas: [] },
  { id: 'tier3', price: 450, isRemote: false, isOther: false, taipei: ['北投區', '大安區', '松山區', '內湖區', '南港區'], newTaipei: ['中和區', '林口區', '永和區', '板橋區'], otherAreas: [] },
  { id: 'tier4', price: 530, isRemote: false, isOther: false, taipei: ['信義區', '文山區'], newTaipei: ['八里區', '樹林區', '土城區'], otherAreas: [] },
  { id: 'tier5', price: 600, isRemote: false, isOther: false, taipei: [], newTaipei: ['新店區', '汐止區', '深坑區', '淡水區', '鶯歌區'], otherAreas: [] },
  { id: 'remote', price: null, isRemote: true, isOther: false, taipei: [], newTaipei: ['三峽區', '石碇區', '三芝區', '烏來區', '萬里區', '瑞芳區', '石門區', '坪林區', '平溪區', '金山區', '雙溪區', '貢寮區'], otherAreas: [] },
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
    lineText: '司機協助搬運（有電梯・單點，+NT$110 起）'
  },
  {
    id: 'stairs_low',
    title: '司機協助搬運（無電梯 B1–3 樓）',
    fee: 140,
    sub: '+NT$140 起',
    summary: '無電梯 B1–3 樓（+NT$140 起）',
    lineText: '司機協助搬運（無電梯 B1–3 樓，+NT$140 起）'
  },
  {
    id: 'stairs_high',
    title: '司機協助搬運（無電梯 4–6 樓）',
    fee: 210,
    sub: '+NT$210 起',
    summary: '無電梯 4–6 樓（+NT$210 起）',
    lineText: '司機協助搬運（無電梯 4–6 樓，+NT$210 起）'
  }
];

export const OTHER_KEYWORDS = [
  '非雙北', '外縣市', '跨縣市', '基隆', '桃園', '新竹', '宜蘭',
  '中南部', '花東', '苗栗', '台中', '彰化', '南投', '雲林', '嘉義',
  '台南', '高雄', '屏東', '花蓮', '台東', '離島', '澎湖', '金門', '馬祖'
];

export const LARGE_AREA_WARNING_TEXT =
  '此行政區幅員較大，若實際收件點位於山區、靠海或邊界地段，將於確認訂單前另行核對報價。';

export const DELIVERY_NOTICES = [
  '預設為一樓／平面點交，不含等候與上下樓搬運。',
  '司機協助搬運上樓另計：有電梯 +NT$110 起｜無電梯 B1–3 樓 +NT$140 起、4–6 樓 +NT$210 起。',
  '山區、靠海、偏遠聚落或行政區邊界地段，將於確認訂單前另行核對報價。',
  '大雨、國定假日、連假前夕、尖峰急單、大型車型、多點卸貨或跨縣市需求，將另行確認報價。'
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

export function getDistrictDisplayName(city, district, customOtherArea = '') {
  if (city !== '其他' && district !== '其他縣市') {
    const entry = DISTRICT_LOOKUP.get(normalizeTW(city) + normalizeTW(district));
    return entry ? `${entry.city}${entry.name}` : `${city}${district}`;
  }
  const custom = String(customOtherArea || '').trim();
  return custom || '其他（非雙北地區）';
}

/**
 * 依收件縣市、行政區與搬運選項計算單趟預估運費
 * - 任何非雙北或未知縣市／行政區皆安全落入 `other`（另行報價），絕不誤判為免運
 */
export function calculateDeliveryFee({
  city = '',
  district = '',
  customOtherArea = '',
  handlingId = 'none'
} = {}) {
  const handling = getHandlingOption(handlingId);
  const normKey = normalizeTW(city) + normalizeTW(district);

  let entry = DISTRICT_LOOKUP.get(normKey);
  if (!entry) {
    entry = DISTRICT_LOOKUP.get('其他其他縣市');
  }

  const isRemote = entry.tier.isRemote;
  const isOther = entry.tier.isOther;
  const baseShippingFee = isRemote ? null : entry.tier.price;
  const handlingFee = handling.fee;
  const totalShippingFee = isRemote ? null : baseShippingFee + handlingFee;
  const isLargeAreaWarning = LARGE_AREA_NORMALIZED_SET.has(
    normalizeTW(entry.city) + normalizeTW(entry.name)
  );

  const resolvedCustom =
    isOther && !String(customOtherArea || '').trim() && city && city !== '其他'
      ? `${city}${district}`.trim()
      : customOtherArea;

  const displayName = getDistrictDisplayName(entry.city, entry.name, resolvedCustom);

  return {
    tierId: entry.tier.id,
    city: entry.city,
    district: entry.name,
    displayName,
    customOtherArea: String(resolvedCustom || '').trim(),
    handling,
    baseShippingFee,
    handlingFee,
    totalShippingFee,
    shippingStatus: isRemote ? 'quote_required' : 'fixed',
    isRemote,
    isOther,
    isLargeAreaWarning,
    formattedTotal: isRemote
      ? (handlingFee > 0 ? `另行報價（搬運另計 +NT$${handlingFee} 起）` : '另行報價')
      : (handlingFee > 0 ? `NT$${totalShippingFee} 起` : `NT$${totalShippingFee}`)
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
  const isConfirmed = order?.shippingStatus === 'confirmed';

  if (isQuoteRequiredOrder(order)) {
    return {
      amountText: '另行報價',
      subText: handlingFee > 0 ? `搬運另計 +NT$${handlingFee} 起` : '專人確認後報價',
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

  return {
    amountText: handlingFee > 0 ? `NT$ ${fee.toLocaleString()} 起` : `NT$ ${fee.toLocaleString()}`,
    subText: handlingFee > 0 ? `含預估搬運 +NT$${handlingFee} 起（實際依系統為準）` : '',
    isQuoteRequired: false
  };
}
