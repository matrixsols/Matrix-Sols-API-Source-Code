# Matrix Sols — Payment Gateway Services (v2) Node.js SDK

Official zero-dependency Node.js SDK for [Matrix Sols](https://matrixsols.in) UPI & Web3 Crypto (USDT) Payment Gateway Services (v2).

## Usage

```js
const { MatrixSolsPaymentGatewayClient } = require('./matrixsols-payment-gateway-sdk');

const client = new MatrixSolsPaymentGatewayClient({
  clientId: 'YOUR_CLIENT_ID',
  clientSecret: 'YOUR_CLIENT_SECRET',
});

// Create UPI Order
const upi = await client.createUpiOrder({
  amount: '100.00',
  redirectUrl: 'https://example.com',
  customerName: 'John Doe',
  customerEmail: 'john@example.com',
  customerMobile: '9876543210',
});

// Check Crypto Order Status
const status = await client.checkCryptoOrderStatus('MSC202606041111111234');
```
