import { getPdfViewUrl } from '../../utils/pdfUrl';
import React, { useState, useMemo, useRef } from 'react';
import { parseSpecificDetails } from '../../utils/orderDetails';
import {
  isPickupOrder,
  isQuoteRequiredOrder,
  isLargeAreaWarningOrder
} from '../../config/deliveryPricing';

const parseDateParts = (dateValue) => {
  if (!dateValue) return null;
  const match = String(dateValue).match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (!match) return null;

  const [, year, month, day] = match;
  return {
    year: Number(year),
    month: Number(month),
    day: Number(day),
  };
};

const parseTimeParts = (timeValue) => {
  if (!timeValue) return { hour: 0, minute: 0, second: 0 };
  const match = String(timeValue).match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!match) return { hour: 0, minute: 0, second: 0 };

  return {
    hour: Number(match[1]),
    minute: Number(match[2]),
    second: Number(match[3] || 0),
  };
};

const getOrderTimestamp = (dateValue, timeValue, fallback = 0) => {
  const dateParts = parseDateParts(dateValue);
  if (!dateParts) return fallback;

  const timeParts = parseTimeParts(timeValue);
  return new Date(
    dateParts.year,
    dateParts.month - 1,
    dateParts.day,
    timeParts.hour,
    timeParts.minute,
    timeParts.second
  ).getTime();
};

