import { useState, useEffect } from 'react';
import type { SavedLocation, Settings, WeatherData, WeatherAlert } from './types';
import { HeroSection } from './components/HeroSection';
import { HourlyForecast } from './components/HourlyForecast';
import { InteractiveHub } from './components/InteractiveHub';
import { RadarMap } from './components/RadarMap';
import { BottomNavBar } from './components/BottomNavBar';
import { LocationModal } from './components/LocationModal';
import { SettingsModal } from './components/SettingsModal';
import { ApiSetupModal } from './components/ApiSetupModal';
import { fetchWeatherData } from './services/weatherService';
import { CloudLightning, X, WifiOff, Loader2 } from 'lucide-react';

const DEFAULT_LOCATIONS: SavedLocation[] = [
  { id: 'ny', name: 'New York', lat: 40.7128, lon: -74.0060, country: 'United States' },
  { id: 'ldn', name: 'London', lat: 51.5074, lon: -0.1278, country: 'United Kingdom' },
  { id: 'del', name: 'Delhi', lat: 28.6139, lon: 77.2090, country: 'India' },
  { id: 'dxb', name: 'Dubai', lat: 25.2048, lon: 55.2708, country: 'United Arab Emirates' },
  { id: 'ber', name: 'Berlin', lat: 52.5200, lon: 13.4050, country: 'Germany' }
];

const DEFAULT_SETTINGS: Settings = {
  temperatureUnit: 'C',
  speedUnit: 'kmh',
  apiMode: 'Mock',
  apiKey: '',
  apiProvider: 'WeatherAPI'
};

