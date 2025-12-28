# SpazaSafe API Communication Guide for Dreamflow

> **Complete technical specification for replicating SpazaSafe's hybrid offline/online architecture**

---

## 🏗️ Architecture Overview

SpazaSafe uses a **LOCAL-FIRST** architecture:
1. **Offline-capable** - Works without internet using local SQLite database
2. **Syncs when online** - Uploads pending data to cloud automatically
3. **JWT authentication** - Bearer tokens for authenticated requests

```
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────┐
│   React Native App  │────▶│  FastAPI Backend    │────▶│     Supabase        │
│   (Expo + SQLite)   │     │  (Python + CLIP)    │     │  (PostgreSQL)       │
└─────────────────────┘     └─────────────────────┘     └─────────────────────┘
         │                           │
         ▼                           ▼
   Local SQLite DB              ngrok tunnel
   (spazasafe.db)           (HTTPS endpoint)
```

---

## 🌐 API BASE URL

```
BASE_URL = "https://liftable-milly-actinally.ngrok-free.dev"
```

**All endpoints use this base URL.**

---

## 🔐 AUTHENTICATION

### 1. User Registration
**Endpoint:** `POST /auth/register`

**Request:**
```json
{
  "username": "string (3-50 chars, lowercase, alphanumeric with _ and -)",
  "email": "valid@email.com",
  "phone": "+27123456789 (optional, 10-15 digits)",
  "password": "string (min 8 chars)"
}
```

**Response (Success 200):**
```json
{
  "user_id": "uuid-string",
  "username": "johndoe",
  "message": "Registration successful. Welcome to SpazaSafe!"
}
```

**Response (Error 409):**
```json
{
  "detail": "Username already taken"
}
```

---

### 2. User Login
**Endpoint:** `POST /auth/user-login`

**Request:**
```json
{
  "username": "johndoe",
  "password": "password123"
}
```

**Response (Success 200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 86400,
  "user_id": "uuid-string",
  "username": "johndoe"
}
```

**Response (Error 401):**
```json
{
  "detail": "Invalid username or password"
}
```

---

### 3. Authenticated Requests
**All protected endpoints require Bearer token:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Token expires in 24 hours.** On 401 response, app should logout user.

---

## 📱 PRODUCT VERIFICATION

### Main Verification Endpoint
**Endpoint:** `POST /verify`

**Request:**
- Content-Type: `multipart/form-data`
- Authentication: **Required** (Bearer token)

| Field | Type | Description |
|-------|------|-------------|
| `barcode` | string | Product barcode (8-20 digits) |
| `image` | file | Product photo (JPEG, max 5MB) |

**cURL Example:**
```bash
curl -X POST "${BASE_URL}/verify" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Accept: application/json" \
  -F "barcode=6001001525251" \
  -F "image=@product_photo.jpg"
```

**Response (Success - Product Found):**
```json
{
  "request_id": "abc123-def456-...",
  "status": "completed",
  "ui": {
    "title": "✅ LIKELY AUTHENTIC",
    "message": "Visual analysis shows strong similarity to the registered manufacturer reference.",
    "color": "#34C759",
    "steps": [
      "🛒 Product appears to match registered reference",
      "📅 Check expiration date",
      "🔒 Inspect packaging seal"
    ]
  },
  "data": {
    "confidence": 0.85,
    "scores": {
      "structure": 0.88,
      "geometry": 0.82,
      "color": 0.79
    },
    "analysis": {
      "structure_assessment": "strong",
      "geometry_assessment": "strong", 
      "color_assessment": "strong",
      "flags": []
    }
  },
  "image_quality": {
    "width": 1920,
    "height": 1080,
    "blur_score": 245.5,
    "is_acceptable": true,
    "issues": []
  },
  "master_image_url": "/images/6001001525251.jpg",
  "timestamp": "2025-12-23T19:00:00.000Z"
}
```

**Response (Product Not Found):**
```json
{
  "request_id": "...",
  "status": "not_found",
  "ui": {
    "title": "❓ PRODUCT NOT IN DATABASE",
    "message": "This barcode is not in our verification database.",
    "color": "#FF9500",
    "steps": ["Check barcode is correct", "Report this product"]
  },
  "data": null,
  "timestamp": "..."
}
```

**Possible `status` values:**
- `completed` - Verification successful
- `not_found` - Barcode not in database
- `index_missing` - System error (no vectors loaded)
- `ERROR` - General error

**Possible `ui.color` values:**
- `#34C759` - Green (authentic)
- `#FF9500` - Orange (warning/review)
- `#FF3B30` - Red (suspicious)
- `#4A90E2` - Blue (offline verified)

---

## 🔄 SYNC ENDPOINTS

### 1. Get Sync Manifest
**Endpoint:** `GET /sync/manifest`

Check if local database needs updating.

**Response:**
```json
{
  "version": "1.0.0",
  "product_count": 5840,
  "last_updated": "2025-12-23T00:00:00.000Z",
  "cache_validity_days": 30
}
```

---