export default function OrderTable({ 
  searchTerm, 
  setSearchTerm, 
  filteredOrders, 
  onEditClick, 
  onResendClick,
  onDeleteClick,
  loadedCount = 0,
  pageSize = 50,
  hasMoreOrders = false,
  isLoadingMoreOrders = false,
  onLoadMore,
  isSearchMode = false,
  searchMode = 'none',
  isSearchingOrders = false
}) {
  // 🚀 1. 新增狀態過濾：預設為 'pending' (未完成)
  const [statusFilter, setStatusFilter] = useState('pending'); // 'pending' | 'completed' | 'all'
  
  // 排序狀態
  const [sortConfig, setSortConfig] = useState({ key: 'orderCreation', direction: 'desc' });

  // 🚀 2. 核心邏輯：根據「狀態頁籤」與「排序」計算最終顯示清單
  const finalDisplayOrders = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // 歸零時間以進行日期比對

    // 首先根據「活動日期」過濾狀態
    let statusItems = filteredOrders.filter(order => {
      if (!order.eventDate) return true;
      const eDate = new Date(order.eventDate.replace(/-/g, '/'));
      eDate.setHours(0, 0, 0, 0);

      if (statusFilter === 'pending') {
        return eDate >= today; // 未完成：今天(含)之後
      } else if (statusFilter === 'completed') {
        return eDate < today; // 已完成：昨天(含)之前
      }
      return true; // 全部
    });

    // 執行排序邏輯
    statusItems.sort((a, b) => {
      let dateA, dateB;
      if (sortConfig.key === 'orderCreation') {
        dateA = getOrderTimestamp(a.orderDate, a.orderTime);
        dateB = getOrderTimestamp(b.orderDate, b.orderTime);
      } else if (sortConfig.key === 'eventDate') {
        dateA = getOrderTimestamp(a.eventDate, a.eventTime);
        dateB = getOrderTimestamp(b.eventDate, b.eventTime);
      }
      if (dateA < dateB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (dateA > dateB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    
    return statusItems;
  }, [filteredOrders, statusFilter, sortConfig]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <span className="text-gray-300 ml-1">↕</span>;
    return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
  };

  const searchHint = useMemo(() => {
    if (!isSearchMode) {
      return `已載入 ${loadedCount} 筆，每次最多讀取 ${pageSize} 筆`;
    }
    if (isSearchingOrders) {
      return '正在以訂單編號或手機號碼查詢 Firebase...';
    }
    if (searchMode === 'unsupported') {
      return '搜尋只支援完整訂單編號或 10 碼手機號碼，不支援姓名搜尋';
    }
    return `已以${searchMode === 'phone' ? '手機號碼' : '訂單編號'}查詢 Firebase，共 ${filteredOrders.length} 筆結果`;
  }, [filteredOrders.length, isSearchMode, isSearchingOrders, loadedCount, pageSize, searchMode]);

  // 滑鼠拖曳滾動邏輯
  const scrollRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };
  const handleMouseLeave = () => setIsDragging(false);
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <div className="w-[96%] max-w-[1600px] mx-auto space-y-6 animate-[fadeIn_0.3s_ease-out]">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-4xl font-bold text-gray-800 font-serif">訂單總覽</h2>
          <p className="text-gray-500 mt-2 text-lg">{searchHint}</p>
        </div>
        <div className="relative w-full md:w-80">
          <input 
            type="text" 
            placeholder="輸入訂單編號或手機號碼" 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)} 
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-full focus:ring-2 focus:ring-amberRed outline-none text-base shadow-sm" 
          />
          <svg className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
        </div>
      </header>

      {/* 🚀 3. 狀態切換頁籤 UI */}
      <div className="flex items-center gap-2 bg-gray-100/50 p-1.5 rounded-2xl w-fit border border-gray-200/50 shadow-sm">
        <button 
          onClick={() => setStatusFilter('pending')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${statusFilter === 'pending' ? 'bg-white text-amberRed shadow-md scale-105' : 'text-gray-500 hover:text-gray-700'}`}
        >
          🕒 未完成訂單
        </button>
        <button 
          onClick={() => setStatusFilter('completed')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${statusFilter === 'completed' ? 'bg-white text-emerald-600 shadow-md scale-105' : 'text-gray-500 hover:text-gray-700'}`}
        >
          ✅ 已完成訂單
        </button>
        <button 
          onClick={() => setStatusFilter('all')}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${statusFilter === 'all' ? 'bg-white text-blue-600 shadow-md scale-105' : 'text-gray-500 hover:text-gray-700'}`}
        >
          📁 全部訂單
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div 
          ref={scrollRef}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
          className="overflow-x-auto pb-2 cursor-grab active:cursor-grabbing select-none"
        >
          <table className="w-full text-left text-base text-gray-600 min-w-[1000px]">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="px-4 py-5 font-bold whitespace-nowrap cursor-pointer hover:bg-gray-100" onClick={() => requestSort('orderCreation')}>
                  訂單編號/建立時間 {getSortIcon('orderCreation')}
                </th>
                <th className="px-4 py-5 font-bold whitespace-nowrap cursor-pointer hover:bg-gray-100" onClick={() => requestSort('eventDate')}>
                  活動日期 {getSortIcon('eventDate')}
                </th>
                <th className="px-4 py-5 font-bold whitespace-nowrap">訂購人 / 收件人</th>
                <th className="px-4 py-5 font-bold whitespace-nowrap w-80">配送 / 自取資訊</th>
                <th className="px-4 py-5 font-bold text-right whitespace-nowrap">總金額</th>
                <th className="px-4 py-5 font-bold text-center whitespace-nowrap sticky right-0 bg-gray-50 z-10 shadow-[-4px_0_10px_-3px_rgba(0,0,0,0.05)] border-l border-gray-100">
                  客服操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isSearchingOrders ? (
                <tr><td colSpan="6" className="px-4 py-16 text-center text-gray-400 text-lg">搜尋中...</td></tr>
              ) : finalDisplayOrders.length === 0 ? (
                <tr><td colSpan="6" className="px-4 py-16 text-center text-gray-400 text-lg">{isSearchMode ? '沒有符合的訂單' : '目前沒有此分類的訂單紀錄'}</td></tr>
              ) : (
                finalDisplayOrders.map(order => {
                  const isPickup = isPickupOrder(order);
                  const isQuoteRequired = isQuoteRequiredOrder(order);
                  const isLargeArea = isLargeAreaWarningOrder(order);
                  const isConfirmedShipping = !isPickup && order.shippingStatus === 'confirmed';
                  const handlingFee = !isPickup ? (Number(order.handlingFee) || 0) : 0;
                  const earlyMorningFee = !isPickup ? (Number(order.earlyMorningFee) || 0) : 0;
                  const shippingDiscount = !isPickup && !isQuoteRequired ? (Number(order.shippingDiscount) || 0) : 0;
                  const eligibleQuoteDiscount = !isPickup && isQuoteRequired ? (Number(order.eligibleQuoteDiscount) || 0) : 0;
                  const parsedDetails = parseSpecificDetails(order.specificDetails);
                  const cleanAddress = parsedDetails.address || String(order.specificDetails || '').split('\n')[0].trim();

                  const addressText = isPickup
                    ? (cleanAddress || '門市自取')
                    : (cleanAddress || '未提供詳細地址');

                  const displayTotal = Number(order.totalPrice ?? order.totalAmount ?? 0);

                  return (
                    <tr key={order.orderNumber} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-4 py-5">
                        {(order.pdfUrl || order.pdfDownloadUrl) ? (
                          <a href={getPdfViewUrl(order.pdfUrl || order.pdfDownloadUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold text-blue-600 hover:text-blue-800 hover:underline">
                            #{order.orderNumber}
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                          </a>
                        ) : (
                          <div className="font-bold text-gray-900">#{order.orderNumber}</div>
                        )}
                        <div className="text-sm text-gray-400 mt-1">{order.orderDate} {order.orderTime?.substring(0,5)}</div>
                      </td>

                      <td className="px-4 py-5">
                        <div className="flex items-center gap-2">
                          <span className={`inline-block px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap ${new Date(order.eventDate?.replace(/-/g, '/')) < new Date(new Date().setHours(0,0,0,0)) ? 'bg-gray-200 text-gray-600' : 'bg-green-100 text-green-700'}`}>
                            {order.eventDate}
                          </span>
                          {order.isModified && (
                            <span className="bg-blue-50 text-blue-600 border border-blue-200 text-xs px-2 py-1 rounded font-bold whitespace-nowrap">已修改</span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 mt-1.5 font-medium">
                          {order.eventTime || '未定時'}
                          {earlyMorningFee > 0 && (
                            <span className="ml-1.5 inline-block px-1.5 py-0.5 text-[11px] font-bold rounded bg-amber-50 text-amber-800 border border-amber-200">
                              早班 +${earlyMorningFee}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <div className="whitespace-nowrap flex items-center gap-2 mb-1">
                          <span className="text-gray-400 text-xs bg-gray-100 px-1 rounded font-normal">訂</span>
                          <span className="font-bold text-gray-800">{order.ordererName}</span>
                          <span className="text-gray-500 text-sm">({order.ordererPhone})</span>
                        </div>
                        <div className="whitespace-nowrap flex items-center gap-2">
                          <span className="text-gray-400 text-xs bg-gray-100 px-1 rounded font-normal">收</span>
                          <span className="font-bold text-gray-800">{order.recipientName}</span>
                          <span className="text-gray-500 text-sm">({order.recipientPhone})</span>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <div className="flex flex-col items-start gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isPickup ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-600 border border-orange-200 rounded-lg text-sm font-bold whitespace-nowrap">🏪 門市自取</span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-sm font-bold whitespace-nowrap">🚚 專車配送</span>
                            )}
                            {isQuoteRequired && (
                              <span className="inline-flex items-center px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold whitespace-nowrap">
                                運費待報價
                              </span>
                            )}
                            {eligibleQuoteDiscount > 0 && (
                              <span className="inline-flex items-center px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold whitespace-nowrap">
                                可折 NT${eligibleQuoteDiscount}
                              </span>
                            )}
                            {isLargeArea && (
                              <span className="inline-flex items-center px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-300 rounded-lg text-xs font-bold whitespace-nowrap">
                                大範圍覆核
                              </span>
                            )}
                            {isConfirmedShipping && (
                              <span className="inline-flex items-center px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold whitespace-nowrap">
                                運費已確認
                              </span>
                            )}
                          </div>
                          {!isPickup && order.handlingSummary && (
                            <div className="text-xs text-gray-500 font-medium">{order.handlingSummary}</div>
                          )}
                          <div className="text-sm text-gray-600 leading-relaxed line-clamp-2" title={addressText}>{addressText}</div>
                        </div>
                      </td>

                      <td className="px-4 py-5 text-right whitespace-nowrap">
                        <div className="font-black text-gray-900 text-xl">
                          NT$ {displayTotal.toLocaleString()}
                          {!isQuoteRequired && !isPickup && !isConfirmedShipping && handlingFee > 0 ? ' 起' : ''}
                        </div>
                        {isQuoteRequired ? (
                          <div className="text-xs font-bold text-rose-600 mt-0.5">
                            ＋ 運費另報
                            {eligibleQuoteDiscount > 0 ? `（折 $${eligibleQuoteDiscount}）` : ''}
                            {earlyMorningFee > 0 ? `（早班 +$${earlyMorningFee}）` : ''}
                            {handlingFee > 0 ? `（搬運 +$${handlingFee} 起）` : ''}
                          </div>
                        ) : !isPickup && order.shippingFee !== undefined && order.shippingFee !== null ? (
                          <div className="text-xs text-gray-400 mt-0.5">
                            含運 NT$ {Number(order.shippingFee).toLocaleString()}
                            {!isConfirmedShipping && handlingFee > 0 ? ' 起' : ''}
                            {shippingDiscount > 0 ? `（已折 $${shippingDiscount}）` : ''}
                          </div>
                        ) : null}
                      </td>

                      <td className="px-4 py-5 text-center sticky right-0 bg-white group-hover:bg-gray-50 transition-colors z-10 shadow-[-4px_0_10px_-3px_rgba(0,0,0,0.05)] border-l border-gray-50">
                        <div className="flex flex-col xl:flex-row items-center justify-center gap-2">
                          <button onClick={() => onEditClick(order)} className="w-full xl:w-auto px-3 py-2 bg-white text-blue-600 hover:bg-blue-50 rounded-xl text-sm font-bold border border-blue-200 shadow-sm transition-all whitespace-nowrap">修改資訊</button>
                          <button onClick={() => onResendClick(order)} className="w-full xl:w-auto px-3 py-2 bg-white text-amberRed hover:bg-red-50 rounded-xl text-sm font-bold border border-amberRed/30 shadow-sm transition-all whitespace-nowrap">補發 PDF</button>
                          <button onClick={() => onDeleteClick(order)} className="w-full xl:w-auto px-3 py-2 bg-gray-100 text-gray-500 hover:bg-red-600 hover:text-white rounded-xl text-sm font-bold border border-gray-200 hover:border-red-600 shadow-sm transition-all whitespace-nowrap">刪除</button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        {isSearchMode ? (
          <p className="text-sm text-gray-400 font-medium">搜尋模式會直接查 Firebase；清空搜尋欄可回到分頁列表</p>
        ) : hasMoreOrders ? (
          <button
            type="button"
            onClick={onLoadMore}
            disabled={isLoadingMoreOrders}
            className="px-8 py-3 bg-white text-gray-700 hover:text-amberRed rounded-full text-sm font-bold border border-gray-200 shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoadingMoreOrders ? '載入中...' : `載入更多訂單（每次 ${pageSize} 筆）`}
          </button>
        ) : (
          <p className="text-sm text-gray-400 font-medium">已載入目前可取得的全部訂單</p>
        )}
      </div>
    </div>
  );
}
