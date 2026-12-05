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
 * Node.js SDK for Matrix Sols - Smile Code Service API (v2).
 * Requires Node.js 18+.
 */
class MatrixSolsSmileCodeClient {
  constructor({
    clientId,
    clientSecret,
    baseUrl = 'https://matrixsols.in/api/v2/smilecode_service',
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

  async getWalletBalance() {
    return this._post('wallet_balance', {});
  }

  async getProductsList(params = {}) {
    return this._post('products_list', params);
  }

  async getProductInfo(productId) {
    if (!productId) throw new Error('productId is required');
    return this._post('product_info', { product_id: String(productId) });
  }

  async checkId({ productId, itemId, userId, server }) {
    if (!productId || !itemId || !userId) {
      throw new Error('productId, itemId, and userId are required');
    }
    const payload = {
      product_id: String(productId),
      item_id: String(itemId),
      user_id: String(userId),
    };
    if (server !== undefined && server !== null && server !== '') {
      payload.server = String(server);
    }
    return this._post('check_id', payload);
  }

  async createOrder({ productId, itemId, userId, server }) {
    if (!productId || !itemId || !userId) {
      throw new Error('productId, itemId, and userId are required');
    }
    const payload = {
      product_id: String(productId),
      item_id: String(itemId),
      user_id: String(userId),
    };
    if (server !== undefined && server !== null && server !== '') {
      payload.server = String(server);
    }
    return this._post('create_order', payload);
  }

  async checkOrderStatus(orderId) {
    if (!orderId) throw new Error('orderId is required');
    return this._post('check_topup_order_status', { order_id: String(orderId) });
  }
}

module.exports = {
  MatrixSolsSmileCodeClient,
  MatrixSolsApiError,
  canonicalizeJson,
};
