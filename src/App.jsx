import React, { Suspense, lazy, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';

// 引入全站共用元件
import Footer from './components/Footer';
import OrderSuccess from './pages/OrderSuccess';

const LAST_ORDER_STORAGE_KEY = 'leebobo_last_submitted_order';
const CHUNK_RELOAD_KEY = 'leebobo_chunk_reloaded';
const SHIPPING_ANNOUNCEMENT_DISMISSED_KEY = 'leebobo_shipping_notice_1151217_dismissed';

const SITE_ORIGIN = 'https://www.leebobo.com';
const DEFAULT_SEO_META = {
  title: '李伯伯糖葫蘆｜活動團購、園遊會與企業訂購',
  description: '李伯伯糖葫蘆提供活動團購、園遊會、婚禮與企業訂購服務，支援大量預訂、雙北專車配送運費試算與訂單查詢，適合各類活動點心需求。',
  canonicalPath: '/',
  robots: 'index, follow'
};

const ROUTE_SEO_META = {
  '/': DEFAULT_SEO_META,
  '/process': {
    title: '訂購流程與配送運費說明｜李伯伯糖葫蘆',
    description: '查詢李伯伯糖葫蘆訂購五步驟、最低起訂量、稻草掃帚租賃、雙北專車配送與門市自取規則及常見問題 FAQ。',
    canonicalPath: '/process',
    robots: 'index, follow'
  },
  '/delivery-calculator': {
    title: '雙北專車配送運費試算器｜李伯伯糖葫蘆',
    description: '線上即時試算雙北 41 個行政區專車配送單趟運費、司機協助搬運上樓加購與非雙北外縣市報價（出貨起點：新北市三重區）。',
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

function upsertMetaTag(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

const lazyWithRetry = (importer) =>
  lazy(async () => {
    try {
      const mod = await importer();
      sessionStorage.removeItem(CHUNK_RELOAD_KEY);
      return mod;
    } catch (error) {
      const hasReloaded = sessionStorage.getItem(CHUNK_RELOAD_KEY) === '1';
      if (!hasReloaded) {
        sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
        window.location.reload();
        return new Promise(() => {});
      }
      throw error;
    }
  });

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('AppErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-creamBg text-darkWood p-6 text-center">
          <h2 className="text-2xl font-bold font-serif text-amberRed mb-3">畫面載入發生暫時性異常</h2>
          <p className="text-sm text-darkWood/70 mb-6">可能是系統剛剛更新，請重新整理頁面即可恢復正常。</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-3 rounded-xl bg-amberRed text-white font-bold shadow-md hover:bg-darkWood transition-colors"
          >
            重新整理頁面
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// 引入所有獨立頁面組件
const BrandStory = lazyWithRetry(() => import('./pages/BrandStory'));
const OrderProcess = lazyWithRetry(() => import('./pages/OrderProcess'));
const ContactUs = lazyWithRetry(() => import('./pages/ContactUs'));
const ProductList = lazyWithRetry(() => import('./pages/ProductList'));
const Checkout = lazyWithRetry(() => import('./pages/Checkout'));
const OrderInquiry = lazyWithRetry(() => import('./pages/OrderInquiry'));
const DeliveryCalculator = lazyWithRetry(() => import('./pages/DeliveryCalculator'));

// 引入後台管理的骨架頁面
const AdminDashboard = lazyWithRetry(() => import('./pages/AdminDashboard'));

const PageLoader = () => (
  <div className="min-h-[50vh] flex items-center justify-center text-amberRed font-bold text-xl">
    載入中...
  </div>
);

// --------------------------------------------------------
// 💡 AppContent 是主要應用程式邏輯，被 BrowserRouter 包覆
// --------------------------------------------------------
function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  // --- 全域狀態管理 ---
  const [cart, setCart] = useState({}); 
  const [alertMsg, setAlertMsg] = useState(null); 
  const [submittedOrder, setSubmittedOrder] = useState(() => {
    try {
      const saved = sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isNavScrolled, setIsNavScrolled] = useState(false); 
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); 
  const [isShippingNoticeVisible, setIsShippingNoticeVisible] = useState(() => {
    try {
      return sessionStorage.getItem(SHIPPING_ANNOUNCEMENT_DISMISSED_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleDismissShippingNotice = () => {
    setIsShippingNoticeVisible(false);
    try {
      sessionStorage.setItem(SHIPPING_ANNOUNCEMENT_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

  // 1. 導覽列滾動效果
  useEffect(() => {
    const handleScroll = () => setIsNavScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 2. 當網址改變時，自動捲動到最上方並同步更新該頁 SEO Meta / Canonical
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';
    const meta = normalizedPath.startsWith('/admin')
      ? {
          title: '管理後台｜李伯伯糖葫蘆',
          description: '李伯伯糖葫蘆訂單與系統管理後台。',
          canonicalPath: '/admin',
          robots: 'noindex, nofollow'
        }
      : (ROUTE_SEO_META[normalizedPath] || DEFAULT_SEO_META);

    const canonicalUrl = `${SITE_ORIGIN}${meta.canonicalPath}`;
    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('name', 'robots', meta.robots);
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
    upsertCanonicalLink(canonicalUrl);
  }, [location.pathname]);

  // --- 購物車邏輯 ---
  const updateCart = (productId, delta) => {
    setCart(prev => {
      const currentQty = prev[productId] || 0;
      const newQty = currentQty + delta;
      if (newQty <= 0) { 
        const newCart = { ...prev }; 
        delete newCart[productId]; 
        return newCart; 
      }
      return { ...prev, [productId]: newQty };
    });
  };

  const handleQuantityChange = (productId, value) => {
    const num = parseInt(value, 10);
    if (isNaN(num) || num <= 0) {
      setCart(prev => { 
        const newCart = { ...prev }; 
        delete newCart[productId]; 
        return newCart; 
      });
    } else { 
      setCart(prev => ({ ...prev, [productId]: num })); 
    }
  };

  const getCartTotalItems = () => {
    return Object.entries(cart).reduce((sum, [id, qty]) => {
      // 排除掃帚組件的計算，只算糖葫蘆總數
      return parseInt(id) !== 5 ? sum + qty : sum;
    }, 0);
  };

  const cartCount = getCartTotalItems();
  const displayCount = cartCount > 99 ? '99+' : cartCount;

  // 💡 顧問新增：導覽列購物車圖示的防呆檢查
  const handleCartClick = () => {
    if (cartCount === 0) {
      setAlertMsg("您的購物車目前是空的，請先挑選喜歡的糖葫蘆喔！🍡");
      return;
    }
    handleNavigate('/order');
  };

  // --- 訂單與路由跳轉邏輯 ---
  const handleOrderSuccess = (orderData) => {
    setSubmittedOrder(orderData);
    try {
      sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(orderData));
    } catch {
      // sessionStorage 不可用時忽略
    }
    setCart({});
    navigate('/success');
  };

  const handleNavigate = (path) => {
    const normalizedPath = String(path || '/').startsWith('/') ? path : `/${path}`;
    if (normalizedPath === '/list') {
      setSubmittedOrder(null);
      try {
        sessionStorage.removeItem(LAST_ORDER_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    navigate(normalizedPath);
    setIsMobileMenuOpen(false);
  };

  const isAdminRoute = location.pathname.startsWith('/admin');
  const alertTitle = alertMsg?.title || '系統提示';
  const alertContent = alertMsg?.messages || alertMsg;
  const alertTone = alertMsg?.tone || 'default';

  // ==========================================
  // 後台專屬畫面渲染
  // ==========================================
  if (isAdminRoute) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
        <Route path="/admin/*" element={<AdminDashboard />} />
        </Routes>
      </Suspense>
    );
  }

  // ==========================================
  // 一般前台畫面渲染
  // ==========================================
  return (
    <div className="min-h-screen relative overflow-x-clip font-sans text-darkWood bg-creamBg">
      
      {/* 漸層背景 */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-warmWood mix-blend-multiply filter blur-[100px] opacity-30 animate-pulse rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-amberRed mix-blend-multiply filter blur-[120px] opacity-[0.08] rounded-full"></div>
      </div>

      {/* --- 導覽列 --- */}
      <nav className={`fixed w-full z-50 transition-all duration-500 ${isNavScrolled ? 'px-0' : 'px-0'}`}>
        <div className={`mx-auto flex justify-between items-center max-w-7xl transition-all duration-300 ${isNavScrolled ? 'glass-nav-scrolled shadow-sm w-full px-6 py-4 rounded-none' : 'glass-panel-light mx-4 mt-4 rounded-2xl px-6 py-4'}`}>
            <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="font-serif text-2xl font-bold tracking-widest text-amberRed cursor-pointer">李伯伯糖葫蘆</Link>
            
            <div className="hidden md:flex items-center space-x-8 text-sm font-medium tracking-wider text-darkWood">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className={`transition-colors duration-300 ${location.pathname === '/' ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>品牌故事</Link>
                <Link to="/process" onClick={() => setIsMobileMenuOpen(false)} className={`transition-colors duration-300 ${['/process', '/delivery-calculator'].includes(location.pathname) ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>訂購流程</Link>
                <Link to="/list" onClick={() => { setSubmittedOrder(null); setIsMobileMenuOpen(false); }} className={`transition-colors duration-300 ${['/list', '/order', '/success'].includes(location.pathname) ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>商品訂購</Link>
                <Link to="/inquiry" onClick={() => setIsMobileMenuOpen(false)} className={`transition-colors duration-300 ${location.pathname === '/inquiry' ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>訂單查詢</Link>
                <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className={`transition-colors duration-300 ${location.pathname === '/contact' ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>聯絡我們</Link>
                
                {['/list', '/order'].includes(location.pathname) && (
                    /* 💡 修正：將跳轉邏輯改為 handleCartClick 進行攔截檢查 */
                    <button onClick={handleCartClick} className="relative flex items-center justify-center w-11 h-11 rounded-full bg-amberRed text-white shadow-md hover:bg-pureWhite hover:text-amberRed transition-all ml-4 animate-bounce">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                        {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-pureWhite text-amberRed text-[10px] font-bold rounded-full h-5 min-w-[20px] px-1 flex items-center justify-center shadow-md border-2 border-amberRed">{displayCount}</span>}
                    </button>
                )}
            </div>

            <div className="md:hidden flex items-center space-x-3">
                {['/list', '/order'].includes(location.pathname) && (
                    /* 💡 修正：手機版同步套用 handleCartClick */
                    <button onClick={handleCartClick} className="relative flex items-center justify-center w-10 h-10 rounded-full bg-amberRed text-white shadow-md hover:bg-pureWhite hover:text-amberRed transition-all animate-bounce">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                        {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-pureWhite text-amberRed text-[10px] font-bold rounded-full h-5 min-w-[20px] px-1 flex items-center justify-center shadow-md border-2 border-amberRed">{displayCount}</span>}
                    </button>
                )}
                <button className="text-amberRed focus:outline-none p-1" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                </button>
            </div>
        </div>

        {isMobileMenuOpen && (
            <div className="md:hidden glass-panel-light mx-4 mt-2 p-5 rounded-2xl flex flex-col space-y-4 text-center text-darkWood tracking-wider shadow-lg">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className={`py-2 border-b border-warmWood/20 ${location.pathname === '/' ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>品牌故事</Link>
                <Link to="/process" onClick={() => setIsMobileMenuOpen(false)} className={`py-2 border-b border-warmWood/20 ${['/process', '/delivery-calculator'].includes(location.pathname) ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>訂購流程</Link>
                <Link to="/list" onClick={() => { setSubmittedOrder(null); setIsMobileMenuOpen(false); }} className={`py-2 border-b border-warmWood/20 ${['/list', '/order', '/success'].includes(location.pathname) ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>商品訂購</Link>
                <Link to="/inquiry" onClick={() => setIsMobileMenuOpen(false)} className={`py-2 border-b border-warmWood/20 ${location.pathname === '/inquiry' ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>訂單查詢</Link>
                <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className={`py-2 ${location.pathname === '/contact' ? 'text-amberRed font-bold' : 'hover:text-amberRed'}`}>聯絡我們</Link>
            </div>
        )}
      </nav>

      {/* --- 系統提示彈窗 --- */}
      {alertMsg && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setAlertMsg(null)}></div>
          <div className="bg-pureWhite rounded-2xl shadow-2xl p-6 md:p-8 max-w-md w-full mx-4 relative z-10 fade-in-up is-visible border border-pureWhite">
            <div className="flex items-start gap-4 mb-5 pb-4 border-b border-warmWood/20">
              <div className={`w-11 h-11 rounded-full flex shrink-0 items-center justify-center ${alertTone === 'warning' ? 'bg-amberRed/10 text-amberRed' : 'bg-warmWood/15 text-darkWood'}`}>
                {alertTone === 'warning' ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25 12 12m0 0 .75.75M12 12l-.75.75M12 12l.75-.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-darkWood font-serif tracking-wide">{alertTitle}</h3>
                {alertTone === 'warning' && <p className="text-xs text-amberRed font-bold mt-1">請調整訂購內容後再繼續</p>}
              </div>
            </div>
            <div className="text-gray-700 mb-6 text-sm leading-relaxed text-left">
              {Array.isArray(alertContent) ? (
                <ul className="space-y-2">
                  {alertContent.map((m, idx) => (
                    <li key={idx} className={m.includes('⚠️') || m.includes('✅') ? "text-amberRed font-bold text-base" : m.includes('💡') ? "text-gray-400 text-xs mt-4 break-all" : "text-gray-700"}>
                      {m}
                    </li>
                  ))}
                </ul>
              ) : alertContent}
            </div>
            <button onClick={() => setAlertMsg(null)} className="w-full bg-amberRed hover:bg-darkWood text-white font-bold py-3 rounded-xl transition-colors">我知道了</button>
          </div>
        </div>
      )}

      {/* 🚀 頁面路由器 */}
      <div className="pt-24 pb-10 min-h-[85vh]">
        {/* 全站細長可關閉公告條（自 115 年 12 月 17 日起配送與運費規定修正） */}
        {isShippingNoticeVisible && (
          <div className="relative z-20 max-w-7xl mx-auto px-4 pt-2 pb-1">
            <div
              role="region"
              aria-label="配送與運費規定調整公告"
              className="flex items-start sm:items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#A52A2A]/10 via-[#FAF7F2]/95 to-[#D2B48C]/25 backdrop-blur-md border border-amberRed/25 shadow-sm text-xs sm:text-sm text-darkWood"
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-relaxed min-w-0">
                <span className="font-bold text-amberRed shrink-0">📢 公告</span>
                <span>
                  自 <strong className="text-amberRed">115 年 12 月 17 日</strong> 起修正配送與運費規定：專車配送全面改依行政區透明計價（無免運門檻）並開放搬運上樓加購。
                </span>
                {location.pathname !== '/delivery-calculator' && (
                  <Link
                    to="/delivery-calculator"
                    className="inline-flex items-center gap-1 font-bold text-amberRed hover:text-darkWood underline underline-offset-2 whitespace-nowrap transition-colors"
                  >
                    運費試算 →
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={handleDismissShippingNotice}
                aria-label="關閉公告"
                className="shrink-0 w-6 h-6 rounded-full text-darkWood/50 hover:text-amberRed hover:bg-amberRed/10 flex items-center justify-center transition-colors text-base leading-none"
              >
                ×
              </button>
            </div>
          </div>
        )}

        <Suspense fallback={<PageLoader />}>
          <Routes>
          <Route path="/" element={<BrandStory navigateTo={handleNavigate} />} />
          <Route path="/process" element={<OrderProcess navigateTo={handleNavigate} />} />
          <Route path="/delivery-calculator" element={<DeliveryCalculator />} />
          <Route path="/contact" element={<ContactUs />} />
          {/* 💡 修正：傳入 setAlertMsg 給 ProductList */}
          <Route path="/list" element={<ProductList cart={cart} updateCart={updateCart} handleQuantityChange={handleQuantityChange} navigateTo={handleNavigate} setAlertMsg={setAlertMsg} />} />
          <Route path="/order" element={<Checkout cart={cart} updateCart={updateCart} handleQuantityChange={handleQuantityChange} navigateTo={handleNavigate} onOrderSuccess={handleOrderSuccess} setAlertMsg={setAlertMsg} />} />
          <Route path="/success" element={<OrderSuccess submittedOrder={submittedOrder} navigateTo={handleNavigate} />} />
          <Route path="/inquiry" element={<OrderInquiry setAlertMsg={setAlertMsg} />} />
          <Route path="*" element={<BrandStory navigateTo={handleNavigate} />} />
          </Routes>
        </Suspense>
      </div>

      <Footer />
    </div>
  );
}

// --------------------------------------------------------
// 🚀 導出 App：在此處包覆 BrowserRouter 並設定 basename
// --------------------------------------------------------
export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AppErrorBoundary>
  );
}
