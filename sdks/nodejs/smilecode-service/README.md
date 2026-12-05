# Matrix Sols — Smile Code Service API (v2) Node.js SDK

Official zero-dependency Node.js SDK for [Matrix Sols](https://matrixsols.in) Smile Code Service API (v2).

## Usage

```js
const { MatrixSolsSmileCodeClient } = require('./matrixsols-smilecode-service-sdk');

const client = new MatrixSolsSmileCodeClient({
  clientId: 'YOUR_CLIENT_ID',
  clientSecret: 'YOUR_CLIENT_SECRET',
});

const balance = await client.getWalletBalance();
const info = await client.getProductInfo('80');
```
