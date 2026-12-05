'use strict';

const crypto = require('crypto');

class MatrixSolsApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'MatrixSolsApiError';
    this.status = status;
    this.data = data;
  }
}

function canonicalizeJson(value) {
  if (Array.isArray(value)) {
    return '[' + value.map(canonicalizeJson).join(',') + ']';
  }
  if (value !== null && typeof value === 'object') {
    const sortedKeys = Object.keys(value).sort();
    return (
      '{' +
      sortedKeys
        .map((k) => JSON.stringify(k) + ':' + canonicalizeJson(value[k]))
        .join(',') +
      '}'
    );
  }
  return JSON.stringify(value);
}

/**
 * Node.js SDK for Matrix Sols - Payment Gateway Services (v2)
 * Supports both UPI Gateway and Web3 Crypto (USDT) Gateway.
 * Requires Node.js 18+.
 */
class MatrixSolsPaymentGatewayClient {
  constructor({
    clientId,
    clientSecret,
    baseUrl = 'https://matrixsols.in/api/v2/payment_gateway',
    timeoutMs = 30000,
  }) {
    if (!clientId) throw new Error('clientId is required');
    if (!clientSecret) throw new Error('clientSecret is required');

    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.timeoutMs = timeoutMs;
  }

  _signRequest(payload = {}) {
    const rawBody = canonicalizeJson(payload);
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const nonce = crypto.randomBytes(16).toString('hex');
    const message = `${rawBody}.${timestamp}.${nonce}`;
    const signature = crypto
      .createHmac('sha256', this.clientSecret)
      .update(message)
      .digest('hex');

    return {
      rawBody,
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Id': this.clientId,
        'X-Signature': signature,
        'X-Timestamp': timestamp,
        'X-Nonce': nonce,
      },
    };
  }

  async _post(endpoint, payload = {}) {
    const url = `${this.baseUrl}/${endpoint.replace(/^\/+/, '')}`;
    const { rawBody, headers } = this._signRequest(payload);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: rawBody,
        signal: controller.signal,
      });

      const text = await response.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { raw: text };
      }

      if (!response.ok) {
        throw new MatrixSolsApiError(
          data?.message || data?.error || `HTTP ${response.status} ${response.statusText}`,
          response.status,
          data
        );
      }

      return data;
    } catch (err) {
      if (err instanceof MatrixSolsApiError) throw err;
      if (err.name === 'AbortError') {
        throw new MatrixSolsApiError(`Request timed out after ${this.timeoutMs}ms`, 408);
      }
      throw new MatrixSolsApiError(err.message || 'Network request failed');
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Create a dynamic UPI payment link / QR order.
   */
  async createUpiOrder({ amount, redirectUrl, customerName, customerEmail, customerMobile }) {
    return this._post('create_upi_order', {
      amount: String(amount),
      redirect_url: redirectUrl,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_mobile: customerMobile,
    });
  }

  /**
   * Check the status of a UPI order.
   */
  async checkUpiOrderStatus(orderId) {
    if (!orderId) throw new Error('orderId is required');
    return this._post('check_upi_order_status', { order_id: String(orderId) });
  }

  /**
   * Create a Web3 Crypto (USDT) payment link order.
   */
  async createCryptoOrder({ amount, redirectUrl, customerName, customerEmail, customerMobile }) {
    return this._post('create_crypto_order', {
      amount: String(amount),
      redirect_url: redirectUrl,
      customer_name: customerName,
      customer_email: customerEmail,
      customer_mobile: customerMobile,
    });
  }

  /**
   * Check the status of a Crypto (USDT) order.
   */
  async checkCryptoOrderStatus(orderId) {
    if (!orderId) throw new Error('orderId is required');
    return this._post('check_crypto_order_status', { order_id: String(orderId) });
  }
}

module.exports = {
  MatrixSolsPaymentGatewayClient,
  MatrixSolsApiError,
  canonicalizeJson,
};
