/**
 * ==========================================
 * 李伯伯糖葫蘆 - PDF 處理服務 (PdfService.gs)
 * ==========================================
 * 此檔案負責將訂單資料進行前置處理（計算數量、判斷地址與 v3 運費／折抵／早班狀態等），
 * 並將變數注入 HTML 模板 (PdfTemplate.html) 生成 PDF 檔案 (Blob)。
 */

const PdfService = {
  generateOrderPdfBlob: function(data) {
    const cart = data.cart || {};
    let itemsHtml = '';
    let candyQty = 0;
    let broomQty = 0;

    for (let id in cart) {
      if (cart[id] > 0 && id !== '5') {
        const product = PRODUCTS[id];
        if (product) {
          itemsHtml += `
            <tr>
              <td style="padding: 10px 8px; border-bottom: 1px solid #EEEEEE; color: #3E2723; font-weight: bold; font-size: 14px;">
                ${product.name} <span style="font-size: 12px; color: #888888; margin-left: 5px;">x ${cart[id]}</span>
              </td>
              <td style="padding: 10px 8px; border-bottom: 1px solid #EEEEEE; text-align: right; color: #3E2723; font-weight: bold; font-size: 14px;">
                NT$ ${(product.price * cart[id]).toLocaleString()}
              </td>
            </tr>
          `;
          candyQty += cart[id];
        }
      } else if (cart[id] > 0 && id === '5') {
        broomQty += cart[id];
      }
    }

    const isLocked =
      data.deliveryMethod === 'pickup' ||
      data.deliveryCity === '自取' ||
      data.deliveryCity === 'pickup';

    let fullAddress = data.fullAddress || data.deliveryCity || '';
    let locationName = data.locationName || '';

    if (data.specificDetails) {
      const lines = String(data.specificDetails).split('\n');

      const addrLine = lines.find(l => l.startsWith('地址：') || l.startsWith('取貨地址：'));
      if (addrLine) fullAddress = addrLine.replace(/^(地址：|取貨地址：)/, '').trim();

      const locLine = lines.find(l => l.startsWith('地點：'));
      if (locLine) locationName = locLine.replace(/^地點：/, '').trim();
    }

    if (isLocked && (!fullAddress || fullAddress === '自取' || fullAddress === 'pickup')) {
      fullAddress = '配合商家時間地點自取';
    }

    const isWedding = data.eventType === '浪漫婚禮 / 喜宴';
    const names = data.recipientName ? data.recipientName.split(' / ') : [];
    const phones = data.recipientPhone ? data.recipientPhone.split(' / ') : [];

    let recipientHtml = '';
    if (isWedding) {
      recipientHtml = `
        <tr><td class="label">收貨人 1</td><td class="value">${names[0] || '未提供'} <span style="font-size:12px; color:#666;">(${phones[0] || '未提供'})</span></td></tr>
        <tr><td class="label">收貨人 2</td><td class="value">${names[1] || '未提供'} <span style="font-size:12px; color:#666;">(${phones[1] || '未提供'})</span></td></tr>
      `;
    } else {
      recipientHtml = `<tr><td class="label">${isLocked ? '取貨人' : '收貨人'}</td><td class="value">${data.recipientName || '未提供'} <span style="font-size:12px; color:#666;">(${data.recipientPhone || '未提供'})</span></td></tr>`;
    }

    const notesHtml = data.notes ? String(data.notes).replace(/\n/g, '<br/>') : '無';
    const displayTime = data.orderTime ? data.orderTime.split(':').slice(0, 2).join(':') : '';

    const isQuoteRequired = !isLocked && isOrderQuoteRequiredServer(data);
    const isConfirmedShipping = !isLocked && data.shippingStatus === 'confirmed';
    const handlingFee = isLocked ? 0 : (Number(data.handlingFee) || 0);
    const earlyMorningFee = isLocked ? 0 : (Number(data.earlyMorningFee) || 0);
    const shippingDiscount = !isLocked && !isQuoteRequired ? (Number(data.shippingDiscount) || 0) : 0;
    const eligibleQuoteDiscount = !isLocked && isQuoteRequired ? (Number(data.eligibleQuoteDiscount) || 0) : 0;
    const numericShippingFee = isLocked ? 0 : (isQuoteRequired ? null : (Number(data.shippingFee) || 0));
    const hasStructuredFixedBreakdown =
      !isLocked &&
      !isQuoteRequired &&
      !isConfirmedShipping &&
      data.baseShippingFee !== undefined &&
      data.baseShippingFee !== null;

    const remoteExtras = [];
    if (earlyMorningFee > 0) remoteExtras.push(`早班 +NT$${earlyMorningFee}`);
    if (handlingFee > 0) remoteExtras.push(`搬運 +NT$${handlingFee} 起`);
    const remoteExtrasText = remoteExtras.join('、');

    let shippingAmountText = 'NT$ 0';
    let shippingSubNote = '';
    if (isLocked) {
      shippingAmountText = 'NT$ 0';
      shippingSubNote = '門市自取';
    } else if (isQuoteRequired) {
      shippingAmountText = '另行報價';
      const subParts = [];
      if (eligibleQuoteDiscount > 0) subParts.push(`報價確認後折 NT$${eligibleQuoteDiscount}`);
      if (remoteExtrasText) subParts.push(`另計：${remoteExtrasText}`);
      shippingSubNote = subParts.length > 0 ? subParts.join('｜') : '由專人與您聯繫提供正式報價';
    } else if (isConfirmedShipping) {
      shippingAmountText = `NT$ ${numericShippingFee.toLocaleString()}`;
      shippingSubNote = '專人已確認運費';
    } else {
      shippingAmountText = handlingFee > 0
        ? `NT$ ${numericShippingFee.toLocaleString()} 起`
        : (numericShippingFee === 0 && shippingDiscount > 0 ? 'NT$ 0（免運）' : `NT$ ${numericShippingFee.toLocaleString()}`);
      const subParts = [];
      if (shippingDiscount > 0) subParts.push(`已折 NT$${shippingDiscount}`);
      if (earlyMorningFee > 0) subParts.push(`含早班 +NT$${earlyMorningFee}`);
      if (handlingFee > 0) subParts.push(`含預估搬運 +NT$${handlingFee} 起`);
      shippingSubNote = subParts.join('｜');
    }

    const totalAmountNum = Number(data.totalAmount) || 0;
    const totalAmountText = isQuoteRequired
      ? `NT$ ${totalAmountNum.toLocaleString()} ＋ 運費另報`
      : (!isLocked && !isConfirmedShipping && handlingFee > 0)
        ? `NT$ ${totalAmountNum.toLocaleString()} 起`
        : `NT$ ${totalAmountNum.toLocaleString()}`;

    const template = HtmlService.createTemplateFromFile('PdfTemplate');
    template.data = data;
    template.candyQty = candyQty;
    template.broomQty = broomQty;
    template.itemsHtml = itemsHtml;
    template.isLocked = isLocked;
    template.isQuoteRequired = isQuoteRequired;
    template.isConfirmedShipping = isConfirmedShipping;
    template.isLargeAreaWarning = !isLocked && data.isLargeAreaWarning === true;
    template.hasStructuredFixedBreakdown = hasStructuredFixedBreakdown;
    template.originDisplay = typeof DELIVERY_ORIGIN_DISPLAY !== 'undefined' ? DELIVERY_ORIGIN_DISPLAY : '新北市三重區';
    template.shippingDisplayName = data.shippingDisplayName || '';
    template.handlingTitle = data.handlingTitle || '';
    template.handlingSummary = data.handlingSummary || '';
    template.handlingFee = handlingFee;
    template.earlyMorningFee = earlyMorningFee;
    template.shippingDiscount = shippingDiscount;
    template.eligibleQuoteDiscount = eligibleQuoteDiscount;
    template.promoLabel = data.promoLabel || '';
    template.baseShippingFee = data.baseShippingFee;
    template.remoteExtrasText = remoteExtrasText;
    template.shippingAmountText = shippingAmountText;
    template.shippingSubNote = shippingSubNote;
    template.totalAmountText = totalAmountText;
    template.fullAddress = fullAddress;
    template.locationName = locationName;
    template.recipientHtml = recipientHtml;
    template.notesHtml = notesHtml;
    template.displayTime = displayTime;

    const htmlOutput = template.evaluate();
    const blob = htmlOutput.getAs('application/pdf');
    blob.setName(`李伯伯糖葫蘆_訂單明細_${data.orderNumber}.pdf`);

    return blob;
  }
};
