<![CDATA[<div align="center">

# 🛡️ SpazaSafe

### AI-Powered Counterfeit Food Detection for South African Communities

[![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://reactnative.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![PyTorch](https://img.shields.io/badge/PyTorch-ResNet18-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)](https://pytorch.org)

**Protecting consumers. Empowering communities. Saving lives.**

[Download APK](https://expo.dev/accounts/bassh331/projects/spaza-safe/builds/394074a3-e891-4a00-9726-6fae0ad1e7c3) • [API Docs](#api-endpoints) • [Contributing](#contributing)

</div>

---

## 📋 Table of Contents

- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [How It Works](#-how-it-works)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Current Status](#-current-status)
- [Impact](#-impact)
- [Installation](#-installation)
- [API Endpoints](#-api-endpoints)
- [Roadmap](#-roadmap)

---

## 🚨 The Problem

### South Africa's Counterfeit Food Crisis

In September 2024, South Africa experienced a devastating food poisoning outbreak that killed **over 20 children** and hospitalized hundreds more. The cause? **Counterfeit food products** sold through informal retail channels, particularly spaza shops.

#### The Scale of the Crisis

| Statistic | Impact |
|-----------|--------|
| **22+ deaths** | Children killed in 2024 outbreak |
| **890+ hospitalized** | Severe poisoning cases |
| **100,000+ spaza shops** | Operating across South Africa |
| **R200+ billion** | Annual informal retail market |
| **Millions affected** | Low-income families relying on spaza shops |

#### Root Causes

1. **Lack of Verification Tools** - Shop owners have no way to verify product authenticity
2. **Sophisticated Counterfeits** - Fake products are visually identical to originals
3. **Limited Enforcement** - Authorities cannot inspect every shop
4. **Supply Chain Gaps** - Long distribution chains enable counterfeit infiltration
5. **Economic Pressure** - Price-sensitive shoppers attracted to cheaper (fake) products

---

## 💡 Our Solution

### SpazaSafe: Computer Vision Meets Community Protection

SpazaSafe is a **mobile application** that empowers anyone—shop owners, consumers, health inspectors—to instantly verify product authenticity using their smartphone camera.

#### Core Concept

```
📱 Scan Barcode → 📸 Capture Product → 🧠 AI Analysis → ✅ Verdict
```

We combine **three layers of forensic analysis** to detect counterfeits:

| Analysis Layer | Technology | What It Detects |
|----------------|------------|-----------------|
| **Structure** | ResNet18 CNN | Deep feature differences in packaging design |
| **Geometry** | ORB Keypoints | Spatial distortions, logo placement errors |
| **Color** | HSV Histograms | Ink/printing color deviations |

---

## ⚙️ How It Works

### User Flow

```mermaid
flowchart LR
    A[👁️ Scan Barcode] --> B[📸 Capture Product]
    B --> C[☁️ Send to API]
    C --> D[🧠 AI Analysis]
    D --> E{Confidence?}
    E -->|High ≥80%| F[✅ SAFE]
    E -->|Medium 60-79%| G[⚠️ CAUTION]
    E -->|Low <60%| H[❌ DANGER]
```

### Verification Process

1. **Barcode Scan** - Links product to manufacturer database
2. **Image Capture** - High-quality photo of product packaging
3. **Quality Check** - Ensures image is sharp, well-lit, properly framed
4. **Visual Comparison** - Side-by-side with master reference image
5. **Forensic Analysis** - Multi-layer deep learning analysis
6. **Verdict Generation** - Confidence score + actionable guidance

---

## ✨ Features

### 📱 Mobile App (React Native / Expo)

| Feature | Description |
|---------|-------------|
| **Two-Step Scan** | Barcode → Product capture flow with smooth animations |
| **Visual Comparison** | Side-by-side view: Your scan vs. Reference image |
| **Forensic Dashboard** | Structure, Geometry, Color scores with overall confidence |
| **Image Quality Warnings** | Alerts if photo is blurry, dark, or poorly framed |
| **Action Steps** | Clear guidance: "Safe to buy" or "Report this product" |
| **Flash Control** | Toggle torch for low-light scanning |
| **Haptic Feedback** | Tactile confirmation on successful scans |
| **JWT Authentication** | Secure login with token-based auth |
| **OTA Updates** | Push code updates without app store resubmission |

### 🧠 Backend (FastAPI + PyTorch)

| Feature | Description |
|---------|-------------|
| **ResNet18 Model** | Pre-trained CNN for structural feature extraction |
| **ORB Matching** | Oriented FAST and rotated BRIEF for geometry |
| **HSV Analysis** | Color histogram correlation for print quality |
| **5,840+ Products** | South African product database |
| **Image Quality API** | Blur detection, size validation |
| **Advisory Engine** | Generates user-friendly verdicts and action steps |

---

## 🛠️ Tech Stack

### Mobile App
- **Framework**: React Native 0.81 with Expo SDK 54
- **Navigation**: Expo Router (file-based routing)
- **Camera**: expo-camera with barcode scanning
- **Animations**: react-native-reanimated
- **State**: Zustand + React Context
- **Auth**: expo-secure-store for JWT tokens
- **Updates**: EAS Update for OTA deployments

### Backend
- **API**: FastAPI (Python 3.11+)
- **ML**: PyTorch with ResNet18
- **CV**: OpenCV for image processing
- **Database**: CSV/NumPy embeddings (upgradeable to PostgreSQL)
- **Hosting**: ngrok (dev) / Hugging Face Spaces (prod)

---

## 📊 Current Status

### Development Progress

| Component | Status | Completion |
|-----------|--------|------------|
| Barcode Scanning | ✅ Complete | 100% |
| Product Capture | ✅ Complete | 100% |
| API Integration | ✅ Complete | 100% |
| Visual Comparison | ✅ Complete | 100% |
| Forensic Dashboard | ✅ Complete | 100% |
| Authentication | ✅ Complete | 100% |
| OTA Updates | ✅ Complete | 100% |
| Product Database | ✅ 5,840 products | 100% |
| ML Model | ✅ ResNet18 | 100% |
| History Tab | 🟡 In Progress | 50% |
| Map Tab | 🟡 Placeholder | 20% |
| Offline Mode | 🔴 Planned | 0% |
| Multi-language | 🔴 Planned | 0% |

### Known Limitations

1. **Internet Required** - No offline verification yet
2. **Database Coverage** - 5,840 products (expanding)
3. **Android Only** - iOS build not yet configured
4. **Single Language** - English only (Zulu, Xhosa, Afrikaans planned)

---

## 🌍 Impact

### Immediate Benefits

| Stakeholder | Impact |
|-------------|--------|
| **Consumers** | Protect families from toxic counterfeit food |
| **Spaza Owners** | Verify supplier stock before purchase |
| **Health Inspectors** | Rapid field verification tool |
| **Manufacturers** | Protect brand integrity |
| **Government** | Data on counterfeit hotspots |

### Long-Term Vision

```
📈 Phase 1: App Launch (NOW)
   └── Mobile app for manual verification
   
📈 Phase 2: Community Network (Q1 2025)
   └── Crowdsourced counterfeit reporting
   └── Spaza shop registration/certification
   
📈 Phase 3: Supply Chain Integration (Q2 2025)
   └── Wholesale verification at distribution points
   └── Real-time alerts to manufacturers
   
📈 Phase 4: National Scale (Q3 2025)
   └── Government partnership
   └── Integration with food safety authorities
```

### Potential Lives Saved

Based on the 2024 outbreak statistics:
- **22 children died** from counterfeit food poisoning
- If SpazaSafe prevents even **10%** of counterfeit sales, that's lives saved
- At scale, this tool could prevent **thousands** of poisoning incidents annually

---

## 📲 Installation

### Download APK

Scan the QR code or visit:
```
https://expo.dev/accounts/bassh331/projects/spaza-safe/builds/394074a3-e891-4a00-9726-6fae0ad1e7c3
```

### Development Setup

```bash
# Clone repository
git clone https://github.com/your-repo/spaza-safe.git
cd spaza-safe

# Install dependencies
npm install

# Start Expo
npm start

# Run on Android
npm run android
```

### Environment Configuration

Update `api/spazaBrain.ts` with your backend URL:
```typescript
export const BASE_URL = 'https://your-backend-url.com';
```

---

## 🔌 API Endpoints

### Base URL
```
https://liftable-milly-actinally.ngrok-free.dev
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check + product count |
| `POST` | `/auth/login` | Get JWT token |
| `POST` | `/verify` | Verify product authenticity |
| `GET` | `/images/{barcode}.jpg` | Reference product image |

### Verify Request
```bash
curl -X POST \
  -H "Authorization: Bearer <token>" \
  -F "barcode=6001234567890" \
  -F "image=@product.jpg" \
  https://your-api.com/verify
```

---

## 🗺️ Roadmap

### Q4 2024 (Current)
- [x] Core scanning functionality
- [x] AI verification backend
- [x] Visual comparison UI
- [x] OTA update capability
- [ ] Beta testing with spaza shops

### Q1 2025
- [ ] History tracking with local storage
- [ ] Map of nearby verified shops
- [ ] Offline verification cache
- [ ] Multi-language support (Zulu, Xhosa)

### Q2 2025
- [ ] Crowdsourced reporting
- [ ] Shop certification program
- [ ] Manufacturer dashboard

### Q3 2025
- [ ] Government API integration
- [ ] iOS release
- [ ] National rollout

---

## 🤝 Contributing

We welcome contributions! This is an open-source project aimed at saving lives.

```bash
# Fork the repo
# Create your feature branch
git checkout -b feature/amazing-feature

# Commit changes
git commit -m 'Add amazing feature'

# Push to branch
git push origin feature/amazing-feature

# Open a Pull Request
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **South African communities** affected by counterfeit food
- **Health workers** responding to poisoning outbreaks
- **Open source community** for the tools that made this possible

---

<div align="center">

**Built with ❤️ for South Africa**

*Protecting communities, one scan at a time.*

</div>
]]>
