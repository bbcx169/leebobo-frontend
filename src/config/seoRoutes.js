export const SITE_ORIGIN = 'https://www.leebobo.com';

export const DEFAULT_SEO_META = {
  title: '李伯伯糖葫蘆｜活動團購、園遊會與企業訂購',
  description: '李伯伯糖葫蘆提供活動團購、園遊會、婚禮與企業訂購服務，支援大量預訂、雙北專車配送運費試算與訂單查詢，適合各類活動點心需求。',
  canonicalPath: '/',
  robots: 'index, follow'
};

export const ROUTE_SEO_META = {
  '/': DEFAULT_SEO_META,
  '/process': {
    title: '訂購流程與配送運費說明｜李伯伯糖葫蘆',
    description: '查詢李伯伯糖葫蘆訂購五步驟、最低起訂量、稻草掃帚租賃、雙北專車配送與門市自取規則及常見問題 FAQ。',
    canonicalPath: '/process',
    robots: 'index, follow'
  },
  '/delivery-calculator': {
    title: '雙北專車配送運費試算器｜李伯伯糖葫蘆',
    description: '線上即時試算雙北 41 個行政區專車配送單趟運費、滿額運費折抵（滿 NT$4,500 折 NT$200／滿 NT$8,000 折 NT$420）、09:30 前早班調度、送件地搬運加購與外縣市報價（出貨起點：新北市三重區）。',
    canonicalPath: '/delivery-calculator',
    robots: 'index, follow'
  },
  '/list': {
    title: '商品訂購｜李伯伯糖葫蘆',
    description: '挑選李伯伯手工熬製糖葫蘆、婚禮喜糖小物與傳統稻草掃帚租借，支援活動團購、園遊會與企業大量預訂。',
    canonicalPath: '/list',
    robots: 'index, follow'
  },
  '/inquiry': {
    title: '訂單查詢｜李伯伯糖葫蘆',
    description: '線上查詢您的李伯伯糖葫蘆預訂紀錄、檢視活動配送明細並下載或補寄訂單 PDF。',
    canonicalPath: '/inquiry',
    robots: 'index, follow'
  },
  '/contact': {
    title: '聯絡我們｜李伯伯糖葫蘆',
    description: '聯繫李伯伯糖葫蘆（寧夏夜市第61號攤位），洽詢活動團購、婚禮小物、企業訂購與專車配送服務。',
    canonicalPath: '/contact',
    robots: 'index, follow'
  },
  '/order': {
    title: '填寫訂購資料｜李伯伯糖葫蘆',
    description: '填寫活動日期、雙北專車配送或門市自取資訊並送出預訂。',
    canonicalPath: '/order',
    robots: 'noindex, nofollow'
  },
  '/success': {
    title: '訂單成立｜李伯伯糖葫蘆',
    description: '感謝您的預訂，檢視訂單明細並下載 PDF。',
    canonicalPath: '/success',
    robots: 'noindex, nofollow'
  }
};

// 需要於 GitHub Pages 回傳 HTTP 200 OK 的公開靜態路由入口（對應 dist/<route>.html）
export const PUBLIC_STATIC_ROUTES = [
  '/process',
  '/delivery-calculator',
  '/list',
  '/inquiry',
  '/contact'
];
