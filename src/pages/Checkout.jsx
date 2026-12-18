// src/pages/Checkout.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { products, getMinDate, initialFormData } from '../constants/data';
import useScrollFadeIn from '../hooks/useScrollFadeIn';
import CartSummary from '../components/CartSummary';
import Step1Event from '../components/checkout/Step1Event';
import Step2Location from '../components/checkout/Step2Location';
import Step3Contact from '../components/checkout/Step3Contact';
import Step4Confirm from '../components/checkout/Step4Confirm';
import { formatSpecificDetails } from '../utils/orderDetails';
import { fetchProductAvailability, normalizeProductAvailability } from '../utils/productAvailability';
import { postGasApi } from '../utils/gasApi';
import {
  calculateDeliveryFee,
  isEarlyMorningTime,
  normalizeTW
} from '../config/deliveryPricing';

const Checkout = ({
  cart,
  updateCart,
  handleQuantityChange,
  navigateTo,
  onOrderSuccess,
  setAlertMsg
}) => {
  useScrollFadeIn();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({ ...initialFormData });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingDate] = useState(false);
  const [isSameAsOrderer, setIsSameAsOrderer] = useState(false);
  const [productAvailability, setProductAvailability] = useState(() => normalizeProductAvailability());
  const [submitMsg, setSubmitMsg] = useState("系統正在處理您的訂單，請稍候...");

  useEffect(() => {
    let interval;
    if (isSubmitting) {
      const messages = [
        "正在將訂單安全地寫入資料庫中...",
        "正在為您生成專屬 PDF 訂單明細...",
        "就快完成了！請務必留在網頁上...",
        "正在準備發送確認通知...",
        "感謝您的耐心等待，正在進行最後確認..."
      ];
      let counter = 0;
      setSubmitMsg(messages[0]);

      interval = setInterval(() => {
        counter = (counter + 1) % messages.length;
        setSubmitMsg(messages[counter]);
      }, 2500);
    } else {
      setSubmitMsg("系統正在處理您的訂單，請稍候...");
    }
    return () => clearInterval(interval);
  }, [isSubmitting]);

  useEffect(() => {
    if (isSameAsOrderer && formData.eventType !== 'wedding') {
      setFormData(prev => ({
        ...prev,
        recipientName: prev.ordererName,
        recipientPhone: prev.ordererPhone
      }));
    }
  }, [isSameAsOrderer, formData.ordererName, formData.ordererPhone, formData.eventType]);

  useEffect(() => {
    if (formData.eventType === 'wedding') {
      setIsSameAsOrderer(false);
    }
  }, [formData.eventType]);

  useEffect(() => {
    let isMounted = true;

    fetchProductAvailability()
      .then((availability) => {
        if (isMounted) setProductAvailability(availability);
      })
      .catch((err) => {
        console.error('Failed to load product availability:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // 金額與運費試算器計算（v3：路線 B + 早班 +80 + 滿額折抵）
  // ==========================================
  const availableCart = Object.fromEntries(
    Object.entries(cart).filter(([id]) => productAvailability[String(id)] !== false)
  );
  const unavailableCartItems = Object.entries(cart)
    .filter(([id, qty]) => qty > 0 && productAvailability[String(id)] === false)
    .map(([id]) => products.find(product => product.id === parseInt(id, 10))?.name || `商品 ${id}`);
  const broomQty = availableCart[5] || 0;
  const candyQty = Object.entries(availableCart).reduce(
    (sum, [id, qty]) => (parseInt(id, 10) !== 5 ? sum + qty : sum),
    0
  );
  // 糖葫蘆商品小計（嚴格排除掃帚租金與押金，供滿額運費折抵門檻計算）
  const candySubtotal = Object.entries(availableCart).reduce((total, [id, qty]) => {
    if (parseInt(id, 10) === 5) return total;
    const product = products.find(p => p.id === parseInt(id, 10));
    return total + (product ? product.price * qty : 0);
  }, 0);

  const isPickup = formData.deliveryMethod === 'pickup';
  const isDedicatedVan = formData.deliveryMethod === 'dedicated_van';
  const selectedTime = formData.eventType === 'wedding' ? formData.weddingTime : formData.generalTime;
  const isEarlyMorning = isDedicatedVan && isEarlyMorningTime(selectedTime);

  const deliveryQuote = useMemo(() => {
    if (!isDedicatedVan || !formData.shippingCity || !formData.shippingDistrict) {
      return null;
    }
    return calculateDeliveryFee({
      city: formData.shippingCity,
      district: formData.shippingDistrict,
      customOtherArea: formData.customOtherArea,
      handlingId: formData.handlingOptionId || 'none',
      isEarlyMorning,
      goodsSubtotal: candySubtotal
    });
  }, [
    isDedicatedVan,
    formData.shippingCity,
    formData.shippingDistrict,
    formData.customOtherArea,
    formData.handlingOptionId,
    isEarlyMorning,
    candySubtotal
  ]);

  const isQuoteRequired = isDedicatedVan && deliveryQuote?.shippingStatus === 'quote_required';
  const shippingFee = isPickup
    ? 0
    : isDedicatedVan && deliveryQuote
      ? deliveryQuote.totalShippingFee
      : 0;

  const broomRent = broomQty * 200;
  const broomDeposit = broomQty * 1800;
  const subtotalBeforeShipping = candySubtotal + broomRent + broomDeposit;
  const totalPrice =
    isQuoteRequired || shippingFee === null
      ? subtotalBeforeShipping
      : subtotalBeforeShipping + shippingFee;

  const detailAddress = formData.eventType === 'wedding' ? formData.weddingAddress : formData.generalAddress;

  const composeFullAddress = () => {
    if (isPickup) return '需配合商家時間地點自取';
    const cleanDetail = String(detailAddress || '').trim();
    if (!deliveryQuote) return cleanDetail;

    if (deliveryQuote.isOther) {
      const customPrefix = String(deliveryQuote.customOtherArea || '').trim();
      if (!customPrefix) return cleanDetail;
      if (normalizeTW(cleanDetail).startsWith(normalizeTW(customPrefix))) {
        return cleanDetail;
      }
      return `${customPrefix}${cleanDetail}`;
    }

    const prefix = deliveryQuote.displayName;
    if (normalizeTW(cleanDetail).startsWith(normalizeTW(prefix))) {
      return cleanDetail;
    }
    return `${prefix}${cleanDetail}`;
  };

  const fullAddress = composeFullAddress();

  // ==========================================
  // 表單互動與配送狀態切換
  // ==========================================
  const handleFormChange = (e) => {
    let { name, value } = e.target;
    if (name === 'ordererPhone' || name === 'recipientPhone' || name === 'recipientPhone2') {
      value = value.replace(/\D/g, '');
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectDeliveryMethod = (method) => {
    if (method === 'pickup') {
      setFormData(prev => ({
        ...prev,
        deliveryMethod: 'pickup',
        deliveryCity: 'pickup',
        handlingOptionId: 'none',
        weddingTime: '',
        generalTime: '',
        weddingAddress: '',
        generalAddress: '',
        weddingLocation: '',
        generalLocation: ''
      }));
      return;
    }

    setFormData(prev => {
      const nextCity = prev.shippingCity || '新北市';
      const nextDistrict = prev.shippingDistrict || '板橋區';
      return {
        ...prev,
        deliveryMethod: 'dedicated_van',
        deliveryCity: nextCity,
        shippingCity: nextCity,
        shippingDistrict: nextDistrict,
        handlingOptionId: prev.handlingOptionId || 'none'
      };
    });
  };

  const handleSelectDistrict = (city, district) => {
    setFormData(prev => ({
      ...prev,
      deliveryMethod: 'dedicated_van',
      deliveryCity: city,
      shippingCity: city,
      shippingDistrict: district
    }));
  };

  const handleCustomOtherAreaChange = (value) => {
    setFormData(prev => ({ ...prev, customOtherArea: value }));
  };

  const handleSelectHandling = (handlingId) => {
    setFormData(prev => ({ ...prev, handlingOptionId: handlingId }));
  };

  const nextStep = async () => {
    if (currentStep === 1 && unavailableCartItems.length > 0) {
      setAlertMsg(`購物車內含已停售商品：${unavailableCartItems.join('、')}。請回商品頁重新選購。`);
      return;
    }

    if (currentStep === 1) {
      if (!formData.eventType || !(formData.weddingDate || formData.generalDate)) {
        setAlertMsg("請先選擇活動類型與日期。");
        return;
      }
      const selectedDate = formData.weddingDate || formData.generalDate;
      if (selectedDate < getMinDate()) {
        setAlertMsg(`日期需為 14 天後（最早：${getMinDate()}）。`);
        return;
      }
      if (candyQty === 0) {
        setAlertMsg("購物車目前是空的，請先選購商品！（最低起訂量為 50 支）");
        return;
      }
      if (candyQty < 50) {
        setAlertMsg(`總訂購量最低需達 50 支，目前僅 ${candyQty} 支。`);
        return;
      }
    }

    if (currentStep === 2) {
      if (!formData.deliveryMethod) {
        setAlertMsg("請先選擇配送方式（雙北專車配送或門市自取）。");
        return;
      }
      if (isDedicatedVan) {
        if (!formData.shippingCity || !formData.shippingDistrict || !deliveryQuote) {
          setAlertMsg("請選擇收件行政區。");
          return;
        }
        if (!selectedTime) {
          setAlertMsg("請選擇收貨時間。");
          return;
        }
        if (!(formData.eventType === 'wedding' ? formData.weddingLocation : formData.generalLocation)) {
          setAlertMsg("請填寫地點名稱。");
          return;
        }
        if (!String(detailAddress || '').trim()) {
          setAlertMsg("請填寫詳細地址。");
          return;
        }
      }
    }

    if (currentStep === 3) {
      const phoneRegex = /^[0-9]{10}$/;
      if (formData.eventType === 'wedding') {
        if (!formData.ordererName || !formData.ordererPhone || !formData.recipientName || !formData.recipientPhone || !formData.recipientName2 || !formData.recipientPhone2) {
          setAlertMsg("請完整填寫收貨資訊。");
          return;
        }
        if (!phoneRegex.test(formData.recipientPhone) || !phoneRegex.test(formData.recipientPhone2)) {
          setAlertMsg("手機號碼格式錯誤。");
          return;
        }
      } else {
        if (!formData.ordererName || !formData.ordererPhone || !formData.recipientName || !formData.recipientPhone) {
          setAlertMsg("請完整填寫聯絡資訊。");
          return;
        }
        if (!phoneRegex.test(formData.recipientPhone)) {
          setAlertMsg("收貨人電話格式錯誤。");
          return;
        }
      }
      if (!phoneRegex.test(formData.ordererPhone)) {
        setAlertMsg("訂購人電話格式錯誤。");
        return;
      }
      if (formData.ordererEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.ordererEmail)) {
        setAlertMsg("信箱格式錯誤。");
        return;
      }
    }

    setCurrentStep(prev => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (unavailableCartItems.length > 0) {
      setAlertMsg(`購物車內含已停售商品：${unavailableCartItems.join('、')}。請回商品頁重新選購。`);
      return;
    }

    setIsSubmitting(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const locationText = formData.eventType === 'wedding' ? formData.weddingLocation : formData.generalLocation;
    const finalEventTime = isPickup ? '需配合商家時間地點自取' : (selectedTime || '未提供');
    const specificDetails = formatSpecificDetails({
      isPickup,
      locationName: locationText,
      address: fullAddress
    });

    const payload = {
      orderDate: new Date().toLocaleDateString('zh-TW'),
      orderTime: new Date().toLocaleTimeString('zh-TW', { hour12: false }),
      orderNumber: `${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
      ordererName: formData.ordererName,
      ordererPhone: formData.ordererPhone,
      ordererEmail: formData.ordererEmail || '未提供',
      recipientName: formData.eventType === 'wedding' ? `${formData.recipientName} / ${formData.recipientName2}` : formData.recipientName,
      recipientPhone: formData.eventType === 'wedding' ? `${formData.recipientPhone} / ${formData.recipientPhone2}` : formData.recipientPhone,
      deliveryMethod: isPickup ? 'pickup' : 'dedicated_van',
      deliveryCity: isPickup ? '自取' : (deliveryQuote?.city || ''),
      shippingCity: isPickup ? '' : (deliveryQuote?.city || ''),
      shippingDistrict: isPickup ? '' : (deliveryQuote?.district || ''),
      customOtherArea: isPickup ? '' : (deliveryQuote?.customOtherArea || ''),
      shippingDisplayName: isPickup ? '門市自取' : (deliveryQuote?.displayName || ''),
      handlingOptionId: isPickup ? 'none' : (deliveryQuote?.handling?.id || 'none'),
      handlingTitle: isPickup ? '一樓／平面點交' : (deliveryQuote?.handling?.title || '一樓／平面點交'),
      handlingSummary: isPickup ? '一樓／平面點交（含）' : (deliveryQuote?.handling?.summary || '一樓／平面點交（含）'),
      isEarlyMorning: isPickup ? false : Boolean(deliveryQuote?.isEarlyMorning),
      earlyMorningFee: isPickup ? 0 : (deliveryQuote?.earlyMorningFee || 0),
      goodsSubtotal: candySubtotal,
      promoId: isPickup ? 'none' : (deliveryQuote?.promoId || 'none'),
      promoLabel: isPickup ? '未滿折抵門檻' : (deliveryQuote?.promoLabel || '未滿折抵門檻'),
      baseShippingFee: isPickup ? 0 : (deliveryQuote ? deliveryQuote.baseShippingFee : null),
      shippingDiscount: isPickup ? 0 : (deliveryQuote ? deliveryQuote.shippingDiscount : null),
      eligibleQuoteDiscount: isPickup ? 0 : (deliveryQuote?.eligibleQuoteDiscount || 0),
      discountedBaseFee: isPickup ? 0 : (deliveryQuote ? deliveryQuote.discountedBaseFee : null),
      handlingFee: isPickup ? 0 : (deliveryQuote?.handlingFee || 0),
      totalShippingFee: isPickup ? 0 : (deliveryQuote ? deliveryQuote.totalShippingFee : null),
      shippingFee: isPickup ? 0 : (deliveryQuote ? deliveryQuote.totalShippingFee : null),
      shippingStatus: isPickup ? 'pickup' : (deliveryQuote?.shippingStatus || 'quote_required'),
      isLargeAreaWarning: isPickup ? false : Boolean(deliveryQuote?.isLargeAreaWarning),
      eventType: formData.eventType === 'wedding' ? '浪漫婚禮 / 喜宴' : (formData.eventType === 'school' ? '校園活動 / 園遊會' : '其他'),
      eventDate: formData.weddingDate || formData.generalDate || '未提供',
      eventTime: finalEventTime,
      locationName: locationText || '',
      detailAddress: detailAddress || '',
      fullAddress: fullAddress || '',
      specificDetails,
      itemsList: Object.entries(availableCart)
        .filter(([id, q]) => parseInt(id, 10) !== 5 && q > 0)
        .map(([id, q]) => `- ${products.find(p => p.id === parseInt(id, 10)).name} x${q}`)
        .join('\n'),
      candyTotal: candySubtotal,
      broomRent,
      broomDeposit,
      totalAmount: totalPrice,
      notes: formData.notes || '未提供',
      cart: availableCart,
      pdfDownloadUrl: "",
      createdAt: new Date().getTime(),
      isModified: false
    };

    try {
      setSubmitMsg("正在建立訂單、產生 PDF 並同步報表...");

      const gasPayload = { ...payload, action: 'create_order' };
      let finalPdfUrl = "";
      let firestoreDocumentId = "";
      let verifiedPayload = payload;

      try {
        const result = await postGasApi(gasPayload);

        if (!['success', 'partial_success'].includes(result.status)) {
          throw new Error(result.message || "GAS did not finish order creation.");
        }

        finalPdfUrl = result.pdfDownloadUrl || "";
        firestoreDocumentId = result.firestoreDocumentId || "";
        if (result.verifiedOrder) {
          verifiedPayload = { ...payload, ...result.verifiedOrder, pdfDownloadUrl: finalPdfUrl };
        } else {
          verifiedPayload = { ...payload, pdfDownloadUrl: finalPdfUrl };
        }

        if (result.status === 'partial_success') {
          setAlertMsg([
            "訂單已成立，但部分後端服務暫時沒有完成。",
            "請不要重複送出訂單；Firestore 與 PDF 已保留這筆訂單。",
            `訂單編號：${payload.orderNumber}`,
            `技術訊息：${result.sheetError || result.notificationError || result.firestoreStatusError || 'GAS 未回傳詳細錯誤'}`
          ]);
        }
      } catch (gasError) {
        console.warn("GAS order creation failed:", gasError);
        throw gasError;
      }

      onOrderSuccess({
        payload: verifiedPayload,
        firestoreDocumentId,
        orderNumber: verifiedPayload.orderNumber,
        cart: { ...availableCart },
        candyQty,
        broomQty,
        candySubtotal: verifiedPayload.candyTotal,
        broomRent: verifiedPayload.broomRent,
        broomDeposit: verifiedPayload.broomDeposit,
        shippingFee: verifiedPayload.shippingFee,
        totalPrice: verifiedPayload.totalAmount,
        pdfDownloadUrl: finalPdfUrl
      });
    } catch (error) {
      setAlertMsg(["⚠️ 連線失敗", error.message]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {(isSubmitting || isCheckingDate) && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-darkWood/60 backdrop-blur-sm transition-opacity">
          <div className="bg-pureWhite p-8 md:p-10 rounded-3xl shadow-2xl flex flex-col items-center max-w-sm w-[90%] mx-auto text-center animate-[fadeIn_0.3s_ease-out]">
            <svg className="animate-spin h-14 w-14 text-amberRed mb-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            <h3 className="text-xl md:text-2xl font-bold text-darkWood mb-3 tracking-wider font-serif">
              {isCheckingDate ? "核對產能中" : "訂單處理中"}
            </h3>
            <p className="text-sm md:text-base text-darkWood/80 leading-relaxed font-medium min-h-[3rem]">
              {isCheckingDate ? "正在為您確認當日可製作額度..." : submitMsg}
            </p>
          </div>
        </div>
      )}

      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 pt-32 pb-16 fade-in-up">
        <div className="mb-6 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <button onClick={() => navigateTo('/list')} className="w-fit text-darkWood text-sm font-bold flex items-center gap-2 bg-pureWhite/60 px-4 py-2 rounded-full shadow-sm hover:bg-pureWhite transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg> 返回選購
          </button>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map(step => (
              <div key={step} className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${currentStep === step ? 'bg-amberRed text-white scale-110 shadow-md' : currentStep > step ? 'bg-emerald-500 text-white' : 'bg-warmWood/20 text-darkWood/40'}`}>
                {currentStep > step ? '✓' : step}
              </div>
            ))}
          </div>
        </div>

        <main className="flex flex-col lg:flex-row gap-8 items-start">
          <CartSummary
            cart={availableCart}
            updateCart={updateCart}
            handleQuantityChange={handleQuantityChange}
            navigateTo={navigateTo}
            candyQty={candyQty}
            broomQty={broomQty}
            candySubtotal={candySubtotal}
            broomRent={broomRent}
            broomDeposit={broomDeposit}
            deliveryMethod={formData.deliveryMethod}
            deliveryQuote={deliveryQuote}
            shippingFee={shippingFee}
            totalPrice={totalPrice}
          />

          <section className="w-full lg:w-7/12 bg-pureWhite/65 backdrop-blur-[12px] border border-pureWhite shadow-xl rounded-2xl p-6 md:p-8">
            {currentStep === 1 && (
              <Step1Event
                formData={formData}
                handleFormChange={handleFormChange}
                getMinDate={getMinDate}
                currentTotalQty={candyQty}
                setAlertMsg={setAlertMsg}
              />
            )}
            {currentStep === 2 && (
              <Step2Location
                formData={formData}
                handleFormChange={handleFormChange}
                onSelectDeliveryMethod={handleSelectDeliveryMethod}
                onSelectDistrict={handleSelectDistrict}
                onCustomOtherAreaChange={handleCustomOtherAreaChange}
                onSelectHandling={handleSelectHandling}
                deliveryQuote={deliveryQuote}
              />
            )}
            {currentStep === 3 && (
              <Step3Contact
                formData={formData}
                handleFormChange={handleFormChange}
                isSameAsOrderer={isSameAsOrderer}
                setIsSameAsOrderer={setIsSameAsOrderer}
              />
            )}
            {currentStep === 4 && (
              <Step4Confirm
                formData={formData}
                cart={availableCart}
                products={products}
                candyQty={candyQty}
                broomQty={broomQty}
                candySubtotal={candySubtotal}
                broomRent={broomRent}
                broomDeposit={broomDeposit}
                deliveryQuote={deliveryQuote}
                fullAddress={fullAddress}
                totalPrice={totalPrice}
              />
            )}

            <div className="mt-10 flex gap-4">
              {currentStep > 1 && (
                <button type="button" onClick={prevStep} disabled={isSubmitting || isCheckingDate} className="flex-1 py-4 px-6 rounded-xl font-bold border-2 border-warmWood/30 text-darkWood/60 hover:bg-creamBg transition-all">上一步</button>
              )}
              {currentStep < 4 ? (
                <button type="button" onClick={nextStep} disabled={isCheckingDate} className="flex-[2] bg-amberRed text-white py-4 px-6 rounded-xl font-bold shadow-lg hover:bg-darkWood transition-all flex items-center justify-center gap-2">
                  {isCheckingDate ? "核對中..." : "繼續下一步"}
                </button>
              ) : (
                <button type="button" onClick={handleSubmitOrder} disabled={isSubmitting || candyQty < 50} className="flex-[2] bg-emerald-600 text-white py-4 px-6 rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition-all">
                  {isQuoteRequired ? '確認並送出訂單（專人確認運費）' : '確認並送出訂單'}
                </button>
              )}
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default Checkout;
