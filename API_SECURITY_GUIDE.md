# SpazaSafe API Security & Frontend Integration Guide

> **Complete technical specification for secure API communication and frontend implementation**

---

## 📋 Table of Contents

1. [Security Overview](#-security-overview)
2. [Authentication Architecture](#-authentication-architecture)
3. [JWT Token Lifecycle](#-jwt-token-lifecycle)
4. [Request Security Headers](#-request-security-headers)
5. [Rate Limiting](#-rate-limiting)
6. [CORS Configuration](#-cors-configuration)
7. [Frontend Implementation Guide](#-frontend-implementation-guide)
8. [Error Handling](#-error-handling)
9. [Security Best Practices](#-security-best-practices)

---

## 🔐 Security Overview

SpazaSafe implements a **multi-layered security architecture**:

```
┌─────────────────────────────────────────────────────────────────────┐
│                        SECURITY LAYERS                               │
├─────────────────────────────────────────────────────────────────────┤
│  1. CORS Middleware      → Controls which origins can call the API  │
│  2. Rate Limiting        → Prevents abuse (10 requests/minute)      │
│  3. JWT Authentication   → Validates user identity via Bearer token │
│  4. Input Validation     → Pydantic schemas sanitize all input      │
│  5. Password Hashing     → bcrypt for secure password storage       │
│  6. HTTPS Only           → All traffic encrypted via ngrok/TLS      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔑 Authentication Architecture

### Backend Password Security

The API uses **bcrypt** for password hashing:

```python
# Backend uses passlib with bcrypt
from passlib.context import CryptContext
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Hash password (during registration)
hashed = pwd_context.hash(password)

# Verify password (during login)
is_valid = pwd_context.verify(plain_password, hashed_password)
```

### JWT Token Structure

Tokens are signed using **HS256 algorithm**:

```json
{
  "sub": "username",           // Subject (username)
  "user_id": "uuid-string",    // User's unique ID
  "exp": 1703462400,           // Expiration timestamp
  "iat": 1703376000,           // Issued at timestamp
  "jti": "unique-token-id"     // JWT ID (prevents replay attacks)
}
```

### Token Configuration

| Setting | Default Value | Description |
|---------|---------------|-------------|
| `JWT_SECRET_KEY` | Auto-generated | 64-character hex secret for signing |
| `JWT_ALGORITHM` | HS256 | HMAC-SHA256 signing algorithm |
| `JWT_EXPIRATION_HOURS` | 24 | Token validity period |

> [!IMPORTANT]
> In production, `JWT_SECRET_KEY` **MUST** be set as an environment variable. Using the auto-generated value in production is a security risk.

---

## 🎫 JWT Token Lifecycle

### 1. Registration Flow

```mermaid
sequenceDiagram
    participant App as Frontend App
    participant API as SpazaSafe API
    participant DB as Supabase

    App->>API: POST /auth/register
    Note right of App: {username, email, password, phone?}
    
    API->>API: Validate input (Pydantic)
    API->>DB: Check username exists
    
    alt Username taken
        API-->>App: 409 Conflict
    else Username available
        API->>API: bcrypt.hash(password)
        API->>DB: INSERT user_profiles
        API-->>App: 200 OK {user_id, message}
    end
```

**Request:**
```bash
POST /auth/register
Content-Type: application/json

{
  "username": "johndoe",         # 3-50 chars, alphanumeric + _ -
  "email": "john@example.com",   # Valid email format
  "password": "securepass123",   # Minimum 8 characters
  "phone": "+27821234567"        # Optional, 10-15 digits
}
```

**Response (Success):**
```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "username": "johndoe",
  "message": "Registration successful. Welcome to SpazaSafe!"
}
```

---

### 2. Login Flow

```mermaid
sequenceDiagram
    participant App as Frontend App
    participant API as SpazaSafe API
    participant DB as Supabase

    App->>API: POST /auth/user-login
    Note right of App: {username, password}
    
    API->>DB: SELECT user by username
    
    alt User not found
        API-->>App: 401 Unauthorized
    else User found
        API->>API: bcrypt.verify(password, hash)
        alt Password invalid
            API-->>App: 401 Unauthorized
        else Password valid
            API->>API: jwt.encode(payload, secret)
            API->>DB: UPDATE last_login
            API-->>App: 200 OK {access_token, expires_in}
        end
    end
```

**Request:**
```bash
POST /auth/user-login
Content-Type: application/json

{
  "username": "johndoe",
  "password": "securepass123"
}
```

**Response (Success):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 86400,
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "username": "johndoe"
}
```

---

### 3. Authenticated Request Flow

```mermaid
sequenceDiagram
    participant App as Frontend App
    participant API as SpazaSafe API

    App->>API: POST /verify
    Note right of App: Authorization: Bearer <token>
    
    API->>API: Extract token from header
    API->>API: jwt.decode(token, secret)
    
    alt Token missing/malformed
        API-->>App: 401 Unauthorized
    else Token expired
        API-->>App: 401 Unauthorized "Token has expired"
    else Token valid
        API->>API: Process verification request
        API-->>App: 200 OK {verification result}
    end
```

---

## 📤 Request Security Headers

### Required Headers for Authenticated Endpoints

| Header | Value | Required |
|--------|-------|----------|
| `Authorization` | `Bearer <jwt_token>` | ✅ Yes (protected endpoints) |
| `Content-Type` | `application/json` or `multipart/form-data` | ✅ Yes |
| `Accept` | `application/json` | Recommended |

### Frontend Implementation

```typescript
// api/client.ts - Authenticated fetch wrapper
export const authenticatedFetch = async (
    url: string, 
    options: RequestInit = {}
) => {
    // Retrieve stored token
    const token = await SecureStore.getItemAsync('userToken');

    const headers = {
        ...options.headers,
        'Authorization': token ? `Bearer ${token}` : '',
    };

    const response = await fetch(url, { ...options, headers });

    // Handle token expiration globally
    if (response.status === 401) {
        // Trigger logout action
        if (logoutAction) logoutAction();
    }

    return response;
};
```

### Token Storage (Frontend)

```typescript
// Use SecureStore for tokens (encrypted storage)
import * as SecureStore from 'expo-secure-store';

// Store token after login
await SecureStore.setItemAsync('userToken', response.access_token);
await SecureStore.setItemAsync('userId', response.user_id);
await SecureStore.setItemAsync('username', response.username);

// Retrieve token for API calls
const token = await SecureStore.getItemAsync('userToken');

// Clear on logout
await SecureStore.deleteItemAsync('userToken');
```

> [!CAUTION]
> Never store tokens in AsyncStorage or plain localStorage. Always use SecureStore (Expo) or Keychain/Keystore (native).

---

## ⏱️ Rate Limiting

The API implements rate limiting to prevent abuse:

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/auth/login` | 10 requests | Per minute |
| `/verify` | 10 requests | Per minute |
| All other endpoints | No limit | N/A |

**Rate Limit Response (429):**
```json
{
  "detail": "Rate limit exceeded"
}
```

**Frontend Handling:**
```typescript
if (response.status === 429) {
    // Show user-friendly message
    Alert.alert(
        'Too Many Requests',
        'Please wait a moment before trying again.',
        [{ text: 'OK' }]
    );
}
```

---

## 🌐 CORS Configuration

The API uses Cross-Origin Resource Sharing (CORS) to control access:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins(),  # Configurable
    allow_credentials=True,
    allow_methods=["GET", "POST"],                 # Restricted methods
    allow_headers=["*"],
    max_age=3600,                                  # Preflight cache: 1 hour
)
```

### Development vs Production

| Environment | ALLOWED_ORIGINS Setting |
|-------------|------------------------|
| Development | `http://localhost:3000,http://localhost:8000` |
| Production | Specific domain(s) only |

> [!WARNING]
> Never use `*` for ALLOWED_ORIGINS in production. Always specify exact frontend domains.

---

## 📱 Frontend Implementation Guide

### Complete API Client Setup

```typescript
// api/spazaBrain.ts

// 1. Configure base URL
export const BASE_URL = 'https://liftable-milly-actinally.ngrok-free.dev';

// 2. Define timeout
const TIMEOUT_MS = 15000;

// 3. Verification function with full security
export const verifyProduct = async (
    barcode: string, 
    imageUri: string
): Promise<VerificationResponse> => {
    
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
        const formData = new FormData();
        
        // Add barcode as form field
        formData.append('barcode', barcode);

        // Add image file
        formData.append('image', {
            uri: Platform.OS === 'ios' 
                ? imageUri.replace('file://', '') 
                : imageUri,
            name: 'photo.jpg',
            type: 'image/jpeg',
        } as any);

        // Use authenticated fetch wrapper
        const response = await authenticatedFetch(
            `${BASE_URL}/verify`,
            {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' },
                signal: controller.signal,
            }
        );

        clearTimeout(timeoutId);

        if (!response.ok) {
            // Handle HTTP errors
            throw new Error(`HTTP ${response.status}`);
        }

        return await response.json();

    } catch (error) {
        clearTimeout(timeoutId);
        // Handle network errors, timeouts, etc.
        throw error;
    }
};
```

### Login Implementation

```typescript
// Login function
export async function loginUser(
    username: string, 
    password: string
): Promise<LoginResult> {
    
    const response = await fetch(`${BASE_URL}/auth/user-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Login failed');
    }

    const data = await response.json();

    // Store credentials securely
    await SecureStore.setItemAsync('userToken', data.access_token);
    await SecureStore.setItemAsync('userId', data.user_id);
    await SecureStore.setItemAsync('username', data.username);

    return {
        success: true,
        token: data.access_token,
        userId: data.user_id,
        username: data.username,
    };
}
```

### Registration Implementation

```typescript
export async function registerUser(
    username: string,
    email: string,
    password: string,
    phone?: string
): Promise<RegisterResult> {

    const response = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: username.toLowerCase(),
            email,
            password,
            phone,
        }),
    });

    if (!response.ok) {
        const error = await response.json();
        
        if (response.status === 409) {
            throw new Error('Username or email already taken');
        }
        
        throw new Error(error.detail || 'Registration failed');
    }

    const data = await response.json();
    
    return {
        success: true,
        userId: data.user_id,
        message: data.message,
    };
}
```

---

## ⚠️ Error Handling

### HTTP Error Codes

| Status | Meaning | Frontend Action |
|--------|---------|-----------------|
| 200 | Success | Process response |
| 400 | Bad Request | Show validation error |
| 401 | Unauthorized | Redirect to login |
| 409 | Conflict | Username/email taken |
| 422 | Validation Error | Show field-specific errors |
| 429 | Rate Limited | Wait and retry |
| 500 | Server Error | Show generic error |
| 503 | Service Unavailable | Retry later |

### Error Response Format

```json
{
  "detail": "Error message here",
  "request_id": "abc123-def456"
}
```

### Validation Errors (422)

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

### Frontend Error Handler

```typescript
async function handleApiError(response: Response): Promise<void> {
    const error = await response.json();

    switch (response.status) {
        case 401:
            // Token expired - logout user
            await SecureStore.deleteItemAsync('userToken');
            navigation.reset({ routes: [{ name: 'Login' }] });
            break;
            
        case 409:
            Alert.alert('Error', 'Username or email already exists');
            break;
            
        case 422:
            // Parse validation errors
            const messages = error.detail
                .map((e: any) => e.msg)
                .join('\n');
            Alert.alert('Validation Error', messages);
            break;
            
        case 429:
            Alert.alert('Rate Limited', 'Too many requests. Please wait.');
            break;
            
        default:
            Alert.alert('Error', error.detail || 'Something went wrong');
    }
}
```

---

## 🛡️ Security Best Practices

### DO ✅

1. **Always use HTTPS** - Never send credentials over HTTP
2. **Store tokens in SecureStore** - Use encrypted storage
3. **Implement token refresh** - Handle 401 responses gracefully
4. **Validate input client-side** - Provide better UX
5. **Use timeouts** - Prevent hanging requests
6. **Handle network errors** - Graceful offline handling

### DON'T ❌

1. **Don't log tokens** - Never print tokens to console in production
2. **Don't store passwords** - Only store tokens
3. **Don't trust client input** - Always validate server-side
4. **Don't expose API secrets** - Keep keys in environment variables
5. **Don't ignore 401 responses** - Always handle token expiration

### Offline Security

For offline operation, the app uses **SHA-256** for local password hashing:

```typescript
// Offline password hashing (client-side)
async function hashPassword(password: string): Promise<string> {
    const digest = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password + 'spazasafe_salt_2024'  // Application salt
    );
    return digest;
}
```

> [!NOTE]
> The server uses bcrypt (stronger), while the client uses SHA-256 for offline convenience. Offline accounts sync to the server when online, at which point bcrypt takes over.

---

## 📊 Quick Reference Table

| Action | Endpoint | Method | Auth Required | Content-Type |
|--------|----------|--------|---------------|--------------|
| Register | `/auth/register` | POST | ❌ No | `application/json` |
| Login | `/auth/user-login` | POST | ❌ No | `application/json` |
| Verify Product | `/verify` | POST | ✅ Yes | `multipart/form-data` |
| Health Check | `/health` | GET | ❌ No | N/A |
| Sync Manifest | `/sync/manifest` | GET | ❌ No | N/A |
| Download Products | `/sync/products` | GET | ❌ No | N/A |
| Upload Offline Data | `/sync/upload` | POST | ✅ Yes | `application/json` |

---

## 📝 Checklist for Frontend Implementation

- [ ] Store `BASE_URL` as environment variable
- [ ] Implement `authenticatedFetch` wrapper
- [ ] Store tokens in `SecureStore` (not AsyncStorage)
- [ ] Handle 401 responses with automatic logout
- [ ] Implement request timeouts (15 seconds recommended)
- [ ] Add retry logic for network failures
- [ ] Handle rate limiting (429) with user feedback
- [ ] Validate input before sending to API
- [ ] Log errors (but never log tokens)
- [ ] Test offline authentication flow

---

> **Questions?** This document covers all security mechanisms and frontend integration patterns for the SpazaSafe API.
