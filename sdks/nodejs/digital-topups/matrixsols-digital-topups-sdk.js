'use strict';

const crypto = require('crypto');

/**
 * Custom error thrown when the Matrix Sols API returns a non-2xx response
 * or a network/request error occurs.
 */
class MatrixSolsApiError extends Error {
  /**
   * @param {string} message
   * @param {number} [status]
   * @param {any} [data]
   */
  constructor(message, status, data) {
    super(message);
    this.name = 'MatrixSolsApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Recursively sorts object keys alphabetically and returns a minified JSON string,
 * matching the Matrix Sols v2 canonical signing specification.
 *
 * @param {any} value
 * @returns {string}
 */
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
 * Node.js SDK for the Matrix Sols - Digital Topups API (v2).
 *
 * Requires Node.js 18+ (uses built-in `fetch` and `crypto`, zero external dependencies).
 */
class MatrixSolsDigitalTopupsClient {
  /**
   * @param {Object} config
   * @param {string} config.clientId - Your Matrix Sols Client ID
   * @param {string} config.clientSecret - Your Matrix Sols Client Secret
   * @param {string} [config.baseUrl='https://matrixsols.in/api/v2/digital_topups'] - API base URL
   * @param {number} [config.timeoutMs=30000] - Request timeout in milliseconds
   */
  constructor({
    clientId,
    clientSecret,
    baseUrl = 'https://matrixsols.in/api/v2/digital_topups',
    timeoutMs = 30000,
  }) {
    if (!clientId) throw new Error('clientId is required');
    if (!clientSecret) throw new Error('clientSecret is required');

    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.timeoutMs = timeoutMs;
  }

  /**
   * Generates HMAC-SHA256 authentication headers for a request payload.
   *
   * @param {Object} payload
   * @returns {{ headers: Record<string, string>, rawBody: string }}
   */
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

  /**
   * Sends a signed POST request to the specified endpoint.
   *
   * @param {string} endpoint
   * @param {Object} [payload={}]
   * @returns {Promise<any>}
   */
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
   * Query your current wallet balance.
   * Endpoint: POST /wallet_balance
   *
   * @returns {Promise<any>}
   */
  async getWalletBalance() {
    return this._post('wallet_balance', {});
  }

  /**
   * Retrieve the list of available products.
   * Endpoint: POST /products_list
   *
   * @param {Object} [params={}]
   * @param {string} [params.category] - Optional category filter (e.g. "Gaming")
   * @returns {Promise<any>}
   */
  async getProductsList(params = {}) {
    return this._post('products_list', params);
  }

  /**
   * Retrieve detailed information and items for a specific product.
   * Endpoint: POST /product_info
   *
   * @param {string} productId - Product ID (e.g. "1")
   * @returns {Promise<any>}
   */
  async getProductInfo(productId) {
    if (!productId) throw new Error('productId is required');
    return this._post('product_info', { product_id: String(productId) });
  }

  /**
   * Validate a player's User ID and Server before placing an order.
   * Endpoint: POST /check_id
   *
   * @param {Object} params
   * @param {string} params.productId - Product ID
   * @param {string} params.itemId - Item/Package ID
   * @param {string} params.userId - Player User ID
   * @param {string} [params.server] - Player Server/Zone (if required by the game)
   * @returns {Promise<any>}
   */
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

  /**
   * Submit a new digital topup order.
   * Endpoint: POST /create_order
   *
   * @param {Object} params
   * @param {string} params.productId - Product ID
   * @param {string} params.itemId - Item/Package ID
   * @param {string} params.userId - Player User ID
   * @param {string} [params.server] - Player Server/Zone (if required by the game)
   * @returns {Promise<any>}
   */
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

  /**
   * Check the status of an existing topup order.
   * Endpoint: POST /check_topup_order_status
   *
   * @param {string} orderId - Order ID (e.g. "MSDTTO260101010203AB04")
   * @returns {Promise<any>}
   */
  async checkOrderStatus(orderId) {
    if (!orderId) throw new Error('orderId is required');
    return this._post('check_topup_order_status', { order_id: String(orderId) });
  }
}

module.exports = {
  MatrixSolsDigitalTopupsClient,
  MatrixSolsApiError,
  canonicalizeJson,
};
