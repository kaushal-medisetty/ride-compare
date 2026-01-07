import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Car, Bike, Clock, ChevronRight, Search, Locate, Info, Map as MapIcon, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';

// Fix for Leaflet marker icons in React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const API_BASE = `http://${window.location.hostname}:8000`;
const HYD_BBOX = "78.217,17.196,78.607,17.596";
const HYD_CENTER = { lat: 17.3850, lng: 78.4867 };

function App() {
  const [pickup, setPickup] = useState({ address: '', lat: HYD_CENTER.lat, lng: HYD_CENTER.lng, set: false });
  const [destination, setDestination] = useState({ address: '', lat: HYD_CENTER.lat, lng: HYD_CENTER.lng, set: false });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [mapMode, setMapMode] = useState('pickup');
  const [suggestions, setSuggestions] = useState([]);
  const [activeInput, setActiveInput] = useState(null);
  const [showLocationModal, setShowLocationModal] = useState(false);

  useEffect(() => {
    // Initial attempt to get location
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    setLoading(true);
    setError(null);
    setShowLocationModal(false);

    // 1. Try Browser Geolocation (Works on HTTPS or Localhost)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          await reverseGeocode(latitude, longitude);
        },
        async (err) => {
          console.warn("Browser Geo failed, trying IP-based fallback...", err);
          await getIPLocation();
        },
        { enableHighAccuracy: false, timeout: 5000 }
      );
    } else {
      await getIPLocation();
    }
  };

  const getIPLocation = async () => {
    try {
      // 2. Fallback: IP-based Geolocation (Works over HTTP)
      const res = await axios.get('https://ipapi.co/json/');
      if (res.data.latitude && res.data.longitude) {
        await reverseGeocode(res.data.latitude, res.data.longitude);
      } else {
        throw new Error("IP location failed");
      }
    } catch (e) {
      console.error("IP Geo failed:", e);
      setPickup({ address: 'Hyderabad City', lat: HYD_CENTER.lat, lng: HYD_CENTER.lng, set: true });
      setError("Note: Browser blocked GPS (needs HTTPS). Using city center.");
      setLoading(false);
    }
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await axios.get(`https://photon.komoot.io/reverse?lon=${lng}&lat=${lat}`);
      const address = res.data.features[0]?.properties.name || "Current Location";
      setPickup({ address, lat, lng, set: true });
    } catch (e) {
      setPickup({ address: 'Current Location', lat, lng, set: true });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query, type) => {
    setActiveInput(type);
    if (type === 'pickup') setPickup({ ...pickup, address: query, set: false });
    else setDestination({ ...destination, address: query, set: false });

    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&bbox=${HYD_BBOX}&lat=${HYD_CENTER.lat}&lon=${HYD_CENTER.lng}`;
      const res = await axios.get(url);
      const places = res.data.features.map(f => ({
        address: [f.properties.name, f.properties.district, f.properties.city].filter(Boolean).join(', '),
        lat: f.geometry.coordinates[1],
        lng: f.geometry.coordinates[0]
      }));
      setSuggestions(places);
    } catch (e) {
      console.error("Search failed", e);
    }
  };

  const selectSuggestion = (place) => {
    if (activeInput === 'pickup') setPickup({ ...place, set: true });
    else setDestination({ ...place, set: true });
    setSuggestions([]);
    setActiveInput(null);
  };

  const handleCompare = async () => {
    if (!pickup.set || !destination.set) {
      setError("Please select locations from the suggestions.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_BASE}/api/compare`, { pickup, destination });
      setResults(response.data);
    } catch (err) {
      setError("Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  function MapEvents() {
    useMapEvents({
      click: async (e) => {
        const { lat, lng } = e.latlng;
        try {
          const res = await axios.get(`https://photon.komoot.io/reverse?lon=${lng}&lat=${lat}`);
          const address = res.data.features[0]?.properties.name || `Pinned Location`;
          if (mapMode === 'pickup') setPickup({ address, lat, lng, set: true });
          else setDestination({ address, lat, lng, set: true });
        } catch (err) {
          const coords = { address: `Pinned Location`, lat, lng, set: true };
          if (mapMode === 'pickup') setPickup(coords);
          else setDestination(coords);
        }
      },
    });
    return null;
  }

  function ChangeView({ center }) {
    const map = useMap();
    map.setView(center, map.getZoom());
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans max-w-md mx-auto pb-10 relative">
      <div className="h-12" />

      <header className="px-6 mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tighter bg-gradient-to-br from-white to-gray-500 bg-clip-text text-transparent">
            RIDE<span className="text-blue-500">COMPARE</span>
          </h1>
          <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Hyderabad Edition</p>
        </div>
        <button
          onClick={() => setShowMap(!showMap)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${showMap ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'bg-gray-900 border border-gray-800 text-gray-400'}`}
        >
          <MapIcon size={20} />
        </button>
      </header>

      {/* Map View */}
      <AnimatePresence>
        {showMap && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="px-4 mb-6"
          >
            <div className="relative rounded-[32px] overflow-hidden border border-gray-800 h-[350px] shadow-2xl">
              <MapContainer
                center={[pickup.lat, pickup.lng]}
                zoom={12}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  attribution='&copy; OSM'
                />
                <MapEvents />
                <ChangeView center={[mapMode === 'pickup' ? pickup.lat : destination.lat, mapMode === 'pickup' ? pickup.lng : destination.lng]} />
                {pickup.set && <Marker position={[pickup.lat, pickup.lng]} />}
                {destination.set && <Marker position={[destination.lat, destination.lng]} />}
              </MapContainer>

              <div className="absolute top-4 right-4 z-[1000]">
                <button onClick={() => setShowMap(false)} className="p-2 bg-black/50 backdrop-blur-md rounded-full border border-white/10">
                  <X size={16} />
                </button>
              </div>

              <div className="absolute bottom-6 left-4 right-4 flex gap-3 z-[1000]">
                <button
                  onClick={() => setMapMode('pickup')}
                  className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${mapMode === 'pickup' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/40' : 'bg-black/60 backdrop-blur-xl text-gray-400 border border-white/5'}`}
                >
                  Set Pickup
                </button>
                <button
                  onClick={() => setMapMode('destination')}
                  className={`flex-1 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${mapMode === 'destination' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/40' : 'bg-black/60 backdrop-blur-xl text-gray-400 border border-white/5'}`}
                >
                  Set Drop
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Card */}
      <div className="px-4 mb-8">
        <div className="bg-[#141414] rounded-[32px] p-6 border border-gray-800/50 shadow-2xl relative">
          <div className="space-y-6">
            <div className="flex items-start gap-4 relative">
              <div className="flex flex-col items-center mt-1">
                <div className={`w-3 h-3 rounded-full border-2 transition-colors ${pickup.set ? 'border-blue-500 bg-blue-500' : 'border-gray-700 bg-transparent'}`} />
                <div className="w-0.5 h-12 bg-gray-800 my-1" />
              </div>
              <div className="flex-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Pickup</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={pickup.address}
                    onChange={(e) => handleSearch(e.target.value, 'pickup')}
                    placeholder="Search in Hyderabad..."
                    className="w-full bg-transparent border-none focus:ring-0 text-base p-0 placeholder:text-gray-700 font-medium"
                  />
                  <button onClick={getCurrentLocation} className="p-2 bg-blue-500/10 rounded-xl text-blue-400 hover:bg-blue-500/20 transition-all">
                    <Locate size={16} />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-4 relative">
              <div className="mt-1">
                <div className={`w-3 h-3 rounded-sm transition-colors ${destination.set ? 'bg-purple-500' : 'bg-gray-700'}`} />
              </div>
              <div className="flex-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Destination</label>
                <input
                  type="text"
                  value={destination.address}
                  onChange={(e) => handleSearch(e.target.value, 'destination')}
                  placeholder="Where to?"
                  className="w-full bg-transparent border-none focus:ring-0 text-base p-0 placeholder:text-gray-700 font-medium"
                />
              </div>
            </div>

            {/* Suggestions Dropdown */}
            <AnimatePresence>
              {suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute left-6 right-6 z-[2000] bg-[#1a1a1a] rounded-2xl overflow-hidden border border-gray-800 shadow-2xl mt-[-20px]"
                >
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => selectSuggestion(s)}
                      className="w-full px-4 py-4 text-left hover:bg-gray-800 flex items-center gap-3 transition-colors border-b border-gray-800 last:border-none"
                    >
                      <MapPin size={14} className="text-blue-500 shrink-0" />
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-300 truncate">{s.address.split(',')[0]}</span>
                        <span className="text-[10px] text-gray-500">{s.address.split(',').slice(1).join(',')}</span>
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={handleCompare}
              disabled={loading}
              className="w-full py-4 bg-white text-black rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-200 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 shadow-xl shadow-white/5"
            >
              {loading ? <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" /> : "Compare Best Prices"}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="px-4 space-y-3">
        {error && <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-blue-400 text-xs flex items-center gap-3"><Info size={16} />{error}</div>}
        <AnimatePresence>
          {results.map((ride, index) => (
            <motion.div
              key={`${ride.provider}-${ride.type}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-[#141414] p-4 rounded-2xl border border-gray-800/50 flex items-center justify-between active:bg-gray-900 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${ride.provider === 'Uber' ? 'bg-white/5' : ride.provider === 'Ola' ? 'bg-yellow-500/5' : 'bg-red-500/5'}`}>
                  {ride.type.toLowerCase().includes('bike') ? <Bike size={22} className={ride.provider === 'Rapido' ? 'text-red-500' : 'text-gray-400'} /> : <Car size={22} className={ride.provider === 'Uber' ? 'text-white' : 'text-yellow-400'} />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{ride.type}</span>
                    <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter ${ride.provider === 'Uber' ? 'bg-white/10 text-white' : ride.provider === 'Ola' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-red-500/20 text-red-500'}`}>{ride.provider}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-[10px] mt-0.5"><Clock size={10} /><span>{ride.eta} min away</span></div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-black tracking-tight">₹{ride.price}</div>
                <div className="text-[10px] text-green-500 font-bold">Best Price</div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;
