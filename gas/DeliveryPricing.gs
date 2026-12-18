/**
 * ==========================================
 * 李伯伯糖葫蘆 - 雙北專車配送運費覆驗模組 (DeliveryPricing.gs)
 * ==========================================
 * 定價版本：v3（2026-12-18 實測定案版｜路線 B＋早班 +NT$80＋比較版 2 滿額折抵）
 * 與前端 src/config/deliveryPricing.js 保持單一規則一致。
 * 建立訂單時強制以後端重算商品金額、滿額折抵、早班費與運費為準，防止前端竄改。
 */

const DELIVERY_ORIGIN_DISPLAY = '新北市三重區';
const DELIVERY_EARLY_MORNING_FEE = 80;

const DELIVERY_PROMO_TIERS = [
  { id: 'promo_8000', threshold: 8000, discount: 420, label: '滿 NT$8,000' },
  { id: 'promo_4500', threshold: 4500, discount: 200, label: '滿 NT$4,500' }
];

const DELIVERY_TIERS_CONFIG = [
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

const DELIVERY_HANDLING_OPTIONS = [
  { id: 'none', title: '一樓／平面點交', fee: 0, summary: '一樓／平面點交（含）', lineText: '一樓／平面點交' },
  { id: 'elevator', title: '司機協助搬運（有電梯・單點）', fee: 110, summary: '有電梯單點（+NT$110 起）', lineText: '司機協助搬運（有電梯・送件地單點，+NT$110 起）' },
  { id: 'stairs_low', title: '司機協助搬運（無電梯 B1–3 樓）', fee: 140, summary: '無電梯 B1–3 樓（+NT$140 起）', lineText: '司機協助搬運（無電梯 B1–3 樓・送件地單點，+NT$140 起）' },
  { id: 'stairs_high', title: '司機協助搬運（無電梯 4–6 樓）', fee: 210, summary: '無電梯 4–6 樓（+NT$210 起）', lineText: '司機協助搬運（無電梯 4–6 樓・送件地單點，+NT$210 起）' }
];

const DELIVERY_LARGE_AREA_SET = {
  '台北市北投區': true,
  '台北市士林區': true,
  '台北市文山區': true,
  '台北市內湖區': true,
  '新北市林口區': true,
  '新北市淡水區': true,
  '新北市新店區': true
};

function normalizeDeliveryTW(str) {
  return String(str || '').trim().replace(/臺/g, '台');
}

function isServerEarlyMorningTime(timeStr) {
  const match = String(timeStr || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return false;
  const totalMinutes = Number(match[1]) * 60 + Number(match[2]);
  return totalMinutes >= 0 && totalMinutes <= 9 * 60 + 30;
}

function resolveServerPromoTier(goodsSubtotal) {
  const safeSubtotal = Math.max(0, Number(goodsSubtotal) || 0);
  for (var i = 0; i < DELIVERY_PROMO_TIERS.length; i++) {
    if (safeSubtotal >= DELIVERY_PROMO_TIERS[i].threshold) {
      return DELIVERY_PROMO_TIERS[i];
    }
  }
  return { id: 'none', threshold: 0, discount: 0, label: '未滿折抵門檻' };
}

function getDeliveryDistrictMap() {
  const map = {};
  DELIVERY_TIERS_CONFIG.forEach(function(tier) {
    tier.taipei.forEach(function(name) {
      map[normalizeDeliveryTW('臺北市' + name)] = { city: '臺北市', name: name, tier: tier };
    });
    tier.newTaipei.forEach(function(name) {
      map[normalizeDeliveryTW('新北市' + name)] = { city: '新北市', name: name, tier: tier };
    });
    tier.otherAreas.forEach(function(name) {
      map['其他' + name] = { city: '其他', name: name, tier: tier };
    });
  });
  return map;
}

function getDeliveryHandlingOption(handlingId) {
  for (var i = 0; i < DELIVERY_HANDLING_OPTIONS.length; i++) {
    if (DELIVERY_HANDLING_OPTIONS[i].id === handlingId) {
      return DELIVERY_HANDLING_OPTIONS[i];
    }
  }
  return DELIVERY_HANDLING_OPTIONS[0];
}

function calculateServerDeliveryFee(params) {
  const input = params || {};
  const city = String(input.city || '').trim();
  const district = String(input.district || '').trim();
  const customOtherArea = String(input.customOtherArea || '').trim();
  const handling = getDeliveryHandlingOption(input.handlingId || 'none');
  const isEarlyMorning = Boolean(input.isEarlyMorning);
  const safeSubtotal = Math.max(0, Number(input.goodsSubtotal) || 0);

  const districtMap = getDeliveryDistrictMap();
  const normKey = normalizeDeliveryTW(city) + normalizeDeliveryTW(district);
  const entry = districtMap[normKey] || districtMap['其他其他縣市'];

  const isRemote = entry.tier.isRemote === true;
  const isOther = entry.tier.isOther === true;
  const earlyMorningFee = isEarlyMorning ? DELIVERY_EARLY_MORNING_FEE : 0;
  const handlingFee = handling.fee;
  const promo = resolveServerPromoTier(safeSubtotal);

  const baseShippingFee = isRemote ? null : entry.tier.price;
  const shippingDiscount = isRemote ? null : Math.min(promo.discount, baseShippingFee);
  const eligibleQuoteDiscount = isRemote ? promo.discount : 0;
  const discountedBaseFee = isRemote ? null : baseShippingFee - shippingDiscount;
  const totalShippingFee = isRemote ? null : discountedBaseFee + earlyMorningFee + handlingFee;
  const isLargeAreaWarning = Boolean(
    DELIVERY_LARGE_AREA_SET[normalizeDeliveryTW(entry.city) + normalizeDeliveryTW(entry.name)]
  );

  const resolvedCustom =
    isOther && !customOtherArea && city && city !== '其他'
      ? (city + district).trim()
      : customOtherArea;

  const displayName =
    entry.city !== '其他' && entry.name !== '其他縣市'
      ? entry.city + entry.name
      : (resolvedCustom || '其他（非雙北地區）');

  return {
    tierId: entry.tier.id,
    shippingCity: entry.city,
    shippingDistrict: entry.name,
    customOtherArea: resolvedCustom,
    shippingDisplayName: displayName,
    handlingOptionId: handling.id,
    handlingTitle: handling.title,
    handlingSummary: handling.summary,
    goodsSubtotal: safeSubtotal,
    promoId: promo.id,
    promoLabel: promo.label,
    isEarlyMorning: isEarlyMorning,
    earlyMorningFee: earlyMorningFee,
    baseShippingFee: baseShippingFee,
    shippingDiscount: shippingDiscount,
    eligibleQuoteDiscount: eligibleQuoteDiscount,
    discountedBaseFee: discountedBaseFee,
    handlingFee: handlingFee,
    totalShippingFee: totalShippingFee,
    shippingStatus: isRemote ? 'quote_required' : 'fixed',
    isLargeAreaWarning: isLargeAreaWarning
  };
}

function recalculateOrderAmountsFromCart(cart) {
  let candyTotal = 0;
  let broomQty = 0;
  const safeCart = cart || {};

  Object.keys(safeCart).forEach(function(id) {
    const qty = Number(safeCart[id]) || 0;
    if (qty <= 0) return;
    if (String(id) === '5') {
      broomQty += qty;
    } else if (typeof PRODUCTS !== 'undefined' && PRODUCTS[id]) {
      candyTotal += PRODUCTS[id].price * qty;
    }
  });

  const broomRent = broomQty * 200;
  const broomDeposit = broomQty * 1800;

  return {
    candyTotal: candyTotal,
    broomRent: broomRent,
    broomDeposit: broomDeposit
  };
}

/**
 * 建單時強制以後端重算商品金額、滿額折抵、早班費與運費，絕不信任前端傳入金額。
 */
function applyVerifiedPricingForCreateOrder(data) {
  const verified = Object.assign({}, data);
  const cartAmounts = recalculateOrderAmountsFromCart(verified.cart);

  verified.candyTotal = cartAmounts.candyTotal;
  verified.broomRent = cartAmounts.broomRent;
  verified.broomDeposit = cartAmounts.broomDeposit;
  verified.goodsSubtotal = cartAmounts.candyTotal;

  const isPickup =
    verified.deliveryMethod === 'pickup' ||
    verified.deliveryCity === '自取' ||
    verified.deliveryCity === 'pickup';

  if (isPickup) {
    verified.deliveryMethod = 'pickup';
    verified.deliveryCity = '自取';
    verified.shippingCity = '';
    verified.shippingDistrict = '';
    verified.customOtherArea = '';
    verified.shippingDisplayName = '門市自取';
    verified.handlingOptionId = 'none';
    verified.handlingTitle = DELIVERY_HANDLING_OPTIONS[0].title;
    verified.handlingSummary = DELIVERY_HANDLING_OPTIONS[0].summary;
    verified.promoId = 'none';
    verified.promoLabel = '未滿折抵門檻';
    verified.isEarlyMorning = false;
    verified.earlyMorningFee = 0;
    verified.baseShippingFee = 0;
    verified.shippingDiscount = 0;
    verified.eligibleQuoteDiscount = 0;
    verified.discountedBaseFee = 0;
    verified.handlingFee = 0;
    verified.totalShippingFee = 0;
    verified.shippingFee = 0;
    verified.shippingStatus = 'pickup';
    verified.isLargeAreaWarning = false;
    verified.totalAmount = verified.candyTotal + verified.broomRent + verified.broomDeposit;
    return verified;
  }

  // 早班判斷：以 eventTime（收貨時間）為權威依據；若 eventTime 無法解析才退回前端布林值
  const parsedEarlyFromTime = isServerEarlyMorningTime(verified.eventTime);
  const hasExplicitTime = /^(\d{1,2}):(\d{2})$/.test(String(verified.eventTime || '').trim());
  const isEarlyMorning = hasExplicitTime ? parsedEarlyFromTime : Boolean(verified.isEarlyMorning);

  const quote = calculateServerDeliveryFee({
    city: verified.shippingCity || verified.deliveryCity || '',
    district: verified.shippingDistrict || '',
    customOtherArea: verified.customOtherArea || '',
    handlingId: verified.handlingOptionId || 'none',
    isEarlyMorning: isEarlyMorning,
    goodsSubtotal: verified.candyTotal
  });

  verified.deliveryMethod = 'dedicated_van';
  verified.deliveryCity = quote.shippingCity;
  verified.shippingCity = quote.shippingCity;
  verified.shippingDistrict = quote.shippingDistrict;
  verified.customOtherArea = quote.customOtherArea;
  verified.shippingDisplayName = quote.shippingDisplayName;
  verified.handlingOptionId = quote.handlingOptionId;
  verified.handlingTitle = quote.handlingTitle;
  verified.handlingSummary = quote.handlingSummary;
  verified.promoId = quote.promoId;
  verified.promoLabel = quote.promoLabel;
  verified.isEarlyMorning = quote.isEarlyMorning;
  verified.earlyMorningFee = quote.earlyMorningFee;
  verified.baseShippingFee = quote.baseShippingFee;
  verified.shippingDiscount = quote.shippingDiscount;
  verified.eligibleQuoteDiscount = quote.eligibleQuoteDiscount;
  verified.discountedBaseFee = quote.discountedBaseFee;
  verified.handlingFee = quote.handlingFee;
  verified.totalShippingFee = quote.totalShippingFee;
  verified.shippingFee = quote.totalShippingFee;
  verified.shippingStatus = quote.shippingStatus;
  verified.isLargeAreaWarning = quote.isLargeAreaWarning;

  const subtotalBeforeShipping = verified.candyTotal + verified.broomRent + verified.broomDeposit;
  verified.totalAmount =
    quote.shippingStatus === 'quote_required'
      ? subtotalBeforeShipping
      : subtotalBeforeShipping + quote.totalShippingFee;

  return verified;
}

function isOrderQuoteRequiredServer(data) {
  if (!data) return false;
  const isPickup =
    data.deliveryMethod === 'pickup' ||
    data.deliveryCity === '自取' ||
    data.deliveryCity === 'pickup';
  if (isPickup) return false;
  if (data.shippingStatus === 'confirmed') return false;
  return (
    data.shippingStatus === 'quote_required' ||
    data.shippingFee === null ||
    data.totalShippingFee === null
  );
}
