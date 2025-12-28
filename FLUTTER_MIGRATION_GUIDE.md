# SpazaSafe App - Complete Technical Documentation
## For Flutter/Dreamflow Replication

---

## 1. APP OVERVIEW

**SpazaSafe** is an offline-first counterfeit food detection app for South African communities. Users scan product barcodes and packaging to verify authenticity using AI-powered image comparison.

### Core Principles
- **Offline-First**: App works immediately after install without internet
- **Dark Theme**: "Darkroom Forensic" aesthetic with cyber colors
- **Local Storage**: SQLite database with pre-bundled product data
- **Progressive Sync**: Data syncs to cloud when online

---

## 2. DESIGN SYSTEM

### Color Palette
```dart
// Backgrounds
static const PITCH_BLACK = Color(0xFF000000);
static const DEEP_MATTE_CHARCOAL = Color(0xFF121212);

// Core Accents
static const CYBER_CYAN = Color(0xFF06B6D4);      // Primary
static const ELECTRIC_BLUE = Color(0xFF3B82F6);   // Secondary
static const NEON_PURPLE = Color(0xFFA855F7);     // Accent
static const SUNSET_ORANGE = Color(0xFFF97316);   // Warning
static const BIO_HAZARD_YELLOW = Color(0xFFFACC15);
static const TERMINAL_RED = Color(0xFFEF4444);    // Danger
static const EMERALD_SIGNAL = Color(0xFF10B981);  // Success
static const SURGICAL_WHITE = Color(0xFFFFFFFF);

// Glass Effects
static const GLASS_BG = Color.fromRGBO(255, 255, 255, 0.1);
static const GLASS_BORDER = Color.fromRGBO(255, 255, 255, 0.2);
```

### Typography
- **Headers**: Bold, 28-36px, white
- **Body**: 14-16px, 70% white opacity
- **Labels**: 12px, 40% white opacity, UPPERCASE, letter-spacing: 1-4px

### Common UI Elements
- **Buttons**: Rounded (16px radius), gradient backgrounds (cyan→blue)
- **Inputs**: Dark glass background, 1px cyan border, 58px height
- **Cards**: Dark glass (3% white), 16px radius, subtle border

---

## 3. APP FLOW & SCREENS

### 3.1 Splash Screen
**Duration**: 2.5 seconds
**Elements**:
- Centered V3X Labs logo (180x180px)
- Purple glow effect (pulsing)
- "POWERED BY" text (12px, letter-spacing: 4)
- "V3X LABS" text (16px, bold, letter-spacing: 6)

**Animations**:
- Logo fades in (0→1 opacity, 800ms)
- Logo scales up (0.8→1.0, 800ms)
- Glow pulses (0→0.6→0.3 opacity)
- Text fades in sequentially (600ms delay between)

---

### 3.2 Onboarding (4 Slides)
**Navigation**: Horizontal swipe, skip button, page dots

| Slide | Icon | Title | Gradient Colors |
|-------|------|-------|-----------------|
| 1 | shield-checkmark | Welcome to SpazaSafe | Cyan→Blue |
| 2 | barcode-outline | Scan the Barcode | Blue→Purple |
| 3 | camera-outline | Capture the Packaging | Purple→Orange |
| 4 | checkmark-circle | Get Instant Results | Orange→Yellow |

**UI Components**:
- Large gradient circle (160px) containing icon (80px)
- Title (28px, bold, centered)
- Description (16px, 70% opacity, centered)
- Animated page dots (8→24px width on active)
- "Next" button (outline) / "Get Started" button (gradient, final slide)

---

### 3.3 Login Screen
**Layout**:
1. **Header**: Gradient icon container + "SPAZASAFE" title (36px, SAFE in cyan)
2. **Form**:
   - Username input with person icon
   - Password input with lock icon + show/hide toggle
   - "Sign In" gradient button
3. **Footer**: "Don't have an account? Sign Up" link

**Authentication Flow**:
1. Try online login → API `/auth/user-login`
2. If fails/offline → Try local SQLite login
3. Store token in SecureStore

---

### 3.4 Signup Screen
**Fields**:
- Username (required)
- Email (required)
- Phone (optional)
- Password + Confirm Password

**Offline Signup Flow**:
1. Try online registration → API `/auth/register`
2. If fails/offline → Save to local SQLite with SHA-256 hashed password
3. Mark account as `sync_status: 'pending'`
4. When online → Show password confirmation modal → Sync to cloud

---

### 3.5 Main Tab Navigation
**Floating Tab Bar** (70px height, 20px radius, blur background):

| Tab | Icon | Position |
|-----|------|----------|
| History | time/time-outline | Left |
| Scan | scan (elevated button) | Center |
| Map | map/map-outline | Center-Right |
| Settings | cog/cog-outline | Right |

**Scan Button**: Elevated gradient circle (54px), shadow glow

---

### 3.6 Scan Screen
**States**:
1. **BARCODE_MODE**: Scanning phase with barcode reticle
2. **PRODUCT_MODE**: Capture packaging photo

