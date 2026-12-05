# Matrix Sols — Postman Collections

Ready-to-use Postman collections for testing **Matrix Sols** APIs with automatic HMAC-SHA256 request signing.

## Setup

1. Open Postman and import any collection from [`postman/collections/`](collections/).
2. Create or select an Environment and set:
   - `client_id` — Your Matrix Sols Client ID
   - `client_secret` — Your Matrix Sols Client Secret
3. Send any request. The built-in **Pre-request Script** automatically generates `timestamp`, `nonce`, and `signature` headers.

For full API documentation and merchant onboarding, visit [matrixsols.in](https://matrixsols.in).
