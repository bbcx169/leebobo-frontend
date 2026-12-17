import React, { useState, useRef, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const Step1Event = ({ formData, handleFormChange, getMinDate, currentTotalQty = 0, setAlertMsg }) => {
  const [isChecking, setIsChecking] = useState(false);
  const [dateFeedback, setDateFeedback] = useState(null); // { type: 'info' | 'warning' | 'success', text: string }
  const dateInputRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const requestSeqRef = useRef(0);

  const minDate = getMinDate();
  const dateFieldName = formData.eventType === 'wedding' ? 'weddingDate' : 'generalDate';
  const currentDateValue =
    formData.eventType === 'wedding'
      ? (formData.weddingDate || formData.generalDate || '')
      : (formData.generalDate || formData.weddingDate || '');

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const showAlert = (message) => {
    if (setAlertMsg) {
      setAlertMsg(message);
      return;
    }

    alert(Array.isArray(message?.messages) ? message.messages.join('\n') : message);
  };

  const handleEventTypeChange = (e) => {
    const nextType = e.target.value;
    handleFormChange(e);

    // 切換活動類型時保留已填寫的日期，避免日期突然清空
    const existingDate = formData.weddingDate || formData.generalDate || '';
    if (existingDate) {
      const targetDateField = nextType === 'wedding' ? 'weddingDate' : 'generalDate';
      handleFormChange({ target: { name: targetDateField, value: existingDate } });
    }
  };

  const runCapacityCheck = async (selectedDate, inputName, seq) => {
    setIsChecking(true);
    try {
      let totalCandiesUsed = 0;

      const ordersRef = collection(db, "orders");
      const q = query(ordersRef, where("eventDate", "==", selectedDate));
      const querySnapshot = await getDocs(q);

      if (seq !== requestSeqRef.current) return;

      querySnapshot.forEach((doc) => {
        const orderData = doc.data();
        if (orderData.cart) {
          Object.entries(orderData.cart).forEach(([id, qty]) => {
            if (parseInt(id, 10) !== 5) {
              totalCandiesUsed += Number(qty) || 0;
            }
          });
        }
      });

      const remaining = Math.max(0, 800 - totalCandiesUsed);

      if (remaining < currentTotalQty) {
        setDateFeedback({
          type: 'warning',
          text: `該日剩餘產能僅 ${remaining} 支，不足目前購物車 ${currentTotalQty} 支，請改選其他日期。`
        });
        showAlert({
          title: '當日可訂購額度不足',
          messages: [
            '為維持手工新鮮製作的品質，我們每日產能上限為 800 支。',
            `您選擇的日期目前剩餘可訂購額度為 ${remaining} 支，目前購物車共 ${currentTotalQty} 支。`,
            '請微調數量，或選擇其他日期，謝謝您的體諒。'
          ],
          tone: 'warning'
        });

        handleFormChange({ target: { name: inputName, value: '' } });
      } else {
        setDateFeedback({
          type: 'success',
          text: `該日可預訂（當日剩餘產能 ${remaining} 支）`
        });
      }
    } catch (error) {
      if (seq !== requestSeqRef.current) return;
      console.error('日期驗證失敗:', error);
      setDateFeedback({
        type: 'warning',
        text: '暫時無法連線核對當日產能，請稍後再試或先聯繫 LINE 客服確認。'
      });
    } finally {
      if (seq === requestSeqRef.current) {
        setIsChecking(false);
      }
    }
  };

  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    const inputName = e.target.name;

    // 1. 立即更新欄位狀態，且不 disabled 輸入框，避免鍵盤輸入年份時失焦中斷
    handleFormChange({ target: { name: inputName, value: selectedDate } });

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    requestSeqRef.current += 1;
    const currentSeq = requestSeqRef.current;

    if (!selectedDate) {
      setIsChecking(false);
      setDateFeedback(null);
      return;
    }

    // 2. 檢查是否為完整 4 碼有效年份（鍵盤剛輸入第 1~3 碼如 0002-01-01 時，不觸發驗證也不清空）
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(selectedDate);
    if (!match) {
      setIsChecking(false);
      setDateFeedback(null);
      return;
    }

    const year = parseInt(match[1], 10);
    if (year < 2020) {
      setIsChecking(false);
      setDateFeedback(null);
      return;
    }

    // 3. 若早於 14 天後最早可訂日期，顯示提示但不清空（讓使用者可繼續修改）
    if (selectedDate < minDate) {
      setIsChecking(false);
      setDateFeedback({
        type: 'warning',
        text: `活動日期需為 14 天後（最早可預訂：${minDate}）`
      });
      return;
    }

    // 4. 完整有效日期再防抖核對 Firestore 產能
    setDateFeedback({ type: 'info', text: '正在核對當日可製作額度...' });
    debounceTimerRef.current = setTimeout(() => {
      runCapacityCheck(selectedDate, inputName, currentSeq);
    }, 350);
  };

  const handleOpenPicker = () => {
    const input = dateInputRef.current;
    if (!input) return;
    input.focus();
    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
      } catch {
        // 部分瀏覽器不允許程式呼叫 showPicker 時，維持 focus 即可
      }
    }
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      <h2 className="text-2xl font-bold text-darkWood mb-6 font-serif flex items-center gap-2">
        <span className="bg-amberRed/10 p-2 rounded-lg text-amberRed">01</span> 活動類型與日期
      </h2>

      <div>
        <label className="block text-sm font-medium text-darkWood mb-2">活動類型 *</label>
        <select
          name="eventType"
          required
          value={formData.eventType}
          onChange={handleEventTypeChange}
          className="w-full px-4 py-3 rounded-xl border border-warmWood/30 bg-pureWhite outline-none"
        >
          <option value="" disabled>請選擇活動類型</option>
          <option value="wedding">浪漫婚禮 / 喜宴</option>
          <option value="school">校園活動 / 園遊會</option>
          <option value="other">其他</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-darkWood mb-2 flex items-center justify-between gap-2">
          <span className="flex items-center">
            預計日期 * (需14天後)
            {isChecking && <span className="text-amberRed text-xs ml-3 animate-pulse">⏳ 核對額度中...</span>}
          </span>
          <span className="text-xs text-darkWood/55 font-normal">最早：{minDate}</span>
        </label>
        <div className="flex items-stretch gap-2">
          <input
            ref={dateInputRef}
            type="date"
            name={dateFieldName}
            required
            min={minDate}
            value={currentDateValue}
            onChange={handleDateChange}
            className="w-full px-4 py-3 rounded-xl border border-warmWood/30 bg-pureWhite outline-none focus:border-amberRed focus:ring-2 focus:ring-amberRed/15 transition-all"
          />
          <button
            type="button"
            onClick={handleOpenPicker}
            title="開啟日曆選擇日期"
            className="px-3.5 rounded-xl border border-warmWood/30 bg-creamBg hover:bg-warmWood/20 text-darkWood font-bold text-xs shrink-0 flex items-center gap-1.5 transition-colors"
          >
            <svg className="w-4 h-4 text-amberRed" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="hidden sm:inline">選日期</span>
          </button>
        </div>
        {dateFeedback && (
          <p
            className={`text-xs font-medium mt-2 pl-1 ${
              dateFeedback.type === 'warning'
                ? 'text-amberRed'
                : dateFeedback.type === 'success'
                  ? 'text-emerald-600'
                  : 'text-darkWood/60'
            }`}
          >
            {dateFeedback.text}
          </p>
        )}
      </div>
    </div>
  );
};

export default Step1Event;