**UI Elements**:
- Full-screen camera
- Animated reticle overlay (scales between modes)
- Status text at top
- Flash toggle button
- Capture button (gradient circle)

**Verification Flow**:
```
1. Scan barcode → Switch to PRODUCT_MODE
2. Capture photo
3. Check if online:
   - ONLINE: API /verify → Cache result → Show result
   - API ERROR: Fallback to offline verification
   - OFFLINE: Check local SQLite
4. Save verification to local DB
5. Navigate to Result screen
```

---

### 3.7 Result Screen
**Components**:
- **ResultHeader**: Icon + verdict title + message
- **VisualEvidence**: Side-by-side image comparison (user photo vs master)
- **ResultDataGrid**: Scores grid (structure, geometry, color)
- **ActionSteps**: Recommended actions list
- **ResultActions**: "Scan Next" / "Report" buttons

**Verdict Colors**:
- ✅ Authentic: `#34C759` (green checkmark)
- ⚠️ Suspicious: `#FF9500` (orange alert)
- ❌ Counterfeit: `#FF3B30` (red X)

---

### 3.8 History Screen
**Fetches from**: Local SQLite `verifications` table
**Shows**:
- Product name or barcode
- Verdict badge (color-coded)
- Confidence percentage
- Timestamp ("Today", "Yesterday", or date)
- Sync status icon (cloud-done or cloud-offline)

**Pull to refresh**: Reloads from SQLite

---

### 3.9 Settings Screen
**Sections**:
1. **Update Checker**: Manual OTA update button
2. **APP INFO**:
   - About SpazaSafe → About page
   - Privacy Policy → Privacy page
   - View Disclaimer → Reset disclaimer modal
3. **ACCOUNT**:
   - Logout (red, with confirmation)
4. **Version Footer**: "SpazaSafe v1.0" + "© 2024 V3X Labs"

---

### 3.10 Map Screen (Placeholder)
Future feature for spaza shop heatmap

---

## 4. LOCAL DATABASE (SQLite)

### Schema
```sql
-- User credentials (offline login)
CREATE TABLE user_profile (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,  -- SHA-256
    email TEXT,
    phone TEXT,
    cloud_id TEXT,
    trust_score REAL DEFAULT 0.5,
    access_token TEXT,
    created_at INTEGER,
    last_login_at INTEGER,
    sync_status TEXT DEFAULT 'pending'  -- pending, synced
);

-- Product cache (for offline verification)
CREATE TABLE products (
    barcode TEXT PRIMARY KEY,
    product_name TEXT NOT NULL,
    master_vector BLOB,           -- For future use
    image_hash TEXT,              -- Perceptual hash (aHash|pHash)
    thumbnail_path TEXT,
    source TEXT DEFAULT 'sync',   -- bundle, cache, sync
    cached_at INTEGER,
    expires_at INTEGER            -- 30 days from cached_at
);

-- Verification history
CREATE TABLE verifications (
    id TEXT PRIMARY KEY,
    barcode TEXT NOT NULL,
    product_name TEXT,
    confidence REAL,
    verdict TEXT,                 -- verified, suspicious, unknown
    shop_name TEXT,
    shop_address TEXT,
    location_lat REAL,
    location_lon REAL,
    scanned_at INTEGER,
    synced INTEGER DEFAULT 0,     -- 0 = pending, 1 = synced
    is_offline INTEGER DEFAULT 0
);

-- Reviews (flagged counterfeits)
CREATE TABLE reviews (
    id TEXT PRIMARY KEY,
    verification_id TEXT,
    shop_name TEXT NOT NULL,
    shop_address TEXT,
    severity TEXT NOT NULL,       -- low, medium, high, critical
    notes TEXT,
    photo_paths TEXT,             -- JSON array
    location_lat REAL,
    location_lon REAL,
    created_at INTEGER,
    synced INTEGER DEFAULT 0
);

-- Sync metadata
CREATE TABLE sync_meta (
    key TEXT PRIMARY KEY,
    value TEXT
);

-- Indexes
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_verifications_synced ON verifications(synced);
CREATE INDEX idx_reviews_synced ON reviews(synced);
```

---

## 5. PRODUCT BUNDLE (Pre-loaded Data)

### Bundle File: `assets/products_bundle.json`
```json
{
  "version": "1.0.0",
  "generated_at": "2025-12-23T03:11:08",
  "product_count": 5840,
  "products_with_hash": 5840,
  "products": [
    {
      "barcode": "75070350560",
      "name": "Granola French Vanilla",
      "hash": "fefc0030f8f8f883|cc77b3d08d623338"
    }
    // ... 5839 more products
  ]
}
```

### Bundle Load Flow (First Launch)
1. Check `sync_meta.bundle_version`
2. If null → Load bundle into `products` table
3. Set `expires_at = now + 30 days`
4. Set `source = 'bundle'`
5. Mark bundle as loaded

---

## 6. OFFLINE VERIFICATION LOGIC