const getAssetUrl = (path: string): string => {
  const base = import.meta.env.BASE_URL || '/';
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${base}${cleanPath}`;
};

function App() {
  // Load States from Local Storage
  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>(() => {
    const raw = localStorage.getItem('neo_saved_locations');
    return raw ? JSON.parse(raw) : DEFAULT_LOCATIONS;
  });

  const [activeLocation, setActiveLocation] = useState<SavedLocation>(() => {
    const raw = localStorage.getItem('neo_active_location');
    if (raw) return JSON.parse(raw);
    const rawSaved = localStorage.getItem('neo_saved_locations');
    const parsedSaved = rawSaved ? JSON.parse(rawSaved) : DEFAULT_LOCATIONS;
    return parsedSaved[0];
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const raw = localStorage.getItem('neo_settings');
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  });

  // Check if first-time launch API setup modal should pop up
  const [isFirstLaunchSetupOpen, setIsFirstLaunchSetupOpen] = useState<boolean>(() => {
    return localStorage.getItem('neo_api_setup_completed') !== 'true';
  });

  // UI / Logic States
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Modals Visibility
  const [isLocationsOpen, setIsLocationsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeAlert, setActiveAlert] = useState<WeatherAlert | null>(null);

  // Sync to Local Storage
  useEffect(() => {
    localStorage.setItem('neo_saved_locations', JSON.stringify(savedLocations));
  }, [savedLocations]);

  useEffect(() => {
    localStorage.setItem('neo_active_location', JSON.stringify(activeLocation));
  }, [activeLocation]);

  useEffect(() => {
    localStorage.setItem('neo_settings', JSON.stringify(settings));
  }, [settings]);

  // Online / Offline Status Events
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch Weather Data Effect
  useEffect(() => {
    let active = true;

    async function loadData() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchWeatherData(activeLocation, settings);
        if (active) {
          setWeatherData(data);
        }
      } catch (err: any) {
        if (active) {
          setError(err.message || 'Failed to fetch weather data');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [activeLocation, settings]);

  const handleForceRefresh = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherData(activeLocation, settings, true);
      setWeatherData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to sync fresh weather data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteFirstLaunchSetup = (newSettings: Settings) => {
    setSettings(newSettings);
    localStorage.setItem('neo_api_setup_completed', 'true');
    setIsFirstLaunchSetupOpen(false);
  };

  // Map Condition String to local background image path with GitHub Pages base URL resolution
  const getWeatherBackgroundImage = (condText: string | undefined): string => {
    if (!condText) return getAssetUrl('backgrounds/partly%20cloudy.jpg');
    const text = condText.toLowerCase();

    if (text.includes('thunderstorm') || text.includes('storm')) return getAssetUrl('backgrounds/Thunderstorm.jpg');
    if (text.includes('heavy rain') || text.includes('torrential')) return getAssetUrl('backgrounds/Heavy%20rain.jpg');
    if (text.includes('rain') || text.includes('drizzle') || text.includes('shower') || text.includes('showers')) return getAssetUrl('backgrounds/Rain.jpg');
    if (text.includes('cloudy') || text.includes('overcast') || text.includes('mist') || text.includes('fog') || text.includes('haze')) return getAssetUrl('backgrounds/Fog.jpg');
    if (text.includes('wind') || text.includes('breezy') || text.includes('gale')) return getAssetUrl('backgrounds/windy.jpg');
    if (text.includes('sunny') || text.includes('clear')) return getAssetUrl('backgrounds/Sunny.jpg');

    return getAssetUrl('backgrounds/partly%20cloudy.jpg');
  };

  // Saved Location Mutators
  const handleAddLocation = (loc: SavedLocation) => {
    if (savedLocations.length >= 10) return;
    setSavedLocations(prev => [...prev, loc]);
  };

  const handleDeleteLocation = (id: string) => {
    // If active location is being deleted, fallback to another
    const itemIndex = savedLocations.findIndex(s => s.id === id);
    const newList = savedLocations.filter(s => s.id !== id);
    setSavedLocations(newList);

    if (activeLocation.id === id) {
      const fallbackLoc = newList[itemIndex - 1] || newList[0] || DEFAULT_LOCATIONS[0];
      setActiveLocation(fallbackLoc);
    }
  };

  const handleUpdateSettings = (newSettings: Settings) => {
    setSettings(newSettings);
  };

  // Background Theme Class (fallback gradient only during loading/error states)
  const bgClass = weatherData ? '' : 'weather-partly-cloudy';

  return (
    <div 
      className={`app-container ${bgClass}`} 
      id="dashboard-main-view"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(11, 15, 25, 0.6) 0%, rgba(11, 15, 25, 0.6) 100%), url("${getWeatherBackgroundImage(weatherData?.conditionText)}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        animation: 'none'
      }}
    >
      {/* Visual Ambient Glow Overlay */}
      <div className="bg-overlay" />

      {/* Offline Status Warning Bar */}
      {isOffline && (
        <div className="offline-banner">
          <WifiOff size={14} />
          <span>Running Offline. Displaying cached weather records.</span>
        </div>
      )}

      {/* First Time Launch API Setup Onboarding Modal */}
      <ApiSetupModal
        isOpen={isFirstLaunchSetupOpen}
        onComplete={handleCompleteFirstLaunchSetup}
        currentSettings={settings}
      />

      {/* Scrollable Main Layout */}
      {isLoading ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <Loader2 size={36} className="spin" color="#4cc9f0" />
          <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>
            Syncing Atmosphere...
          </span>
        </div>
      ) : error ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '30px', textAlign: 'center', gap: '16px' }}>
          <CloudLightning size={48} color="#ef4444" />
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>Atmospheric Sync Failed</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{error}</p>
          </div>
          <button
            onClick={() => {
              // Toggle mock data as temporary fallback
              setSettings(prev => ({ ...prev, apiMode: 'Mock' }));
              setError(null);
            }}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '12px',
              padding: '10px 16px',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Switch to Offline Mock Mode
          </button>
        </div>
      ) : weatherData ? (
        <div className="dashboard-content" id="dashboard-scroll-content">
          {/* A. Hero Section (Current Temp, high/low, alerts, cache badge & sync) */}
          <HeroSection 
            weatherData={weatherData} 
            onAlertTap={() => setActiveAlert(weatherData.alert || null)}
            onRefresh={handleForceRefresh} 
          />

          {/* B. Hourly horizontal scroll capsules */}
          <HourlyForecast hourly={weatherData.hourly} />

          {/* C. The Central 3-Tab interactive gauges container */}
          <InteractiveHub weatherData={weatherData} />

          {/* D. Leaflet Map Radar Section */}
          <RadarMap 
            lat={activeLocation.lat} 
            lon={activeLocation.lon} 
            locationName={weatherData.activeLocation} 
          />
        </div>
      ) : null}

      {/* E. Floating concaved curved bottom navbar */}
      <BottomNavBar 
        onLocationsTap={() => setIsLocationsOpen(true)} 
        onSettingsTap={() => setIsSettingsOpen(true)} 
      />

      {/* Location manager modal sheet */}
      <LocationModal
        isOpen={isLocationsOpen}
        onClose={() => setIsLocationsOpen(false)}
        savedLocations={savedLocations}
        activeLocation={activeLocation}
        onSelectLocation={setActiveLocation}
        onAddLocation={handleAddLocation}
        onDeleteLocation={handleDeleteLocation}
        settings={settings}
      />

      {/* Settings metrics modal sheet */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        dashboardRefId="dashboard-main-view"
      />

      {/* Detailed Severe Weather Alert Modal Sheet */}
      {activeAlert && (
        <div className="modal-overlay open" onClick={() => setActiveAlert(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ height: 'auto', maxHeight: '75vh' }}>
            <div className="modal-drag-handle" />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
              <div>
                <span 
                  style={{
                    display: 'inline-block',
                    fontSize: '9px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: activeAlert.severity === 'extreme' ? '#ef4444' : '#f59e0b',
                    background: activeAlert.severity === 'extreme' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    marginBottom: '6px'
                  }}
                >
                  {activeAlert.severity} alert
                </span>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', lineHeight: '1.3' }}>
                  {activeAlert.event}
                </h2>
              </div>
              
              <button 
                onClick={() => setActiveAlert(null)}
                style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '8px' }}>
              <span>Issued by: <strong>{activeAlert.sender}</strong></span>
              <br />
              <span>Effective: <strong>{activeAlert.start}</strong> to <strong>{activeAlert.end}</strong></span>
            </div>

            <div 
              style={{ 
                overflowY: 'auto', 
                fontSize: '13px', 
                lineHeight: '1.6', 
                color: 'rgba(255,255,255,0.85)', 
                background: 'rgba(255,255,255,0.04)', 
                padding: '14px', 
                borderRadius: '12px', 
                border: '1px solid rgba(255,255,255,0.06)' 
              }}
            >
              {activeAlert.description}
            </div>

            <button 
              className="touch-active"
              onClick={() => setActiveAlert(null)}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '12px',
                color: '#fff',
                padding: '12px',
                fontSize: '13px',
                fontWeight: 600,
                marginTop: '16px',
                cursor: 'pointer'
              }}
            >
              Acknowledge & Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
