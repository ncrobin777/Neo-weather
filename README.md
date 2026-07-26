# 🌤️ Neo Weather — Aero Glass Weather PWA

A premium, mobile-first weather application designed with a modern **Aero Glass (Glassmorphic) Design System**. Featuring live weather maps, rotating wind compasses, 24-hour forecasting trends, and dynamic rain visualizers with jiggling water physics.

![Neo Weather Main Screen](public/screenshot.png)

---

## ✨ Features

- **📺 Aero Glass Aesthetics**: Stunning translucent cards, vibrant backdrops, and dynamic animated background gradients that shift in real-time to match current weather conditions (Sunny, Rainy, Cloudy, Windy, Heavy Rain, Thunderstorm).
- **🗺️ Live Weather Radar Map**: Powered by Leaflet.js and RainViewer. Track real-time storm systems, cloud coverage, and wind streams in your local area.
- **🧭 Dynamic Air & Wind Compass**:
  - Air Quality Index (AQI) dial showing real-time atmospheric health.
  - A responsive 360° rotating wind direction compass needle.
  - A 24-hour historical wind speed velocity graph.
- **💧 Smart Rain & UV Beaker**:
  - Interactive UV index arc meter.
  - Custom liquid beaker rain meter featuring falling raindrops and dual-wave jiggling liquid physics representing precipitation probability.
- **📈 Advanced 7-Day Forecast**: Visualized temperature gradient bars reflecting daily lows and highs.
- **⚙️ Preferences Manager**: Seamless toggle settings for Temperature units (°C/°F) and Wind Speed units (km/h / mph).
- **📲 Mobile-First PWA**: Completely responsive layout designed for iOS/Android homescreens with full offline fallback cache capabilities.

---

## 🛠️ Technology Stack

- **Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vite.dev/)
- **Styling**: Vanilla CSS (Tailored variables for custom backdrop-filters and glassmorphism)
- **Map engine**: [Leaflet.js](https://leafletjs.com/) with OpenStreetMap & RainViewer layers
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 📲 How to Install as a PWA

Neo Weather is a fully compliant Progressive Web App (PWA). You can install it on your device and launch it directly in standalone mode.

### 📱 iOS (Safari)
1. Open the deployed app link in **Safari**.
2. Tap the **Share** button (box with an up-arrow at the bottom).
3. Scroll down and select **Add to Home Screen**.
4. Confirm by tapping **Add**.

### 🤖 Android (Chrome)
1. Open the app link in **Chrome**.
2. Tap the **three-dot menu** button in the top right.
3. Tap **Install app** or **Add to Home screen**.
4. Follow the on-screen prompts to complete.

### 💻 Desktop (Chrome/Edge)
1. Click the **Install Icon** on the right side of the address bar.
2. Select **Install**.

---

## 🚀 Setup & Local Development

### Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/ncrobin777/Neo-weather.git
   cd Neo-weather
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
5. Deploy to GitHub Pages:
   ```bash
   npm run deploy
   ```
