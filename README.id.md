<div align="center">
  
# ₿ Bitichil

### Aplikasi Pelacak Tabungan Bitcoin untuk Pasangan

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
  <img src="https://img.shields.io/badge/Versi-1.0.0-blue?style=flat-square"/>
</p>

<p align="center">
  <b>Lacak tabungan Bitcoin Anda dengan harga IDR real-time, analitik portofolio, dan animasi yang indah</b>
</p>

<p align="center">
  <a href="#-fitur">Fitur</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-instalasi">Instalasi</a> •
  <a href="#-screenshot">Screenshot</a> •
  <a href="#-lisensi">Lisensi</a>
</p>

<p align="center">
  <a href="./README.md">🇬🇧 English</a>
</p>

</div>

---

## ✨ Fitur

| Fitur | Deskripsi |
|-------|-----------|
| 📊 **Harga Real-time** | Harga Bitcoin live dari **API Indodax** dengan auto-refresh 2 detik |
| 📈 **Grafik TradingView** | Grafik interaktif profesional dari TradingView widget |
| 💰 **Pelacakan Portofolio** | Lacak kepemilikan BTC dengan transaksi beli/jual |
| 👫 **Dual User** | Pelacakan terpisah untuk "Acil" & "Kicil" dengan view gabungan |
| 📈 **Analitik Profit/Loss** | Perhitungan P&L unrealized & realized dengan persentase |
| 💱 **IDR & USD** | Dukungan native Rupiah Indonesia dengan toggle USD |
| 🔐 **Auth Aman** | Firebase Authentication dengan email/password |
| ☁️ **Cloud Sync** | Sinkronisasi data real-time dengan Firebase Realtime Database |
| ✨ **Animasi Halus** | Animasi 60fps dengan React Animated API native |
| 🌙 **Tema Gelap** | Tema gelap indah dengan efek glassmorphism |
| 📳 **Haptic Feedback** | Umpan balik sentuhan pada interaksi |

---

## 🛠 Tech Stack

### Inti

| Teknologi | Versi | Deskripsi |
|-----------|-------|-----------|
| ![React Native](https://img.shields.io/badge/React_Native-61DAFB?style=flat-square&logo=react&logoColor=black) | 0.81.5 | Framework mobile lintas platform |
| ![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white) | 54.0.0 | Platform & tooling pengembangan |
| ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) | 5.9.2 | JavaScript dengan type-safety |

### Backend & API

| Teknologi | Versi | Deskripsi |
|-----------|-------|-----------|
| ![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black) | 12.8.0 | Auth & Realtime Database |
| ![Indodax](https://img.shields.io/badge/Indodax-00A8E8?style=flat-square&logo=bitcoin&logoColor=white) | API v2 | Data harga BTC/IDR real-time |
| ![TradingView](https://img.shields.io/badge/TradingView-131722?style=flat-square&logo=tradingview&logoColor=white) | Widget | Grafik harga profesional |

### UI & Library

| Teknologi | Versi | Deskripsi |
|-----------|-------|-----------|
| ![React Navigation](https://img.shields.io/badge/React_Navigation-654FF0?style=flat-square&logo=react&logoColor=white) | 7.x | Library navigasi |
| ![WebView](https://img.shields.io/badge/WebView-4285F4?style=flat-square&logo=google-chrome&logoColor=white) | 13.15.0 | Embed grafik TradingView |
| ![Gifted Charts](https://img.shields.io/badge/Gifted_Charts-FF6384?style=flat-square&logo=chartdotjs&logoColor=white) | 1.4.70 | Grafik analitik portofolio |

### Library Tambahan

| Library | Kegunaan |
|---------|----------|
| `expo-linear-gradient` | Background gradient |
| `expo-blur` | Efek glassmorphism |
| `expo-haptics` | Haptic feedback |
| `@expo-google-fonts/inter` | Tipografi kustom |
| `react-native-webview` | Embed grafik TradingView |

---

## 📦 Instalasi

### Prasyarat

- Node.js 18+ 
- npm atau yarn
- Aplikasi Expo Go di HP
- Akun Firebase

### Quick Start

```bash
# Clone repository
git clone https://github.com/KittodGG/bitichil.git
cd bitichil

# Install dependencies
npm install

# Konfigurasi environment
cp .env.example .env
# Edit .env dengan kredensial Firebase Anda

# Jalankan development server
npx expo start
```

### Setup Firebase

1. Buat project di [Firebase Console](https://console.firebase.google.com)
2. Aktifkan **Email/Password Authentication**
3. Buat **Realtime Database**
4. Salin config ke file `.env`

Lihat [Panduan Setup Firebase](./docs/FIREBASE_SETUP.md) untuk instruksi lengkap.

---

## 📱 Screenshot

<p align="center">
  <i>Screenshot segera hadir...</i>
</p>

---

## 📁 Struktur Project

```
bitichil/
├── App.tsx                 # Entry point
├── src/
│   ├── components/         # Komponen UI reusable
│   │   ├── common/         # Text, Button, Card, Input
│   │   ├── charts/         # TradingView & grafik harga
│   │   ├── dashboard/      # Widget dashboard (PriceCard)
│   │   └── transactions/   # Kartu transaksi
│   ├── screens/            # Layar aplikasi
│   │   ├── auth/           # Login, Register
│   │   ├── dashboard/      # Halaman utama
│   │   ├── portfolio/      # Portofolio & Detail Asset
│   │   ├── transactions/   # Riwayat transaksi
│   │   └── settings/       # Pengaturan pengguna
│   ├── navigation/         # Setup React Navigation
│   ├── hooks/              # Custom React hooks
│   │   ├── useBitcoinPrice.ts   # Hook harga real-time
│   │   ├── usePortfolio.ts      # Kalkulasi portofolio
│   │   └── useTransactions.ts   # Manajemen transaksi
│   ├── context/            # React Context providers
│   ├── services/           # Firebase & API services
│   │   ├── api/            # Integrasi Indodax API
│   │   └── firebase/       # Config & services Firebase
│   ├── theme/              # Design tokens
│   └── utils/              # Fungsi helper
└── docs/                   # Dokumentasi
```

---

## 🎨 Sistem Desain

### Warna

| Nama | Hex | Penggunaan |
|------|-----|------------|
| Background | `#212529` | Background utama |
| Card | `#2B3035` | Permukaan kartu |
| Accent | `#52B788` | Aksen utama (hijau) |
| Error | `#E5484D` | Status error / harga turun |
| Text | `#F8F9FA` | Teks utama |

### Tipografi

- **Font Family**: Inter (400, 500, 600, 700)
- **Ukuran**: Skala 12px - 32px

---

## 🚀 Scripts

```bash
# Development
npx expo start              # Jalankan dev server
npx expo start --ios        # iOS simulator
npx expo start --android    # Android emulator

# Type checking
npx tsc --noEmit

# Build
npx eas build --platform android
npx eas build --platform ios
```

---

## 📄 Lisensi

Project ini dilisensikan di bawah Lisensi MIT - lihat file [LICENSE](LICENSE) untuk detail.

---

## 🙏 Penghargaan

- [Indodax](https://indodax.com/) untuk API BTC/IDR real-time
- [TradingView](https://tradingview.com/) untuk widget grafik profesional
- [Firebase](https://firebase.google.com/) untuk layanan backend
- [Expo](https://expo.dev/) untuk tools pengembangan yang luar biasa

---

<div align="center">
  
Dibuat dengan ❤️ untuk para hodler Bitcoin

**[⬆ kembali ke atas](#-bitichil)**

</div>
