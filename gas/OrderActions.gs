function handleResendPdf(data) {
  const resendLock = LockService.getScriptLock();
  try {
    resendLock.waitLock(10000);

    if (!data.email) {
      return jsonResponse({ status: 'error', message: '缺少收件人 Email。' });
    }
    if (!data.orderNumber) {
      return jsonResponse({ status: 'error', message: '缺少訂單編號。' });
    }

    let file = findOrderPdfFile(data);
    let blob;
    let directUrl = data.pdfDownloadUrl || data.pdfUrl || "";

    if (file) {
      blob = file.getBlob().setName(`李伯伯糖葫蘆_訂單明細_${data.orderNumber}.pdf`);
      directUrl = formatDrivePdfViewUrl(directUrl || file.getId());
    } else {
      if (!data.cart) {
        return jsonResponse({
          status: 'error',
          message: `找不到訂單 ${data.orderNumber} 的 PDF 檔案，且缺少訂單明細，無法重新產生 PDF。`
        });
      }

      blob = PdfService.generateOrderPdfBlob(data);
      const createdPdf = createOrderPdfFile(blob);
      directUrl = createdPdf.url;
    }

    const customerMsg = `親愛的顧客您好：\n\n這是「李伯伯糖葫蘆」補發的訂單明細。\n訂單編號：${data.orderNumber}\n\n附件為您的訂單 PDF 檔，請查收。\n\n李伯伯糖葫蘆 敬上`;
    MailApp.sendEmail({
      to: data.email,
      subject: `【明細補發】李伯伯糖葫蘆 - 訂單編號 ${data.orderNumber}`,
      body: customerMsg,
      attachments: [blob]
    });

    dispatchAdminNotification('resendPdf', `訂單 PDF 已補寄。\n訂單編號：${data.orderNumber}\n收件 Email：${data.email}`, {
      subject: `【系統通知】訂單 PDF 已補寄 - 編號 ${data.orderNumber}`
    });

    return jsonResponse({ status: 'success', pdfDownloadUrl: directUrl });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.toString() });
  } finally {
    try {
      resendLock.releaseLock();
    } catch (lockErr) {
      Logger.log("Unable to release resend lock: " + lockErr.toString());
    }
  }
}

function handleUpdatePdf(data) {
  try {
    const updatedData = Object.assign({}, data);

    const isPickup =
      updatedData.deliveryMethod === 'pickup' ||
      updatedData.deliveryCity === '自取' ||
      updatedData.deliveryCity === 'pickup';

    if (!isPickup && updatedData.confirmedShippingFee !== undefined && updatedData.confirmedShippingFee !== null && updatedData.confirmedShippingFee !== '') {
      const parsedFee = Number(updatedData.confirmedShippingFee);
      if (!isNaN(parsedFee) && parsedFee >= 0) {
        updatedData.confirmedShippingFee = parsedFee;
        updatedData.shippingFee = parsedFee;
        updatedData.totalShippingFee = parsedFee;
        updatedData.shippingStatus = 'confirmed';
        const baseSubtotal =
          (Number(updatedData.candyTotal) || 0) +
          (Number(updatedData.broomRent) || 0) +
          (Number(updatedData.broomDeposit) || 0);
        updatedData.totalAmount = baseSubtotal + parsedFee;
      }
    }

    const pdfBlob = PdfService.generateOrderPdfBlob(updatedData);
    trashOrderPdfFiles(updatedData.orderNumber);
    const createdPdf = createOrderPdfFile(pdfBlob);
    const directUrl = createdPdf.url;
    updatedData.pdfDownloadUrl = directUrl;

    let sheetSynced = false;
    let sheetError = '';
    try {
      const sheetResult = upsertOrderReportRow(updatedData, directUrl);
      sheetSynced = sheetResult.synced;
    } catch (sheetErr) {
      sheetError = sheetErr.toString();
      Logger.log("Order report sync failed on update_pdf for " + updatedData.orderNumber + ": " + sheetError);
    }

    if (updatedData.ordererEmail && updatedData.ordererEmail !== '未提供') {
      const modifyMsg = `親愛的顧客您好：\n\n您的訂單（編號：${updatedData.orderNumber}）資訊已由管理員完成修改。\n修改內容可能包含活動日期、時間、配送地點、運費報價或備註。\n附件為更新後的訂單明細 PDF，請您重新查收。如有任何疑問，歡迎聯繫 LINE 客服。\n\n李伯伯糖葫蘆 敬上`;

      MailApp.sendEmail({
        to: updatedData.ordererEmail,
        subject: `【訂單修改】李伯伯糖葫蘆 - 訂單編號 ${updatedData.orderNumber}`,
        body: modifyMsg,
        attachments: [pdfBlob]
      });
    }

    const shippingSummaryLine = isOrderQuoteRequiredServer(updatedData)
      ? '運費：另行報價（待確認）'
      : `運費：NT$${(Number(updatedData.shippingFee) || 0).toLocaleString()}`;

    dispatchAdminNotification('orderUpdated', `訂單已由管理員修改並重產 PDF。\n訂單編號：${updatedData.orderNumber}\n活動日期：${updatedData.eventDate || ''} ${updatedData.eventTime || ''}\n${shippingSummaryLine}\n報表同步：${sheetSynced ? '成功' : '失敗'}`, {
      subject: `【系統通知】訂單已修改 - 編號 ${updatedData.orderNumber}`,
      attachments: [pdfBlob]
    });

    return jsonResponse({
      status: 'success',
      pdfDownloadUrl: directUrl,
      sheetSynced: sheetSynced,
      sheetError: sheetError,
      shippingFee: updatedData.shippingFee,
      totalAmount: updatedData.totalAmount,
      shippingStatus: updatedData.shippingStatus
    });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.toString() });
  }
}

