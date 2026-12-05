# Authentication & Request Signing (v2)

All **Matrix Sols v2 APIs** use per-request **HMAC-SHA256** signatures. No static bearer tokens are sent over the wire.

## Required Headers

| Header | Description |
| :--- | :--- |
| `Content-Type` | `application/json` |
| `X-Client-Id` | Your merchant Client ID |
| `X-Timestamp` | Current Unix timestamp in seconds (string) |
| `X-Nonce` | 16-byte random hex string (32 hex chars) |
| `X-Signature` | Hex-encoded `HMAC-SHA256(message, client_secret)` |

## Signing Formula

1. **Canonicalize the JSON body**: Recursively sort all object keys alphabetically and serialize with no whitespace (`{}` for empty body).
2. **Build the signing string**:
   ```text
   {canonical_json_body}.{timestamp}.{nonce}
   ```
3. **Sign with `client_secret`**:
   ```text
   X-Signature = HMAC_SHA256(key = client_secret, message = signing_string)
   ```

---

## Code Examples

<details>
<summary><b>Node.js (Built-in crypto)</b></summary>

```js
const crypto = require('crypto');

function canonicalize(val) {
  if (Array.isArray(val)) return '[' + val.map(canonicalize).join(',') + ']';
  if (val !== null && typeof val === 'object') {
    return '{' + Object.keys(val).sort().map(k => JSON.stringify(k) + ':' + canonicalize(val[k])).join(',') + '}';
  }
  return JSON.stringify(val);
}

function signRequest(clientId, clientSecret, payload = {}) {
  const body = canonicalize(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = crypto.randomBytes(16).toString('hex');
  const signature = crypto
    .createHmac('sha256', clientSecret)
    .update(`${body}.${timestamp}.${nonce}`)
    .digest('hex');

  return {
    'Content-Type': 'application/json',
    'X-Client-Id': clientId,
    'X-Timestamp': timestamp,
    'X-Nonce': nonce,
    'X-Signature': signature,
  };
}
```

</details>

<details>
<summary><b>PHP</b></summary>

```php
function canonicalize($val) {
    if (is_array($val)) {
        if (array_keys($val) === range(0, count($val) - 1)) {
            return '[' . implode(',', array_map('canonicalize', $val)) . ']';
        }
        ksort($val);
        $parts = [];
        foreach ($val as $k => $v) {
            $parts[] = json_encode((string)$k) . ':' . canonicalize($v);
        }
        return '{' . implode(',', $parts) . '}';
    }
    return json_encode($val);
}

$body = empty($payload) ? '{}' : canonicalize($payload);
$timestamp = (string)time();
$nonce = bin2hex(random_bytes(16));
$signature = hash_hmac('sha256', "$body.$timestamp.$nonce", $clientSecret);
```

</details>

<details>
<summary><b>Python</b></summary>

```python
import hashlib, hmac, json, os, time

def sign_request(client_id: str, client_secret: str, payload: dict | None = None) -> dict:
    body = json.dumps(payload or {}, sort_keys=True, separators=(',', ':'))
    timestamp = str(int(time.time()))
    nonce = os.urandom(16).hex()
    message = f"{body}.{timestamp}.{nonce}".encode()
    signature = hmac.new(client_secret.encode(), message, hashlib.sha256).hexdigest()

    return {
        "Content-Type": "application/json",
        "X-Client-Id": client_id,
        "X-Timestamp": timestamp,
        "X-Nonce": nonce,
        "X-Signature": signature,
    }
```

</details>
