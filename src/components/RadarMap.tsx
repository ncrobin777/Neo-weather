import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CloudRain, Wind, Compass } from 'lucide-react';

interface RadarMapProps {
  lat: number;
  lon: number;
  locationName: string;
}

export const RadarMap: React.FC<RadarMapProps> = ({ lat, lon, locationName }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const radarLayerRef = useRef<L.TileLayer | null>(null);
  const windLayerRef = useRef<L.TileLayer | null>(null);
  const locationMarkerRef = useRef<L.Circle | null>(null);
  
  const [layerMode, setLayerMode] = useState<'radar' | 'wind'>('radar');
  const [currentTimestamp, setCurrentTimestamp] = useState<number | null>(null);

  // 1. Fetch RainViewer Timestamps for Radar
  useEffect(() => {
    fetch('https://api.rainviewer.com/public/weather-maps.json')
      .then(res => res.json())
      .then(data => {
        if (data && data.radar && data.radar.past) {
          const pastTimes = data.radar.past.map((item: any) => item.time);
          if (pastTimes.length > 0) {
            setCurrentTimestamp(pastTimes[pastTimes.length - 1]); // Get most recent
          }
        }
      })
      .catch(err => {
        console.error('Error fetching RainViewer timestamps, using local time fallback:', err);
        // Fallback to a static timestamp (approximate epoch time)
        const mockTime = Math.floor(Date.now() / 1000) - (Math.floor(Date.now() / 1000) % 600);
        setCurrentTimestamp(mockTime);
      });
  }, []);

  // 2. Initialize Leaflet Map
  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;

    // Dark styled basemap (CartoDB Dark Matter)
    const baseMap = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView([lat, lon], 9);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(baseMap);

    leafletMap.current = baseMap;

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, [lat, lon]);

  // 3. Handle Location Updates
  useEffect(() => {
    const map = leafletMap.current;
    if (!map) return;

    // Fly to new location
    map.flyTo([lat, lon], 9, {
      animate: true,
      duration: 1.5
    });

    // Remove old marker
    if (locationMarkerRef.current) {
      locationMarkerRef.current.remove();
    }

    // Add glowing circular marker in the center
    const marker = L.circle([lat, lon], {
      radius: 12000,
      color: '#4cc9f0',
      fillColor: '#4cc9f0',
      fillOpacity: 0.35,
      weight: 1.5
    }).addTo(map);

    locationMarkerRef.current = marker;
  }, [lat, lon]);

  // 4. Update Layers based on Toggle (Radar vs Wind/Satellite)
  useEffect(() => {
    const map = leafletMap.current;
    if (!map || !currentTimestamp) return;

    // Clear existing overlay layers
    if (radarLayerRef.current) radarLayerRef.current.remove();
    if (windLayerRef.current) windLayerRef.current.remove();

    if (layerMode === 'radar') {
      // Add RainViewer radar layer
      const radarUrl = `https://tilecache.rainviewer.com/v2/radar/${currentTimestamp}/256/{z}/{x}/{y}/2/1_1.png`;
      const radarLayer = L.tileLayer(radarUrl, {
        opacity: 0.6,
        zIndex: 10
      }).addTo(map);
      
      radarLayerRef.current = radarLayer;
    } else {
      // Use RainViewer satellite cloud cover layer as a beautiful representation for wind streams/clouds
      const satelliteUrl = `https://tilecache.rainviewer.com/v2/satellite/${currentTimestamp}/256/{z}/{x}/{y}/2/0_0.png`;
      const windLayer = L.tileLayer(satelliteUrl, {
        opacity: 0.5,
        zIndex: 10
      }).addTo(map);

      windLayerRef.current = windLayer;
    }
  }, [layerMode, currentTimestamp, lat, lon]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '8px' }}>
      <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '1px', paddingLeft: '4px' }}>
        Live Weather Radar ({locationName})
      </div>

      <div className="radar-map-container glass-panel" style={{ padding: 0 }}>
        {/* Leaflet container mountpoint */}
        <div ref={mapRef} />

        {/* Floating overlay toggle buttons */}
        <div className="radar-toggles">
          <button 
            className={`radar-toggle-btn touch-active ${layerMode === 'radar' ? 'active' : ''}`}
            onClick={() => setLayerMode('radar')}
          >
            <CloudRain size={12} />
            <span>Rain Radar</span>
          </button>
          
          <button 
            className={`radar-toggle-btn touch-active ${layerMode === 'wind' ? 'active' : ''}`}
            onClick={() => setLayerMode('wind')}
          >
            <Wind size={12} />
            <span>Wind Streams</span>
          </button>
        </div>

        {/* Floating details banner */}
        <div 
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '6px 10px',
            borderRadius: '8px',
            fontSize: '10px',
            fontWeight: 500,
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            pointerEvents: 'none',
            zIndex: 1000
          }}
        >
          <Compass size={10} className="spin-slow" />
          <span>Real-time weather tracking overlay</span>
        </div>
      </div>
    </div>
  );
};