function handleMarkOrderDeleted(data) {
  const deleteLock = LockService.getScriptLock();
  try {
    deleteLock.waitLock(10000);
    const result = markOrderReportRowDeleted(data);
    dispatchAdminNotification('orderDeleted', `訂單已由管理員刪除。\n訂單編號：${data.orderNumber || ''}`, {
      subject: `【系統通知】訂單已刪除 - 編號 ${data.orderNumber || ''}`
    });
    return jsonResponse({ status: 'success', ...result });
  } catch (err) {
    return jsonResponse({ status: 'error', message: err.toString() });
  } finally {
    try {
      deleteLock.releaseLock();
    } catch (lockErr) {
      Logger.log("Unable to release delete lock: " + lockErr.toString());
    }
  }
}

function handleCreateOrder(data) {
  const orderLock = LockService.getScriptLock();
  const orderNumber = data && data.orderNumber ? data.orderNumber : 'unknown';
  try {
    Logger.log("create_order start: " + orderNumber);
    orderLock.waitLock(10000);

    // 強制以後端重算商品金額與運費，絕不信任前端傳入金額
    const verifiedData = applyVerifiedPricingForCreateOrder(data);

    Logger.log("create_order generate_pdf: " + orderNumber);
    const pdfBlob = PdfService.generateOrderPdfBlob(verifiedData);
    Logger.log("create_order save_pdf_to_drive: " + orderNumber);
    const createdPdf = createOrderPdfFile(pdfBlob);
    const directUrl = createdPdf.url;

    const orderData = Object.assign({}, verifiedData, {
      action: undefined,
      idToken: undefined,
      pdfDownloadUrl: directUrl,
      sheetSynced: false,
      sheetSyncError: '',
      notificationSent: false,
      notificationError: '',
      isModified: verifiedData.isModified === true,
      createdAt: Number(verifiedData.createdAt) || new Date().getTime()
    });
    Logger.log("create_order create_firestore_order: " + orderNumber);
    const firestoreDocument = createFirestoreOrder(orderData);
    verifiedData.firestoreDocumentId = firestoreDocument.id;
    verifiedData.firestoreId = firestoreDocument.id;
    verifiedData.pdfDownloadUrl = directUrl;
    verifiedData.createdAt = orderData.createdAt;

    let sheetSynced = false;
    let sheetError = "";
    let sheetUrl = "";
    try {
      Logger.log("create_order sync_sheet: " + orderNumber);
      const sheetResult = upsertOrderReportRow(verifiedData, directUrl);
      sheetSynced = sheetResult.synced;
      sheetUrl = sheetResult.spreadsheetUrl;
    } catch (sheetErr) {
      sheetError = sheetErr.toString();
      Logger.log("Order report sync failed for " + verifiedData.orderNumber + ": " + sheetError);
      dispatchAdminNotification('sheetSyncFailed', `訂單報表同步失敗。\n訂單編號：${verifiedData.orderNumber}\n錯誤：${sheetError}`, {
        subject: `【系統警示】訂單報表同步失敗 - 編號 ${verifiedData.orderNumber}`
      });
    }

    let firestoreStatusError = "";
    try {
      Logger.log("create_order update_firestore_sheet_status: " + orderNumber);
      updateFirestoreOrder(firestoreDocument.id, {
        sheetSynced: sheetSynced,
        sheetSyncError: sheetError
      });
    } catch (firestoreUpdateErr) {
      firestoreStatusError = firestoreUpdateErr.toString();
      Logger.log("Firestore sheet status update failed for " + verifiedData.orderNumber + ": " + firestoreStatusError);
    }

    let notificationError = "";
    try {
      Logger.log("create_order send_notifications: " + orderNumber);
      const isQuoteRequired = isOrderQuoteRequiredServer(verifiedData);
      const shippingNoticeLines = [];
      if (verifiedData.deliveryMethod === 'pickup') {
        shippingNoticeLines.push('配送方式：門市自取');
      } else {
        shippingNoticeLines.push(`配送區域：${verifiedData.shippingDisplayName || verifiedData.deliveryCity || ''}`);
        shippingNoticeLines.push(`搬運方式：${verifiedData.handlingSummary || '一樓／平面點交（含）'}`);
        if (verifiedData.earlyMorningFee > 0) {
          shippingNoticeLines.push(`到貨時段：指定 09:30（含）前到貨（+NT$${verifiedData.earlyMorningFee}）`);
        }
        if (isQuoteRequired) {
          const extras = [];
          if (verifiedData.earlyMorningFee > 0) extras.push(`早班 +NT$${verifiedData.earlyMorningFee}`);
          if (verifiedData.handlingFee > 0) extras.push(`搬運 +NT$${verifiedData.handlingFee} 起`);
          const discountNote = verifiedData.eligibleQuoteDiscount > 0
            ? `｜符合滿額折 NT$${verifiedData.eligibleQuoteDiscount} 資格`
            : '';
          shippingNoticeLines.push(
            `運費狀態：另行報價（待確認${discountNote}${extras.length > 0 ? '｜另計：' + extras.join('、') : ''}）`
          );
        } else {
          const discountNote = verifiedData.shippingDiscount > 0
            ? `（已折 NT$${verifiedData.shippingDiscount}）`
            : '';
          shippingNoticeLines.push(
            verifiedData.handlingFee > 0
              ? `預估運費：NT$${verifiedData.shippingFee} 起${discountNote}`
              : (verifiedData.shippingFee === 0 && verifiedData.shippingDiscount > 0
                  ? `單趟運費：NT$0（免運${discountNote}）`
                  : `單趟運費：NT$${verifiedData.shippingFee}${discountNote}`)
          );
        }
        if (verifiedData.isLargeAreaWarning) {
          shippingNoticeLines.push('⚠️ 大範圍區域提醒：派車前請覆核是否位於山區／靠海／邊界');
        }
      }

      const messageContent = `🍡【新訂單通知】\n編號：${verifiedData.orderNumber}\n訂購人：${verifiedData.ordererName}\n活動日：${verifiedData.eventDate} ${verifiedData.eventTime}\n${shippingNoticeLines.join('\n')}\n報表同步：${sheetSynced ? '成功' : '失敗'}\n[PDF連結]：\n${directUrl}`;
      sendMerchantNotification(messageContent, {
        subject: `【系統通知】收到新訂單 - 編號 ${verifiedData.orderNumber}${isQuoteRequired ? '（運費待報價）' : ''}`,
        attachments: [pdfBlob]
      });

      if (verifiedData.ordererEmail && verifiedData.ordererEmail !== '未提供') {
        const quoteDiscountLine =
          isQuoteRequired && verifiedData.eligibleQuoteDiscount > 0
            ? `（本筆符合滿額運費折抵資格，將於報價確認基本運費後扣除 NT$${verifiedData.eligibleQuoteDiscount}，下限 NT$0）`
            : '';
        const quoteExtraNote = isQuoteRequired
          ? `\n※ 本筆訂單之專車運費為「另行報價」，將於確認完整地址與即時車況後，由專人與您聯繫提供正式運費報價${quoteDiscountLine}。\n`
          : '';
        const customerContent = `親愛的顧客您好：\n\n感謝您預約「李伯伯糖葫蘆」！我們已收到您的訂單（編號：${verifiedData.orderNumber}）。\n附件為您的訂單明細 PDF 檔，請您核對內容是否正確。${quoteExtraNote}\n請務必加入 LINE 官方帳號留言，後續我們將由專人與您聯繫確認細節。若有任何疑問，歡迎隨時聯繫 LINE 官方帳號。\n期待在您的活動現場為您服務！\n\n李伯伯糖葫蘆 敬上`;

        MailApp.sendEmail({
          to: verifiedData.ordererEmail,
          subject: `【訂單明細】李伯伯糖葫蘆 - 訂單編號 ${verifiedData.orderNumber}`,
          body: customerContent,
          attachments: [pdfBlob]
        });
      }
    } catch (notifyErr) {
      notificationError = notifyErr.toString();
      Logger.log("Order notification failed for " + verifiedData.orderNumber + ": " + notificationError);
    }

    try {
      Logger.log("create_order update_firestore_notification_status: " + orderNumber);
      updateFirestoreOrder(firestoreDocument.id, {
        notificationSent: notificationError === '',
        notificationError: notificationError
      });
    } catch (firestoreNotifyUpdateErr) {
      firestoreStatusError = [firestoreStatusError, firestoreNotifyUpdateErr.toString()]
        .filter(Boolean)
        .join(' | ');
      Logger.log("Firestore notification status update failed for " + verifiedData.orderNumber + ": " + firestoreNotifyUpdateErr.toString());
    }

    Logger.log("create_order done: " + orderNumber);
    return jsonResponse({
      status: sheetSynced && !notificationError && !firestoreStatusError ? 'success' : 'partial_success',
      firestoreDocumentId: firestoreDocument.id,
      pdfDownloadUrl: directUrl,
      verifiedOrder: {
        deliveryMethod: verifiedData.deliveryMethod,
        deliveryCity: verifiedData.deliveryCity,
        shippingCity: verifiedData.shippingCity,
        shippingDistrict: verifiedData.shippingDistrict,
        customOtherArea: verifiedData.customOtherArea,
        shippingDisplayName: verifiedData.shippingDisplayName,
        handlingOptionId: verifiedData.handlingOptionId,
        handlingTitle: verifiedData.handlingTitle,
        handlingSummary: verifiedData.handlingSummary,
        isEarlyMorning: verifiedData.isEarlyMorning,
        earlyMorningFee: verifiedData.earlyMorningFee,
        goodsSubtotal: verifiedData.goodsSubtotal,
        promoId: verifiedData.promoId,
        promoLabel: verifiedData.promoLabel,
        baseShippingFee: verifiedData.baseShippingFee,
        shippingDiscount: verifiedData.shippingDiscount,
        eligibleQuoteDiscount: verifiedData.eligibleQuoteDiscount,
        discountedBaseFee: verifiedData.discountedBaseFee,
        handlingFee: verifiedData.handlingFee,
        totalShippingFee: verifiedData.totalShippingFee,
        shippingFee: verifiedData.shippingFee,
        shippingStatus: verifiedData.shippingStatus,
        isLargeAreaWarning: verifiedData.isLargeAreaWarning,
        candyTotal: verifiedData.candyTotal,
        broomRent: verifiedData.broomRent,
        broomDeposit: verifiedData.broomDeposit,
        totalAmount: verifiedData.totalAmount
      },
      sheetSynced: sheetSynced,
      sheetError: sheetError,
      sheetUrl: sheetUrl,
      notificationSent: notificationError === '',
      notificationError: notificationError,
      firestoreStatusError: firestoreStatusError
    });
  } finally {
    try {
      orderLock.releaseLock();
    } catch (lockErr) {
      Logger.log("Unable to release order lock: " + lockErr.toString());
    }
  }
}
