<div align="center">

# Matrix Sols APIs & SDKs (v2)

**Official SDKs, Postman Collections, and Integration Guides for [Matrix Sols](https://matrixsols.in) Digital Topups, Gaming Credits, and Payment Gateways.**

[![npm version](https://img.shields.io/npm/v/matrixsols-digital-topups-sdk?color=cb3837&logo=npm)](https://www.npmjs.com/package/matrixsols-digital-topups-sdk)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-339933?logo=node.js)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Website](https://img.shields.io/badge/Website-matrixsols.in-0066ff)](https://matrixsols.in)

</div>

---

## Quick Start (Node.js)

Install the official zero-dependency Digital Topups SDK from npm:

```bash
npm install matrixsols-digital-topups-sdk
```

```js
const { MatrixSolsDigitalTopupsClient } = require('matrixsols-digital-topups-sdk');

const client = new MatrixSolsDigitalTopupsClient({
  clientId: 'YOUR_CLIENT_ID',
  clientSecret: 'YOUR_CLIENT_SECRET',
});

const balance = await client.getWalletBalance();
const order = await client.createOrder({
  productId: '1',
  itemId: '11',
  userId: '123456789',
  server: 'Asia',
});
```

---

## Repository Structure

| Directory | Contents |
| :--- | :--- |
| [`sdks/nodejs/digital-topups/`](sdks/nodejs/digital-topups/) | Official Node.js SDK (`matrixsols-digital-topups-sdk`) + unit tests |
| [`postman/`](postman/) | Postman collections & pre-request signing scripts |
| [`docs/`](docs/) | Authentication & HMAC-SHA256 signing guides |
| [`examples/`](examples/) | Ready-to-run integration snippets |

---

## Available APIs

| Service | Description | Docs / SDK |
| :--- | :--- | :--- |
| **Matrix Sols — Digital Topups API (v2)** | Wallet balance, product catalog, player ID check, order creation & status | [Node.js SDK](sdks/nodejs/digital-topups/) |
| **Matrix Sols — Smile.one Service API (v2)** | Dedicated Smile.one game topup, wallet balance, player validation & order status | [Node.js SDK](sdks/nodejs/smileone-service/) |
| **Matrix Sols — Smile Code Service API (v2)** | Dedicated Smile Code voucher & digital code fulfillment endpoints | [Node.js SDK](sdks/nodejs/smilecode-service/) |
| **Matrix Sols — Payment Gateway Services (v2)** | UPI Gateway & Web3 Crypto (USDT) Gateway endpoints for Matrix Sols merchants | [Node.js SDK](sdks/nodejs/payment-gateway/) |
| **Matrix Pay — Payment Gateway API (v2)** | Standalone Matrix Pay gateway for dynamic UPI orders & Crypto (USDT) payment links | [Postman](postman/) |

---

## Authentication

All v2 endpoints use per-request **HMAC-SHA256** signatures (`X-Client-Id`, `X-Timestamp`, `X-Nonce`, `X-Signature`).  
See [docs/AUTHENTICATION.md](docs/AUTHENTICATION.md) for Node.js, PHP, and Python examples.

---

## Links

- **Official Website:** [https://matrixsols.in](https://matrixsols.in)
- **npm Package:** [matrixsols-digital-topups-sdk](https://www.npmjs.com/package/matrixsols-digital-topups-sdk)
- **Postman Guide:** [postman/README.md](postman/README.md)
