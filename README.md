# RideCompare - Hyderabad Edition 🚗💨

A premium, mobile-first ride-hailing aggregator built for personal use. Compare live prices and ETAs from **Uber**, **Ola**, and **Rapido** in one place.

![Premium UI](https://img.shields.io/badge/UI-Premium-blueviolet)
![Location](https://img.shields.io/badge/Focus-Hyderabad-orange)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

- **Smart Aggregation**: Compare Bike, Auto, and Car prices across all major providers.
- **Priority Sorting**: Automatically prioritizes **Bikes (Rapido > Ola > Uber)** at the top.
- **Hyderabad Optimized**: Strict bounding box filtering for accurate local suggestions.
- **Free Location Services**: Powered by Leaflet and Photon (OpenStreetMap) - no expensive Google API keys required.
- **Mobile First**: Designed specifically for a premium mobile browser experience.
- **Smart Fallback**: IP-based geolocation fallback if GPS is blocked by the browser.

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Framer Motion, Lucide Icons, Leaflet.
- **Backend**: Python, FastAPI, Uvicorn.
- **APIs**: Photon (Search/Reverse Geocoding), IPAPI (Fallback Location).

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Backend Setup
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate  # On Windows
source venv/bin/activate # On Mac/Linux
pip install fastapi uvicorn httpx pydantic
python main.py
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev -- --host
```

### 3. Mobile Testing
1. Connect your phone and PC to the **same Wi-Fi**.
2. Find your PC's local IP address (e.g., `192.168.1.71`).
3. Open `http://YOUR_IP:5173` on your mobile browser.

## 📁 Project Structure
- `/backend`: FastAPI server with price simulation and sorting logic.
- `/frontend`: React application with premium dark-mode UI and map integration.

## 📝 License
MIT
