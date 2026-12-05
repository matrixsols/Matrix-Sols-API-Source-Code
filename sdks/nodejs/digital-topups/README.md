# Matrix Sols - Digital Topups API (v2) Node.js SDK

Official zero-dependency Node.js SDK for integrating with the [Matrix Sols](https://matrixsols.in) Digital Topups API (v2).

## Installation

```bash
npm install matrixsols-digital-topups-sdk
```

## Quick Start

```js
const { MatrixSolsDigitalTopupsClient } = require('matrixsols-digital-topups-sdk');

const client = new MatrixSolsDigitalTopupsClient({
  clientId: 'YOUR_CLIENT_ID',
  clientSecret: 'YOUR_CLIENT_SECRET',
});

async function main() {
  // 1. Check wallet balance
  const balance = await client.getWalletBalance();
  console.log(balance);

  // 2. List products
  const products = await client.getProductsList({ category: 'Gaming' });
  console.log(products);

  // 3. Get product details
  const info = await client.getProductInfo('1');
  console.log(info);

  // 4. Verify player ID
  const check = await client.checkId({
    productId: '1',
    itemId: '11',
    userId: '123456789',
    server: 'Asia',
  });
  console.log(check);

  // 5. Create topup order
  const order = await client.createOrder({
    productId: '1',
    itemId: '11',
    userId: '123456789',
    server: 'Asia',
  });
  console.log(order);

  // 6. Check order status
  const status = await client.checkOrderStatus(order.order_id);
  console.log(status);
}

main().catch(console.error);
```

## Links
- Website: https://matrixsols.in
- GitHub: https://github.com/matrixsols/MatrixsolsApisV2
