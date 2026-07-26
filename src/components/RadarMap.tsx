import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CloudRain, Wind, Compass, Plus, Minus } from 'lucide-react';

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
  const [radarHost, setRadarHost] = useState<string>('https://tilecache.rainviewer.com');
  const [radarPath, setRadarPath] = useState<string | null>(null);
  const [satPath, setSatPath] = useState<string | null>(null);

  // 1. Fetch RainViewer Timestamps and Hashed Paths for Radar & Satellite
  useEffect(() => {
    fetch('https://api.rainviewer.com/public/weather-maps.json')
      .then(res => res.json())
      .then(data => {
        if (data) {
          if (data.host) setRadarHost(data.host);
          if (data.radar && data.radar.past && data.radar.past.length > 0) {
            const lastRadar = data.radar.past[data.radar.past.length - 1];
            setRadarPath(lastRadar.path);
          }
          if (data.satellite && data.satellite.infrared && data.satellite.infrared.length > 0) {
            const lastSat = data.satellite.infrared[data.satellite.infrared.length - 1];
            setSatPath(lastSat.path);
          }
        }
      })
      .catch(err => {
        console.error('Error fetching RainViewer weather maps JSON:', err);
      });
  }, []);

  // 2. Initialize Leaflet Map
  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;

    // Dark styled basemap (CartoDB Dark Matter)
    const baseMap = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView([lat, lon], 8);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
      maxNativeZoom: 18,
      minZoom: 1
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
    map.flyTo([lat, lon], 8, {
      animate: true,
      duration: 1.2
    });

    // Remove old marker
    if (locationMarkerRef.current) {
      locationMarkerRef.current.remove();
    }

    // Add glowing circular marker in the center
    const marker = L.circle([lat, lon], {
      radius: 15000,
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
    if (!map) return;

    // Clear existing overlay layers
    if (radarLayerRef.current) radarLayerRef.current.remove();
    if (windLayerRef.current) windLayerRef.current.remove();

    if (layerMode === 'radar' && radarPath) {
      // Add RainViewer live radar tile layer using exact path from weather-maps.json
      const radarUrl = `${radarHost}${radarPath}/256/{z}/{x}/{y}/2/1_1.png`;
      const radarLayer = L.tileLayer(radarUrl, {
        opacity: 0.7,
        maxNativeZoom: 12,
        maxZoom: 18,
        minZoom: 1,
        zIndex: 10
      }).addTo(map);
      
      radarLayerRef.current = radarLayer;
    } else if (layerMode === 'wind') {
      const activePath = satPath || radarPath;
      if (activePath) {
        // Use RainViewer satellite cloud cover layer for wind streams/clouds
        const satelliteUrl = `${radarHost}${activePath}/256/{z}/{x}/{y}/0/0_0.png`;
        const windLayer = L.tileLayer(satelliteUrl, {
          opacity: 0.6,
          maxNativeZoom: 12,
          maxZoom: 18,
          minZoom: 1,
          zIndex: 10
        }).addTo(map);

        windLayerRef.current = windLayer;
      }
    }
  }, [layerMode, radarHost, radarPath, satPath, lat, lon]);

  const handleZoomIn = () => {
    if (leafletMap.current) {
      leafletMap.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (leafletMap.current) {
      leafletMap.current.zoomOut();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '8px' }}>
      <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '1px', paddingLeft: '4px' }}>
        Live Weather Radar ({locationName})
      </div>

      <div className="radar-map-container glass-panel" style={{ padding: 0, position: 'relative' }}>
        {/* Leaflet container mountpoint */}
        <div ref={mapRef} style={{ width: '100%', height: '100%', borderRadius: 'inherit' }} />

        {/* Floating overlay layer toggle buttons */}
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

        {/* Floating Glass Zoom In / Out Buttons */}
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          zIndex: 1000
        }}>
          <button
            onClick={handleZoomIn}
            className="touch-active"
            title="Zoom In"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <Plus size={16} />
          </button>
          <button
            onClick={handleZoomOut}
            className="touch-active"
            title="Zoom Out"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <Minus size={16} />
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
