import React, { useState } from 'react';
import { Link } from 'react-router-dom';
// ⚠️ 注意這裡：沒有大括號的預設匯入
import useScrollFadeIn from '../hooks/useScrollFadeIn';

const OrderProcess = ({ navigateTo }) => {
    // 啟用滾動淡入動畫
    useScrollFadeIn();
    
    // 控制 FAQ 展開狀態
    const [openFaqId, setOpenFaqId] = useState("cat-0-item-0");
    
    const timelineSteps = [
        { 
            id: 1, 
            title: "挑選品項", 
            // 💡 修正：更新文字內容
            desc: ["確認商品口味與數量", "每日產能上限 800 支"], 
            icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg> 
        },
        { id: 2, title: "確認門檻", desc: ["最低起訂量 50 支", "活動日前 14 天預訂"], icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> },
        { id: 3, title: "填寫資訊", desc: ["選擇您的活動類別", "填寫精確收貨與場地資訊"], icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg> },
        { id: 4, title: "送出訂單", desc: ["確認總金額與運費", "系統自動生成 PDF 備份"], icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg> },
        { id: 5, title: "訂單確認", desc: ["將由老闆與您聯繫，確認訂單內容。", "若等待較久未收到回覆，可直接撥打 0912-294-022 詢問。"], icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg> }
    ];

    const calculatorLink = (
        <Link
            to="/delivery-calculator"
            onClick={(e) => e.stopPropagation()}
            className="text-amberRed font-bold underline underline-offset-2 hover:text-darkWood transition-colors"
        >
            雙北專車配送運費試算器
        </Link>
    );

    const faqCategories = [
        { 
            category: "📦 關於訂購規範", 
            items: [
                { q: "最低訂購數量是多少？", a: "為了維持職人熬糖的品質與新鮮度，單筆訂單糖葫蘆總數需達 50 支（不限口味組合）才予出貨。" }, 
                { q: "單日訂購數量有上限嗎？", a: "有的。為了堅持每一支糖葫蘆都是當日純手工新鮮熬製，確保糖衣薄脆不黏牙的最高品質，我們每日的產能上限為 800 支。若您預定日期的額度已滿，系統會溫馨提醒您微調數量或更改日期。感謝您的體諒與支持，讓我們為您呈現最完美的甜蜜！🍡" },
                { q: "我需要提前多久訂購？", a: "所有產品皆為接單後新鮮製作。請務必於活動日前 14 天完成預訂，以利職人備料。" }, 
                { q: "送出訂單後如何確認是否成功？", a: "送出後系統會生成 PDF 明細，並發送到您與老闆的信箱，屆時老闆會與您聯繫核對細節後訂單才正式成立。若等待較久未收到回覆，可直接撥打 0912-294-022 詢問。" }, 
                { q: "如何支付貨款？", a: "目前採「預付訂金、交付尾款」之方式辦理：訂金支付：請依老闆提供之帳號，進行 銀行轉帳 / ATM 匯款 支付訂金，以完成訂購程序。並請告知老闆「帳號後五碼」以利對帳。餘款支付：最後於交付商品時，以現金支付剩餘款項即可。" },
                { q: "可以更改訂購數量或口味嗎？", a: "若需調整請於活動日 7 天前透過 LINE 或 電話 聯繫。因 14 天內已進入備料階段，我們將盡力協助但不保證能修改。" }
            ] 
        },
        { 
            category: "🚚 配送與取貨", 
            items: [
                {
                    q: "運費如何計算？",
                    a: (
                        <>
                            專車配送依「收件行政區」、「到貨時段」與「交貨／搬運方式」透明計價（出貨起點：新北市三重區）。雙北固定 26 區單趟 NT$420～NT$750；指定上午 09:30（含）前到貨另加 NT$80；單筆糖葫蘆商品（不含掃帚租押金）滿 NT$4,500 折基本運費 NT$200、滿 NT$8,000 最高折 NT$420（上限鎖定基本運費，遠距 15 區與非雙北外縣市於專人報價確認後扣除）；選擇門市自取則免運費。可開啟{' '}
                            {calculatorLink}{' '}
                            試算。
                        </>
                    )
                },
                { q: "可以指定精準的送達時間嗎？", a: "可選擇時段，但受路況影響，建議將收貨時間設定在活動開始前 1-2 小時，保留彈性緩衝；若指定上午 09:30（含）前到貨，將另加收 NT$80 早班調度費。" },
                {
                    q: "送貨司機可以幫我送到樓上或是進入會場嗎？",
                    a: (
                        <>
                            預設為「一樓／平面點交」（不含等候與搬運）。如需司機協助搬運上樓，係指送件地單點另計（取件地若需搬運則分開計算）：有電梯・單點 +NT$110 起｜無電梯 B1–3 樓 +NT$140 起｜無電梯 4–6 樓 +NT$210 起。可開啟{' '}
                            {calculatorLink}{' '}
                            試算。
                        </>
                    )
                }
            ] 
        },
        { 
            category: "❄️ 食用與保存", 
            items: [
                { q: "糖葫蘆可以保存多久？", a: "糖衣極易受濕度與溫度影響，我們堅持無添加。強烈建議在收貨後 2 小時內食用完畢口感最佳。" }, 
                { q: "如果不立刻吃，該怎麼保存？", a: "請務必放入「冷藏」保存。注意：請勿放入冷凍庫，以免糖衣因溫差退冰而融化受潮。" }, 
                { q: "李伯伯的糖葫蘆會黏牙嗎？", a: "不會。李伯伯堅持古法手工熬製糖漿，特點是糖衣「薄、脆、不黏牙」。" }
            ] 
        },
        { 
            category: "🌹 婚禮專屬：甜蜜常見問題", 
            items: [
                { q: "婚禮系列與一般款有什麼不同？", a: "婚禮系列專為喜宴設計，採用小巧好入口的「喜糖尺寸」，並賦予「永結同心」、「佳偶天成」等專屬寓意。" }, 
                { q: "糖葫蘆有附包裝嗎？可以當二進禮嗎？", a: "有的。每支均附透明包裝與喜慶紅心貼紙，非常適合直接作為桌上禮或二進小禮使用。" }, 
                { q: "什麼時間點收貨最合適？", a: "強烈建議將收貨時間設定在宴客開始前 2 小時，並請婚企人員協助先存放在冷藏環境。" },
                // 💡 顧問修正：新增關於婚禮為什麼需要雙收貨人的 FAQ
                { q: "為什麼婚宴訂單需要提供兩位收貨人的聯絡資訊？", a: "婚宴當日新人行程緊湊且現場環境較為嘈雜，常有漏接物流電話的情況。為確保糖葫蘆能在指定時間順利送達，避免延誤您的流程，我們強烈建議提供兩位現場代收親友（如：伴郎、總召或工作人員）的聯絡電話，讓您能安心享受專屬於您的美好時刻！🍡" },
                {
                    q: "送貨司機可以幫我送到樓上或是進入宴客廳嗎？",
                    a: (
                        <>
                            預設為「一樓／平面點交」（不含等候與搬運）。若需司機協助搬運上樓，係指送件地單點另計（取件地若需搬運則分開計算）：有電梯・單點 +NT$110 起｜無電梯 B1–3 樓 +NT$140 起｜無電梯 4–6 樓 +NT$210 起；也建議事先安排現場親友或婚企人員接應。可開啟{' '}
                            {calculatorLink}{' '}
                            試算。
                        </>
                    )
                }
            ] 
        }
    ];

    return (
        <div className="relative z-10 container mx-auto px-4 sm:px-6 pt-32 pb-12 lg:pb-20 max-w-6xl">
            {/* 💡 修正：放寬容器 max-width 從 max-w-5xl 變為 max-w-6xl 給予更多橫向空間 */}
            {/* 背景特效 */}
            <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-[#D2B48C] rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-pulse"></div>
                <div className="absolute inset-0 bg-wood-texture mix-blend-overlay opacity-40"></div>
            </div>

            <header className="text-center mb-12 fade-in-up">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-amberRed mb-4 tracking-widest font-serif drop-shadow-sm">訂購流程</h1>
                <div className="mx-auto w-24 h-1.5 bg-warmWood rounded-full shadow-sm mb-6"></div>
                <p className="text-lg md:text-xl text-darkWood tracking-[0.15em] font-medium opacity-90">將寧夏夜市的甜蜜，原封不動送到您手中</p>
            </header>

            {/* 溫馨提醒區塊 */}
            <div className="mb-16 transform transition-all hover:scale-[1.01] fade-in-up">
                <div className="bg-gradient-to-r from-[#A52A2A]/10 to-[#A52A2A]/5 border border-[#A52A2A]/30 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 shadow-sm backdrop-blur-md">
                    <div className="w-14 h-14 md:w-16 h-16 shrink-0 bg-white border-2 border-[#A52A2A]/20 rounded-full flex items-center justify-center text-amberRed shadow-sm relative overflow-hidden">
                        <svg className="w-7 h-7 md:w-8 md:h-8 relative z-10 animate-bounce text-amberRed" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path><path d="M12 2v2"></path><path d="M4 8h2"></path><path d="M18 8h2"></path><path d="M6 4l1 1"></path><path d="M18 4l-1 1"></path>
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-amberRed mb-2 font-serif">賞味溫馨小提醒</h3>
                        <p className="text-gray-700 leading-relaxed">糖葫蘆最怕<span className="font-bold text-[#802020]">高溫與水氣</span>！我們堅持純手工無添加防腐劑，收到後強烈建議 <span className="bg-amberRed text-white px-2 py-0.5 rounded text-sm font-bold mx-1">2小時內</span> 食用完畢。若未立即食用，請務必 <span className="font-bold underline decoration-amberRed decoration-2 underline-offset-2">冷藏保存</span>，切勿冷凍以免糖衣退冰受潮融化。</p>
                    </div>
                </div>
            </div>

            {/* 訂購五步驟 */}
            <section className="mb-20 fade-in-up">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-10 text-center font-serif flex items-center justify-center gap-3">
                    <span className="w-8 h-px bg-gray-300"></span>訂購五步驟<span className="w-8 h-px bg-gray-300"></span>
                </h2>
                <div className="bg-white/60 backdrop-blur-xl border border-white/80 rounded-3xl p-8 shadow-sm bg-wood-texture relative">
                    {/* 💡 修正：將 md:items-center 改為 md:items-start 讓頂部絕對對齊 */}
                    <div className="relative flex flex-col md:flex-row justify-between items-start md:items-start gap-8 md:gap-4">
                        {/* 💡 修正：橫向連接線固定在 top-7 的位置，完美貫穿 Icon 中心 */}
                        <div className="hidden md:block absolute top-7 left-[10%] right-[10%] h-1 bg-warmWood/30 -translate-y-1/2 rounded-full z-0"></div>
                        {timelineSteps.map((step, index) => (
                            <div key={step.id} className="relative z-10 flex md:flex-col items-center md:items-center gap-4 md:gap-3 w-full md:w-1/5 group">
                                <div className="w-14 h-14 shrink-0 rounded-full bg-white border-4 border-amberRed text-amberRed flex items-center justify-center font-bold text-xl shadow-md group-hover:bg-amberRed group-hover:text-white transition-all duration-300 transform group-hover:scale-110">{step.icon}</div>
                                {index !== timelineSteps.length - 1 && <div className="md:hidden absolute top-14 bottom-[-32px] left-[27px] w-0.5 bg-warmWood/50 z-0"></div>}
                                <div className="pt-2 md:pt-4 w-full">
                                    <h4 className="text-lg font-bold text-amberRed mb-2 font-serif tracking-wide md:text-center">{step.id}. {step.title}</h4>
                                    <ul className="flex flex-col gap-1.5 w-full md:w-auto items-start md:items-center">
                                        {step.desc.map((line, i) => (
                                            <li key={i} className="text-[13px] text-gray-600 flex items-start gap-1.5 text-left"><span className="text-warmWood text-[10px] mt-1 shrink-0">◆</span><span className="leading-snug">{line}</span></li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 配送與租賃區塊 */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20 fade-in-up">
                <div className="glass-panel-light p-8 rounded-3xl hover:bg-white/70 transition-colors">
                    <div className="flex items-center gap-3 mb-6 border-b border-warmWood/30 pb-4">
                        <div className="p-2 bg-amberRed/10 rounded-lg text-amberRed"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg></div>
                        <h2 className="text-2xl font-bold text-gray-800 font-serif">配送與運費</h2>
                    </div>
                    <div className="space-y-5">
                        <div className="bg-amberRed/5 border border-amberRed/20 rounded-xl px-3.5 py-2.5 text-xs text-darkWood/85 leading-relaxed">
                            <span className="font-bold text-amberRed">📢 公告：</span>
                            自 <span className="font-bold text-amberRed">115 年 12 月 18 日</span> 起適用新版配送與運費規定：專車配送依行政區透明計價，單筆糖葫蘆商品滿 NT$4,500 折運費 NT$200、滿 NT$8,000 最高折 NT$420（09:30 前到貨 +NT$80），並開放送件地搬運加購；門市自取仍享免運。
                        </div>
                        <div>
                            <h4 className="font-bold text-[#8B4513] mb-1 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amberRed"></span>雙北專車配送（依行政區計價）</h4>
                            <p className="text-sm text-gray-700 pl-3.5 leading-relaxed">運費統一以「雙北專車配送運費試算器」金額為準（出貨起點：新北市三重區；雙北固定 26 區單趟 NT$420～NT$750）。<br/>單筆糖葫蘆滿 NT$4,500 折基本運費 NT$200、滿 NT$8,000 最高折 NT$420（不含掃帚租押金）；指定 09:30（含）前到貨另加 NT$80。<br/>預設為一樓／平面點交；如需送件地單點搬運上樓可加購（有電梯 +NT$110 起｜無電梯 B1–3 樓 +NT$140 起、4–6 樓 +NT$210 起）。</p>
                        </div>
                        <div>
                            <h4 className="font-bold text-[#8B4513] mb-1 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amberRed"></span>外縣市與遠距地區</h4>
                            <p className="text-sm text-gray-700 pl-3.5 leading-relaxed">可選擇「門市自取（免運）」，或選擇「專車配送 → 其他縣市／遠距 15 區」，下單後由專人依完整地址與車況另行報價（同樣保留滿額運費折抵資格）。</p>
                        </div>
                        <div>
                            <h4 className="font-bold text-[#8B4513] mb-1 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amberRed"></span>門市自取</h4>
                            <p className="text-sm text-gray-700 pl-3.5 leading-relaxed">免運費・需配合商家時間地點自取</p>
                        </div>
                        <div className="pt-1">
                            <button
                                type="button"
                                onClick={() => navigateTo('/delivery-calculator')}
                                className="w-full inline-flex items-center justify-center gap-2 bg-amberRed/10 hover:bg-amberRed text-amberRed hover:text-white border border-amberRed/30 font-bold text-sm py-3 px-5 rounded-xl shadow-sm transition-all"
                            >
                                🚚 開啟雙北專車配送運費試算器
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
                <div className="glass-panel-light p-8 rounded-3xl hover:bg-white/70 transition-colors">
                    <div className="flex items-center gap-3 mb-6 border-b border-warmWood/30 pb-4">
                        <div className="p-2 bg-warmWood/20 rounded-lg text-[#8B4513]"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path></svg></div>
                        <h2 className="text-2xl font-bold text-gray-800 font-serif">稻草掃帚租賃</h2>
                    </div>
                    <div className="space-y-4">
                        <p className="text-sm text-gray-700">我們提供充滿傳統復古風味的稻草掃帚租借，為您的活動增添寧夏夜市的獨特氛圍（只租不賣）。</p>
                        <ul className="text-sm text-gray-700 space-y-2 bg-white/40 p-4 rounded-xl border border-white">
                            <li className="flex justify-between items-center"><span className="font-bold text-gray-800">單組租金</span> <span className="text-amberRed font-bold">NT$ 200</span></li>
                            <li className="flex justify-between items-center border-b border-gray-200 pb-2"><span className="font-bold text-gray-800">單組押金</span> <span>NT$ 1,800</span></li>
                            <li className="text-xs text-gray-500 pt-1 leading-relaxed">活動結束歸還且無毀損，即退還全額押金。若損壞將自押金扣除 NT$1,000。請勿畫置糖葫蘆以外之異物。</li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* 常見問題 FAQ */}
            <section className="mb-20 fade-in-up">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-8 text-center font-serif flex items-center justify-center gap-3">
                    <span className="w-8 h-px bg-gray-300"></span>常見問題 FAQ<span className="w-8 h-px bg-gray-300"></span>
                </h2>
                <div className="space-y-8">
                    {faqCategories.map((cat, catIdx) => (
                        <div key={catIdx} className="bg-white/60 backdrop-blur-md rounded-2xl p-6 md:p-8 shadow-sm border border-white/80">
                            <h3 className="text-xl font-bold text-[#8B4513] mb-6 border-b border-warmWood/30 pb-3">{cat.category}</h3>
                            <div className="space-y-3">
                                {cat.items.map((item, itemIdx) => {
                                    const id = `cat-${catIdx}-item-${itemIdx}`;
                                    const isOpen = openFaqId === id;
                                    return (
                                        <div key={id} className={`border rounded-xl transition-all duration-300 overflow-hidden cursor-pointer ${isOpen ? 'border-amberRed bg-white/90 shadow-md' : 'border-white/60 bg-white/40 hover:border-amberRed/40'}`} onClick={() => setOpenFaqId(isOpen ? null : id)}>
                                            <div className="p-4 md:p-5 flex justify-between items-center gap-4">
                                                <h4 className={`font-bold text-[15px] md:text-base transition-colors ${isOpen ? 'text-amberRed' : 'text-gray-800'}`}>Q：{item.q}</h4>
                                                <span className={`shrink-0 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-amberRed' : ''}`}><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 9l-7 7-7-7"></path></svg></span>
                                            </div>
                                            {isOpen && (
                                                <div className="px-4 md:px-5 pb-4 md:pb-5 animate-[fadeIn_0.3s_ease-out]">
                                                    <div className="pt-2 border-t border-gray-100 flex items-start gap-2">
                                                        <span className="font-bold text-amberRed">A：</span>
                                                        <p className="text-sm md:text-[15px] text-gray-700 leading-relaxed break-words">{item.a}</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 導流按鈕區塊 */}
            <section className="text-center fade-in-up">
                <div className="relative bg-gradient-to-br from-white/80 to-[#f8f5f2]/80 backdrop-blur-xl border border-white rounded-3xl p-8 md:p-12 shadow-[0_20px_40px_-10px_rgba(165,42,42,0.15)] overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-warmWood rounded-full mix-blend-multiply filter blur-[50px] opacity-20 -translate-y-1/2 translate-x-1/2"></div>
                    <h2 className="relative z-10 text-2xl md:text-3xl font-bold text-gray-800 mb-4 font-serif">讓琥珀色的甜蜜，點亮您的重要時刻</h2>
                    <p className="relative z-10 text-gray-600 mb-8 max-w-xl mx-auto leading-relaxed">無論是浪漫婚宴、校園慶典還是企業活動，李伯伯傳承三十年的手工糖葫蘆，將為賓客帶來視覺與味蕾的雙重驚喜。現在就前往挑選，讓我們為您新鮮熬製這份專屬的甜蜜祝福！</p>
                    <button onClick={() => navigateTo('list')} className="relative z-10 inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-amberRed to-[#802020] text-white rounded-full font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all border border-white/20 group">
                        <svg className="w-6 h-6 transform group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                        立即挑選甜蜜組合
                    </button>
                </div>
            </section>
        </div>
    );
};

export default OrderProcess;