### 2. Download Products for Offline
**Endpoint:** `GET /sync/products?limit=500&offset=0`

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `limit` | int | 500 | Products per page |
| `offset` | int | 0 | Pagination offset |

**Response:**
```json
{
  "manifest": {
    "version": "1.0.0",
    "product_count": 5840,
    "last_updated": "2025-12-23T00:00:00.000Z",
    "cache_validity_days": 30
  },
  "products": [
    {
      "barcode": "6001001525251",
      "product_name": "Buttermilk rusks",
      "image_hash": "fec0642400019fff|d243bc3dd794c10b",
      "thumbnail_b64": null
    }
  ],
  "total": 5840
}
```

**`image_hash` format:** `ahash|phash` (average hash | perceptual hash)
- Use for offline image verification
- Compare hashes with Hamming distance

---

### 3. Upload Offline Data
**Endpoint:** `POST /sync/upload`
**Authentication:** Required

Upload verifications and reviews collected offline.

**Request:**
```json
{
  "verifications": [
    {
      "id": "offline-abc123",
      "barcode": "6001001525251",
      "product_name": "Buttermilk rusks",
      "confidence": 0.85,
      "verdict": "likely_authentic",
      "shop_name": "Corner Spaza",
      "location_lat": -33.9249,
      "location_lon": 18.4241,
      "scanned_at": "2025-12-23T10:00:00.000Z"
    }
  ],
  "reviews": [
    {
      "id": "review-xyz789",
      "verification_id": "offline-abc123",
      "shop_name": "Corner Spaza",
      "shop_address": "123 Main St, Cape Town",
      "severity": "high",
      "notes": "Suspected counterfeit Coca-Cola",
      "location_lat": -33.9249,
      "location_lon": 18.4241,
      "created_at": "2025-12-23T10:05:00.000Z"
    }
  ]
}
```

**Response:**
```json
{
  "verifications_synced": 1,
  "reviews_synced": 1,
  "errors": []
}
```

**`severity` values:** `low`, `medium`, `high`, `critical`

---

## 💾 LOCAL DATABASE SCHEMA (SQLite)

Database name: `spazasafe.db`

### user_profile
```sql
CREATE TABLE user_profile (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,       -- SHA-256 hash (offline only)
    email TEXT,
    phone TEXT,
    cloud_id TEXT,                     -- Supabase user ID after sync
    trust_score REAL DEFAULT 0.5,
    access_token TEXT,
    created_at INTEGER,                -- Unix timestamp
    last_login_at INTEGER,
    sync_status TEXT DEFAULT 'pending' -- 'pending' | 'synced'
);
```

### products
```sql
CREATE TABLE products (
    barcode TEXT PRIMARY KEY,
    product_name TEXT NOT NULL,
    master_vector BLOB,                -- 512-dim CLIP vector (optional)
    image_hash TEXT,                   -- "ahash|phash" format
    thumbnail_path TEXT,
    source TEXT DEFAULT 'sync',        -- 'bundle' | 'cache' | 'sync'
    cached_at INTEGER,
    expires_at INTEGER                 -- Cache expires after 30 days
);
```

### verifications
```sql
CREATE TABLE verifications (
    id TEXT PRIMARY KEY,
    barcode TEXT NOT NULL,
    product_name TEXT,
    confidence REAL,                   -- 0.0 to 1.0
    verdict TEXT,                      -- 'likely_authentic', 'suspicious', etc.
    shop_name TEXT,
    shop_address TEXT,
    location_lat REAL,
    location_lon REAL,
    scanned_at INTEGER,                -- Unix timestamp
    synced INTEGER DEFAULT 0,          -- 0 = pending, 1 = synced
    is_offline INTEGER DEFAULT 0       -- 1 = verified offline
);
```

### reviews
```sql
CREATE TABLE reviews (
    id TEXT PRIMARY KEY,
    verification_id TEXT,
    shop_name TEXT NOT NULL,
    shop_address TEXT,
    severity TEXT NOT NULL,            -- 'low' | 'medium' | 'high' | 'critical'
    notes TEXT,
    photo_paths TEXT,                  -- JSON array of local paths
    location_lat REAL,
    location_lon REAL,
    created_at INTEGER,
    synced INTEGER DEFAULT 0
);
```

### sync_meta
```sql
CREATE TABLE sync_meta (
    key TEXT PRIMARY KEY,
    value TEXT
);

-- Key-value pairs stored:
-- 'last_sync' -> Unix timestamp
-- 'last_product_sync' -> Unix timestamp
-- 'last_upload_sync' -> Unix timestamp
-- 'user_sync_status' -> 'pending' | 'synced'
-- 'user_created_offline' -> 'true' | 'false'
-- 'db_version' -> '1'
```

---

## 📦 PRODUCTS BUNDLE (Pre-loaded JSON)

For instant offline capability, the app includes a bundled JSON file:

**Location:** `assets/products_bundle.json` (or trimmed version)

