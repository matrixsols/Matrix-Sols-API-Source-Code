'use strict';

// Install via: npm install matrixsols-digital-topups-sdk
const { MatrixSolsDigitalTopupsClient } = require('../../sdks/nodejs/digital-topups/matrixsols-digital-topups-sdk');

const client = new MatrixSolsDigitalTopupsClient({
  clientId: process.env.MATRIXSOLS_CLIENT_ID || 'YOUR_CLIENT_ID',
  clientSecret: process.env.MATRIXSOLS_CLIENT_SECRET || 'YOUR_CLIENT_SECRET',
});

async function main() {
  // 1. Check wallet balance
  const balance = await client.getWalletBalance();
  console.log('Wallet Balance:', balance);

  // 2. List gaming products
  const products = await client.getProductsList({ category: 'Gaming' });
  console.log('Products:', products);

  // 3. Validate player ID before ordering
  const player = await client.checkId({
    productId: '1',
    itemId: '11',
    userId: '123456789',
    server: 'Asia',
  });
  console.log('Player Check:', player);
}

main().catch((err) => {
  console.error('API Error:', err.status, err.message, err.data);
});