```dart
Future<VerificationResult> verifyOffline(String barcode) async {
  // 1. Look up product in local DB
  final product = await db.getProduct(barcode);
  
  if (product == null) {
    return notFoundResult(barcode);
  }
  
  // 2. Determine confidence based on available data
  final hasHash = product.imageHash != null;
  final confidence = hasHash ? 0.70 : 0.50;
  
  // 3. Build response
  return VerificationResult(
    status: 'completed',
    verdict: hasHash ? 'VERIFIED (OFFLINE)' : 'FOUND (LIMITED)',
    confidence: confidence,
    productName: product.productName,
    flags: ['OFFLINE_VERIFICATION'],
    message: hasHash 
      ? 'Product verified using stored image fingerprint'
      : 'Product found. Connect online for full verification',
  );
}
```

---

## 7. NETWORK MONITORING & SYNC

### Network Monitor
- Uses `connectivity_plus` equivalent
- Tracks: `isConnected`, `connectionType`
- Listeners for reconnection events

### Sync Manager
**On Reconnect**:
1. Download new products from `/sync/products` (if stale)
2. Upload pending verifications to `/sync/upload`
3. Upload pending reviews
4. Check if offline-created user needs cloud sync

### Sync Meta Keys
- `db_version`: Database schema version
- `bundle_version`: Loaded bundle version
- `bundle_loaded_at`: Timestamp
- `last_product_sync`: Last products download
- `last_upload_sync`: Last data upload
- `last_sync`: Last full sync
- `user_created_offline`: 'true' if account needs cloud sync

---

## 8. AUTHENTICATION CONTEXT

### State
- `userToken`: JWT access token (stored in SecureStore)
- `isLoading`: Auth operation in progress
- `isOfflineSession`: Logged in via local DB

### Methods
- `login(username, password)`: Try online → fallback offline
- `logout()`: Clear token + navigate to login
- `checkAuth()`: Restore session from SecureStore

---

## 9. API ENDPOINTS (Backend)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/auth/register` | POST | Create account |
| `/auth/user-login` | POST | Login |
| `/verify` | POST | Verify product (barcode + image) |
| `/sync/products` | GET | Get products for caching |
| `/sync/upload` | POST | Upload verifications/reviews |
| `/sync/manifest` | GET | Get sync metadata |

---

## 10. KEY COMPONENTS

### SplashScreen
Animated intro with logo + glow

### DisclaimerModal
Legal disclaimer shown once, stored in AsyncStorage

### CloudSyncModal
Password confirmation for syncing offline accounts

### UpdateChecker
Manual OTA update trigger

### ResultDataGrid
Visual scores display with progress bars

### VisualEvidence
Side-by-side image comparison

---

## 11. DEPENDENCIES (Flutter Equivalents)

| React Native | Flutter Equivalent |
|--------------|-------------------|
| expo-sqlite | sqflite |
| expo-camera | camera |
| expo-secure-store | flutter_secure_storage |
| expo-haptics | vibration / haptic_feedback |
| react-native-reanimated | flutter_animate |
| expo-linear-gradient | Container with gradient |
| @react-native-community/netinfo | connectivity_plus |
| expo-router | go_router |
| react-native-safe-area-context | SafeArea widget |
| expo-blur | BackdropFilter with ImageFilter.blur |

---

## 12. ASSETS REQUIRED

```
assets/
├── v3x-logo.png          # Splash logo
├── products_bundle.json  # Pre-loaded products (5840)
└── fonts/               # If custom fonts used
```

---

## 13. CRITICAL BEHAVIORS

### Offline Experience
1. App MUST work immediately after fresh install
2. Signup/Login work without internet
3. Product verification uses local bundle
4. History stored locally, syncs later
5. No error screens for server unavailability

### Sync Behavior
1. Auto-sync when device reconnects
2. Graceful failures (warn, don't error)
3. Pending items tracked with `synced` flag
4. Cloud sync modal for offline accounts

### UI/UX
1. Haptic feedback on interactions
2. Smooth animations (no janky transitions)
3. Pull-to-refresh on list screens
4. Loading indicators for async operations

---

## 14. FILE STRUCTURE FOR FLUTTER

```
lib/
├── main.dart
├── app/
│   ├── router.dart
│   └── theme.dart
├── screens/
│   ├── splash_screen.dart
│   ├── onboarding_screen.dart
│   ├── login_screen.dart
│   ├── signup_screen.dart
│   ├── scan_screen.dart
│   ├── result_screen.dart
│   ├── history_screen.dart
│   ├── settings_screen.dart
│   ├── about_screen.dart
│   └── privacy_screen.dart
├── components/
│   ├── glass_button.dart
│   ├── gradient_button.dart
│   ├── result_header.dart
│   ├── result_data_grid.dart
│   ├── visual_evidence.dart
│   └── ...
├── services/
│   ├── database_service.dart
│   ├── auth_service.dart
│   ├── network_monitor.dart
│   ├── sync_manager.dart
│   ├── bundle_loader.dart
│   └── api_client.dart
├── models/
│   ├── user.dart
│   ├── product.dart
│   ├── verification.dart
│   └── review.dart
└── providers/
    ├── auth_provider.dart
    └── network_provider.dart
```

---

This documentation should enable complete replication of SpazaSafe in Flutter/Dreamflow with identical functionality and UX.
