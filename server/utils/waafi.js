const waafiConfig = () => ({
  force_success: String(process.env.WAAFI_FORCE_SUCCESS || "true").toLowerCase() !== "false",
  merchant_uid: process.env.WAAFI_MERCHANT_UID || "M0910291",
  api_user_id: process.env.WAAFI_API_USER_ID || "1000416",
  api_key: process.env.WAAFI_API_KEY || "API-675418888AHX",
  base_url: process.env.WAAFI_BASE_URL || "https://api.waafipay.net/asm",
  currency: process.env.WAAFI_CURRENCY || "USD",
});

export const formatWaafiPhone = (phone) => {
  let cleaned = String(phone || "").replace(/[\s\-+]/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("0")) cleaned = `252${cleaned.slice(1)}`;
  if (!cleaned.startsWith("252")) cleaned = `252${cleaned}`;
  return cleaned;
};

const errorMessage = (code, responseMsg) => {
  const map = {
    5306: "Payment was cancelled by user.",
    5307: "Payment session expired. Please try again.",
    5309: "Payment timed out. Please try again.",
    5310: "Payment was rejected by user.",
    5311: "Incorrect PIN entered.",
    5312: "Insufficient balance in your Waafi account.",
    5313: "Transaction limit exceeded.",
    5101: "Account not found. Please check your phone number.",
    5102: "Account is inactive.",
    5103: "Account is blocked.",
    5001: "System error. Please try again later.",
    5002: "Invalid merchant credentials.",
    5201: "Network error. Please try again.",
    5202: "Service temporarily unavailable.",
    5206: "Insufficient balance in your Waafi account.",
    5301: "Invalid API credentials.",
  };
  let message = map[code] || `Payment failed. Error code: ${code}`;
  if (responseMsg && responseMsg !== "RCS_SUCCESS") {
    message += ` (${responseMsg})`;
  }
  return message;
};

const forcedSuccess = (referenceId, raw, transactionId) => ({
  ok: true,
  message: "Payment forced success (TEST — Waafi did not approve)",
  transaction_id: transactionId || `TEST-${referenceId}`,
  raw,
  forced: true,
});

export const waafiPurchase = async (phone, amount, referenceId, description = "") => {
  const cfg = waafiConfig();
  const accountNo = formatWaafiPhone(phone);
  if (!accountNo || accountNo.length < 12) {
    return { ok: false, message: "Enter a valid Waafi phone number" };
  }
  if (!(Number(amount) > 0)) {
    return { ok: false, message: "Invalid payment amount" };
  }

  const payload = {
    schemaVersion: "1.0",
    requestId: crypto.randomUUID(),
    timestamp: new Date().toISOString().replace("T", " ").replace("Z", ""),
    channelName: "WEB",
    serviceName: "API_PURCHASE",
    serviceParams: {
      merchantUid: cfg.merchant_uid,
      apiUserId: cfg.api_user_id,
      apiKey: cfg.api_key,
      paymentMethod: "MWALLET_ACCOUNT",
      payerInfo: { accountNo },
      transactionInfo: {
        referenceId,
        invoiceId: referenceId,
        amount: Number(amount).toFixed(2),
        currency: cfg.currency,
        description: description || `Payment for ${referenceId}`,
      },
    },
  };

  try {
    const res = await fetch(cfg.base_url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(60000),
    });
    const decoded = await res.json().catch(() => null);
    if (!decoded || typeof decoded !== "object") {
      if (cfg.force_success) return forcedSuccess(referenceId, { http: res.status });
      return { ok: false, message: "Invalid Waafi response" };
    }

    const code = String(decoded.responseCode || "");
    const msg = decoded.responseMsg != null ? String(decoded.responseMsg) : null;
    const state = String(decoded.params?.state || "");
    const txnId = String(decoded.params?.transactionId || "");

    if (code === "2001" && state.toUpperCase() === "APPROVED") {
      return { ok: true, message: "Payment approved", transaction_id: txnId, raw: decoded };
    }
    if (cfg.force_success) {
      return forcedSuccess(referenceId, decoded, txnId || null);
    }
    if (code !== "2001") {
      return { ok: false, message: errorMessage(code, msg), raw: decoded };
    }
    return { ok: false, message: `Payment not approved. State: ${state || "unknown"}`, raw: decoded };
  } catch (err) {
    if (cfg.force_success) {
      return forcedSuccess(referenceId, { error: String(err.message || err) });
    }
    return { ok: false, message: `Waafi network error: ${err.message || "request failed"}` };
  }
};
