<div align="center">
  
# ₿ Bitichil

### Bitcoin Savings Tracker for Couples

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=white"/>
  <img src="https://img.shields.io/badge/Expo-54.0-000020?style=for-the-badge&logo=expo&logoColor=white"/>
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Firebase-12.8-FFCA28?style=for-the-badge&logo=firebase&logoColor=black"/>
  <img src="https://img.shields.io/badge/TradingView-Chart-131722?style=for-the-badge&logo=tradingview&logoColor=white"/>
  <img src="https://img.shields.io/badge/Indodax-API-00A8E8?style=for-the-badge&logo=bitcoin&logoColor=white"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-iOS%20%7C%20Android-lightgrey?style=flat-square"/>
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square"/>
  <img src="https://img.shields.io/badge/Version-1.0.0-blue?style=flat-square"/>
</p>

<p align="center">
  <b>Track your Bitcoin savings with real-time IDR prices, portfolio analytics, and beautiful animations</b>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-screenshots">Screenshots</a> •
  <a href="#-license">License</a>
</p>

<p align="center">
  <a href="./README.id.md">🇮🇩 Bahasa Indonesia</a>
</p>

</div>

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📊 **Real-time Prices** | Live Bitcoin prices from **Indodax API** with 2-second auto-refresh |
| 📈 **TradingView Charts** | Professional interactive charts powered by TradingView widget |
| 💰 **Portfolio Tracking** | Track BTC holdings with buy/sell transactions |
| 👫 **Dual User Support** | Separate tracking for "Acil" & "Kicil" with combined view |
| 📈 **Profit/Loss Analytics** | Unrealized & realized P&L with percentage calculations |
| 💱 **IDR & USD** | Native Indonesian Rupiah support with USD toggle |
| 🔐 **Secure Auth** | Firebase Authentication with email/password |
| ☁️ **Cloud Sync** | Real-time data sync with Firebase Realtime Database |
| ✨ **Smooth Animations** | 60fps animations with native React Animated API |
| 🌙 **Dark Theme** | Beautiful dark theme with glassmorphism effects |
| 📳 **Haptic Feedback** | Tactile feedback on interactions |

---

## 🛠 Tech Stack

### Core

| Technology | Version | Description |
|------------|---------|-------------|
| ![React Native](https://img.shields.io/badge/React_Native-61DAFB?style=flat-square&logo=react&logoColor=black) | 0.81.5 | Cross-platform mobile framework |
| ![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white) | 54.0.0 | Development platform & tooling |
| ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) | 5.9.2 | Type-safe JavaScript |

### Backend & API

| Technology | Version | Description |
|------------|---------|-------------|
| ![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black) | 12.8.0 | Auth & Realtime Database |
| ![Indodax](https://img.shields.io/badge/Indodax-00A8E8?style=flat-square&logo=bitcoin&logoColor=white) | API v2 | Real-time BTC/IDR price data |
| ![TradingView](https://img.shields.io/badge/TradingView-131722?style=flat-square&logo=tradingview&logoColor=white) | Widget | Professional price charts |

### UI & Libraries

| Technology | Version | Description |
|------------|---------|-------------|
| ![React Navigation](https://img.shields.io/badge/React_Navigation-654FF0?style=flat-square&logo=react&logoColor=white) | 7.x | Navigation library |
| ![WebView](https://img.shields.io/badge/WebView-4285F4?style=flat-square&logo=google-chrome&logoColor=white) | 13.15.0 | TradingView chart embedding |
| ![Gifted Charts](https://img.shields.io/badge/Gifted_Charts-FF6384?style=flat-square&logo=chartdotjs&logoColor=white) | 1.4.70 | Portfolio analytics charts |

### Additional Libraries

| Library | Purpose |
|---------|---------|
| `expo-linear-gradient` | Gradient backgrounds |
| `expo-blur` | Glassmorphism effects |
| `expo-haptics` | Haptic feedback |
| `@expo-google-fonts/inter` | Custom typography |
| `react-native-webview` | TradingView chart embedding |

---

## 📦 Installation

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo Go app on your phone
- Firebase account

### Quick Start

```bash
# Clone the repository
git clone https://github.com/KittodGG/bitichil.git
cd bitichil

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your Firebase credentials

# Start development server
npx expo start
```

### Firebase Setup

1. Create project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Email/Password Authentication**
3. Create **Realtime Database**
4. Copy config to `.env` file

See [Firebase Setup Guide](./docs/FIREBASE_SETUP.md) for detailed instructions.

---

## 📱 Screenshots

<p align="center">
  <i>Screenshots coming soon...</i>
</p>

---

## 📁 Project Structure

```
bitichil/
├── App.tsx                 # Entry point
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── common/         # Text, Button, Card, Input
│   │   ├── charts/         # TradingView & Price charts
│   │   ├── dashboard/      # Dashboard widgets (PriceCard)
│   │   └── transactions/   # Transaction cards
│   ├── screens/            # App screens
│   │   ├── auth/           # Login, Register
│   │   ├── dashboard/      # Home screen
│   │   ├── portfolio/      # Portfolio & Asset Details
│   │   ├── transactions/   # Transaction history
│   │   └── settings/       # User settings
│   ├── navigation/         # React Navigation setup
│   ├── hooks/              # Custom React hooks
│   │   ├── useBitcoinPrice.ts   # Real-time price hook
│   │   ├── usePortfolio.ts      # Portfolio calculations
│   │   └── useTransactions.ts   # Transaction management
│   ├── context/            # React Context providers
│   ├── services/           # Firebase & API services
│   │   ├── api/            # Indodax API integration
│   │   └── firebase/       # Firebase config & services
│   ├── theme/              # Design tokens
│   └── utils/              # Helper functions
└── docs/                   # Documentation
```

---

## 🎨 Design System

### Colors

| Name | Hex | Usage |
|------|-----|-------|
| Background | `#212529` | Primary background |
| Card | `#2B3035` | Card surfaces |
| Accent | `#52B788` | Primary accent (green) |
| Error | `#E5484D` | Error states / price down |
| Text | `#F8F9FA` | Primary text |

### Typography

- **Font Family**: Inter (400, 500, 600, 700)
- **Sizes**: 12px - 32px scale

---

## 🚀 Scripts

```bash
# Development
npx expo start              # Start dev server
npx expo start --ios        # iOS simulator
npx expo start --android    # Android emulator

# Type checking
npx tsc --noEmit

# Build
npx eas build --platform android
npx eas build --platform ios
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Indodax](https://indodax.com/) for real-time BTC/IDR API
- [TradingView](https://tradingview.com/) for professional chart widgets
- [Firebase](https://firebase.google.com/) for backend services
- [Expo](https://expo.dev/) for amazing development tools

---

<div align="center">
  
Made with ❤️ for Bitcoin hodlers

**[⬆ back to top](#-bitichil)**

</div>
