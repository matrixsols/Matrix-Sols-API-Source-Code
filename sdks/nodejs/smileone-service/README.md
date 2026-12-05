# Matrix Sols — Smile.one Service API (v2) Node.js SDK

Official zero-dependency Node.js SDK for [Matrix Sols](https://matrixsols.in) Smile.one Service API (v2).

## Usage

```js
const { MatrixSolsSmileOneClient } = require('./matrixsols-smileone-service-sdk');

const client = new MatrixSolsSmileOneClient({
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