**Format:**
```json
{
  "version": "1.0.0",
  "generated_at": "2025-12-23T19:07:24",
  "product_count": 5840,
  "products_with_hash": 5840,
  "products": [
    {
      "barcode": "6001001525251",
      "name": "Buttermilk rusks",
      "hash": "0060ffffff7f1e00|80ea3fc1269cb9b6"
    }
  ]
}
```

**Loading on first launch:**
1. Read `products_bundle.json` from assets
2. Insert all products into SQLite `products` table
3. Set `source = 'bundle'` for bundled products

---

## 🌐 NETWORK MONITORING

The app uses `@react-native-community/netinfo` to track connectivity.

**Key functions:**
```typescript
// Check if online
isOnline(): boolean

// Get network state
getNetworkState(): {
  isConnected: boolean,
  isInternetReachable: boolean | null,
  type: 'wifi' | 'cellular' | 'none' | 'unknown'
}

// Subscribe to changes
addNetworkListener((isConnected: boolean) => void): () => void
```

**Behavior:**
- If online → Use `/verify` API endpoint
- If offline → Use local `products` table + image hash comparison
- When coming online → Auto-trigger sync of pending data

---

## 🔄 SYNC FLOW

### App Startup
```
1. Initialize SQLite database
2. Load bundled products (if first run)
3. Check network status
4. If online: Check sync manifest → Download new products if stale
5. If online + has pending data: Upload verifications/reviews
```

### After Verification
```
1. Save verification to local SQLite (synced = 0)
2. If online: Upload immediately via /sync/upload
3. If offline: Keep in queue (synced = 0)
```

### Background Sync (when app comes online)
```
1. Get all records WHERE synced = 0
2. POST to /sync/upload
3. On success: UPDATE SET synced = 1
```

---

## 🔑 OFFLINE AUTHENTICATION

**Password hashing (client-side):**
```typescript
// Using expo-crypto SHA-256
async function hashPassword(password: string): Promise<string> {
    const digest = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password + 'spazasafe_salt_2024'
    );
    return digest;
}
```

**Token format (offline):**
```
offline_{userId}_{timestamp}
```

**On sync to cloud:**
User is re-registered with server, password placeholder used (user should change password after sync).

---

## 📡 SUPABASE TABLES (Cloud)

### user_profiles
```sql
id UUID PRIMARY KEY,
username TEXT UNIQUE NOT NULL,
email TEXT NOT NULL,
phone TEXT,
password_hash TEXT NOT NULL,      -- bcrypt
is_verified BOOLEAN DEFAULT FALSE,
trust_score REAL DEFAULT 0.5,
created_at TIMESTAMP,
updated_at TIMESTAMP
```

### verifications
```sql
id UUID PRIMARY KEY,
barcode TEXT NOT NULL,
product_name TEXT,
confidence REAL,
verdict TEXT,
shop_id UUID REFERENCES spaza_shops(id),
user_id UUID REFERENCES user_profiles(id),
location_lat REAL,
location_lon REAL,
scanned_at TIMESTAMP
```

### reviews
```sql
id UUID PRIMARY KEY,
verification_id UUID REFERENCES verifications(id),
shop_id UUID REFERENCES spaza_shops(id),
user_id UUID REFERENCES user_profiles(id),
severity TEXT NOT NULL,
notes TEXT,
trust_weight REAL DEFAULT 1.0,
created_at TIMESTAMP
```

### spaza_shops
```sql
id UUID PRIMARY KEY,
name TEXT NOT NULL,
street_address TEXT,
location_lat REAL,
location_lon REAL,
concern_level REAL DEFAULT 0.0,
review_count INTEGER DEFAULT 0,
created_at TIMESTAMP,
updated_at TIMESTAMP
```

---

## 🧪 ERROR HANDLING

All API responses follow this pattern for errors:

**HTTP 4xx/5xx:**
```json
{
  "detail": "Error message here"
}
```

**Invalid barcode (422):**
```json
{
  "detail": [
    {
      "loc": ["body", "barcode"],
      "msg": "Invalid barcode format",
      "type": "value_error"
    }
  ]
}
```

**Rate limited (429):**
```json
{
  "detail": "Rate limit exceeded"
}
```

---

## 📝 SUMMARY CHECKLIST

- [ ] **Auth:** POST `/auth/register` for signup
- [ ] **Auth:** POST `/auth/user-login` for login, returns JWT
- [ ] **Auth:** Include `Authorization: Bearer <token>` on all protected calls
- [ ] **Verify:** POST `/verify` with `multipart/form-data` (barcode + image)
- [ ] **Sync:** GET `/sync/manifest` to check database version
- [ ] **Sync:** GET `/sync/products?limit=500` to download products
- [ ] **Sync:** POST `/sync/upload` to send offline verifications/reviews
- [ ] **Local DB:** SQLite with tables: user_profile, products, verifications, reviews, sync_meta
- [ ] **Offline:** Save verifications with `synced=0`, upload when online
- [ ] **Bundle:** Load `products_bundle.json` on first launch

---

> **Questions?** This document covers all API communication patterns used in SpazaSafe.
