'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const crypto = require('node:crypto');

const {
  MatrixSolsDigitalTopupsClient,
  MatrixSolsApiError,
  canonicalizeJson,
} = require('./matrixsols-digital-topups-sdk');

test('canonicalizeJson sorts keys recursively', () => {
  const input = { z: 1, a: { d: 4, b: 2 }, m: [3, { y: 9, x: 8 }] };
  assert.equal(canonicalizeJson(input), '{"a":{"b":2,"d":4},"m":[3,{"x":8,"y":9}],"z":1}');
});

test('constructor validates required credentials', () => {
  assert.throws(() => new MatrixSolsDigitalTopupsClient({ clientSecret: 's' }), /clientId is required/);
  assert.throws(() => new MatrixSolsDigitalTopupsClient({ clientId: 'c' }), /clientSecret is required/);
});

test('all 6 SDK endpoints send valid HMAC-SHA256 signatures and payloads', async () => {
  const clientId = 'mp_test_123';
  const clientSecret = 'sk_test_secret_456';
  const receivedRequests = [];

  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      receivedRequests.push({
        method: req.method,
        url: req.url,
        headers: req.headers,
        body,
      });

      // Verify HMAC-SHA256 signature on the server side
      const ts = req.headers['x-timestamp'];
      const nonce = req.headers['x-nonce'];
      const sig = req.headers['x-signature'];
      const expectedSig = crypto
        .createHmac('sha256', clientSecret)
        .update(`${body}.${ts}.${nonce}`)
        .digest('hex');

      assert.equal(req.headers['x-client-id'], clientId);
      assert.equal(req.headers['content-type'], 'application/json');
      assert.equal(sig, expectedSig);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, endpoint: req.url }));
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const client = new MatrixSolsDigitalTopupsClient({
      clientId,
      clientSecret,
      baseUrl: `http://127.0.0.1:${port}/api/v2/digital_topups`,
    });

    const r1 = await client.getWalletBalance();
    assert.equal(r1.endpoint, '/api/v2/digital_topups/wallet_balance');

    const r2 = await client.getProductsList({ category: 'Gaming' });
    assert.equal(r2.endpoint, '/api/v2/digital_topups/products_list');

    const r3 = await client.getProductInfo('1');
    assert.equal(r3.endpoint, '/api/v2/digital_topups/product_info');

    const r4 = await client.checkId({ productId: '1', itemId: '11', userId: '123456789', server: 'Asia' });
    assert.equal(r4.endpoint, '/api/v2/digital_topups/check_id');

    const r5 = await client.createOrder({ productId: '1', itemId: '11', userId: '123456789', server: 'Asia' });
    assert.equal(r5.endpoint, '/api/v2/digital_topups/create_order');

    const r6 = await client.checkOrderStatus('MSDTTO260101010203AB04');
    assert.equal(r6.endpoint, '/api/v2/digital_topups/check_topup_order_status');

    assert.equal(receivedRequests.length, 6);
    assert.equal(receivedRequests[0].body, '{}');
    assert.equal(receivedRequests[1].body, '{"category":"Gaming"}');
    assert.equal(receivedRequests[2].body, '{"product_id":"1"}');
    assert.equal(
      receivedRequests[3].body,
      '{"item_id":"11","product_id":"1","server":"Asia","user_id":"123456789"}'
    );
    assert.equal(
      receivedRequests[4].body,
      '{"item_id":"11","product_id":"1","server":"Asia","user_id":"123456789"}'
    );
    assert.equal(receivedRequests[5].body, '{"order_id":"MSDTTO260101010203AB04"}');
  } finally {
    server.close();
  }
});

test('throws MatrixSolsApiError on non-2xx HTTP responses', async () => {
  const server = http.createServer((req, res) => {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Invalid signature' }));
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const client = new MatrixSolsDigitalTopupsClient({
      clientId: 'c',
      clientSecret: 's',
      baseUrl: `http://127.0.0.1:${port}`,
    });

    await assert.rejects(
      () => client.getWalletBalance(),
      (err) => {
        assert.ok(err instanceof MatrixSolsApiError);
        assert.equal(err.status, 401);
        assert.equal(err.message, 'Invalid signature');
        return true;
      }
    );
  } finally {
    server.close();
  }
});
