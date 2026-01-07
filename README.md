# RideCompare: Hyderabad Edition 🚗💨

A high-performance, premium-grade ride-hailing aggregator designed for personal use. **RideCompare** allows you to compare real-time price estimates and ETAs from **Uber**, **Ola**, and **Rapido** on a single, mobile-optimized dashboard.

---

## 📖 Overview (Non-Technical)
Finding the cheapest ride in a busy city like Hyderabad often involves switching between three different apps, wasting time and battery. **RideCompare** solves this by bringing all options into one screen. 

Whether you're looking for the fastest **Rapido Bike** or the cheapest **Uber Auto**, this app sorts the best deals for you instantly. It's built to feel like a premium native app but runs entirely in your mobile browser.

---

## ✨ Key Features
- **Unified Comparison**: View Uber, Ola, and Rapido prices side-by-side.
- **Smart Sorting**: Automatically prioritizes **Bikes** at the top, followed by **Autos**, then **Cars**.
- **Hyderabad Precision**: Search results are strictly filtered for Hyderabad (Gachibowli, Madhapur, etc.) using geographic bounding boxes.
- **Interactive Map**: Toggle a dark-mode map to pin your pickup or drop-off location manually.
- **Zero-Cost Infrastructure**: Uses 100% free open-source mapping and search APIs.
- **Mobile-First UX**: Glassmorphic design, smooth animations, and thumb-friendly navigation.

---

## ⚙️ How It Works (The Logic)

### 1. The Aggregation Flow
When you hit "Compare Prices", the following happens:
1.  **Parallel Requests**: The backend triggers simultaneous requests to the Uber, Ola, and Rapido service layers.
2.  **Normalization**: Raw data from different providers is converted into a standard format (Type, Price, ETA, Provider).
3.  **Priority Sorting**: Results are sorted using a multi-level key:
    - **Category**: Bike > Auto > Car.
    - **Provider**: Rapido > Ola > Uber.
    - **Price**: Cheapest within the same category/provider.

### 2. Location Intelligence
- **Search**: Uses the **Photon API** (OpenStreetMap) with a strict `bbox` (Bounding Box) to ensure you don't get results from other cities.
- **Geolocation**:
    - **Primary**: Uses browser GPS (`navigator.geolocation`).
    - **Fallback**: If GPS is blocked (common on mobile browsers over HTTP), it uses **IP-based geolocation** via `ipapi.co` to find your approximate area in Hyderabad.
- **Reverse Geocoding**: When you drop a pin on the map, the app converts those coordinates into a readable address instantly.

---

## 🛠️ Technical Tech Stack

### Frontend (The "Face")
- **React 19**: Modern UI library for a fast, reactive experience.
- **Vite**: Ultra-fast build tool and development server.
- **Tailwind CSS**: Utility-first CSS for the premium dark-mode aesthetic.
- **Framer Motion**: Handles all smooth transitions and card animations.
- **Leaflet & React-Leaflet**: Open-source mapping engine (replaces expensive Google Maps).
- **Lucide React**: High-quality, consistent iconography.

### Backend (The "Brain")
- **Python 3.11+**: The core language for data processing.
- **FastAPI**: A modern, high-performance web framework for building APIs.
- **Uvicorn**: Lightning-fast ASGI server implementation.
- **Pydantic**: Robust data validation and settings management.

### External APIs (The "Data")
- **Photon API**: Free search and geocoding based on OpenStreetMap.
- **CartoDB**: Provides the sleek "Dark Matter" map tiles.
- **IPAPI**: Provides fallback location data when GPS is unavailable.

---

## 📂 Directory Structure

```text
ride-compare/
├── backend/
│   ├── main.py            # FastAPI server & Aggregation logic
│   ├── venv/              # Python Virtual Environment
│   └── requirements.txt   # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main UI logic & Map integration
│   │   ├── index.css      # Tailwind & Global styles
│   │   └── main.jsx       # React entry point
│   ├── tailwind.config.js # Design system configuration
│   └── package.json       # Frontend dependencies
├── README.md              # Project documentation
└── .gitignore             # Files to exclude from Git
```

---

## 🚀 Installation & Setup

### 1. Clone & Backend Setup
```bash
# Navigate to backend
cd backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\activate  # Windows

# Install dependencies
pip install fastapi uvicorn httpx pydantic

# Start the backend
python main.py
```

### 2. Frontend Setup
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the frontend with network access
npm run dev -- --host
```

---

## 📱 Mobile Testing Guide (Crucial)
To use this on your phone:
1.  Connect your **phone and PC to the same Wi-Fi**.
2.  Note your PC's **Local IP** (e.g., `192.168.1.71`).
3.  Open your mobile browser and go to: `http://192.168.1.71:5173`.
4.  **Allow Location**: If prompted, allow location access. If blocked by the browser, the app will automatically use your IP to find you in Hyderabad.

---

## 🗺️ Future Roadmap
- [ ] Integration with real Uber/Ola/Rapido private APIs (requires API keys).
- [ ] Price drop alerts via browser notifications.
- [ ] History of previous searches for one-tap booking.
- [ ] Integration with Google Maps for real-time traffic data.

---

## 📝 License
This project is for **personal use only**. All ride-hailing logos and names are trademarks of their respective owners. Built with ❤️ for the Hyderabad community.
