import React from 'react';
import type { WeatherData } from '../types';
import { AlertTriangle, MapPin, ChevronRight } from 'lucide-react';

interface HeroSectionProps {
  weatherData: WeatherData;
  onAlertTap: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ weatherData, onAlertTap }) => {
  const { activeLocation, currentTemp, conditionText, high, low, alert } = weatherData;

  // Set color styling based on alert severity
  const getAlertStyle = () => {
    if (!alert) return {};
    switch (alert.severity) {
      case 'extreme':
        return { border: '1px solid rgba(239, 68, 68, 0.4)', background: 'rgba(239, 68, 68, 0.15)' };
      default:
        return { border: '1px solid rgba(245, 158, 11, 0.4)', background: 'rgba(245, 158, 11, 0.12)' };
    }
  };

  const getAlertIconColor = () => {
    if (!alert) return '#fff';
    switch (alert.severity) {
      case 'extreme':
        return '#ef4444';
      default:
        return '#f59e0b';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {/* Conditionally Render Pulse Alert Banner */}
      {alert && (
        <div 
          className="alert-banner touch-active" 
          onClick={onAlertTap}
          style={getAlertStyle()}
        >
          <div className="alert-pulse-dot" style={{ backgroundColor: getAlertIconColor(), boxShadow: `0 0 10px ${getAlertIconColor()}` }} />
          <AlertTriangle size={18} color={getAlertIconColor()} style={{ flexShrink: 0 }} />
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {alert.event}
            </div>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {alert.description}
            </div>
          </div>
          <ChevronRight size={16} color="rgba(255,255,255,0.5)" />
        </div>
      )}

      {/* Main Temperature Displays */}
      <div style={{ textAlign: 'center', margin: '15px 0 20px 0' }} className="fade-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '8px' }}>
          <MapPin size={18} color="rgba(255, 255, 255, 0.85)" />
          <h1 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '0.5px', textShadow: '0 2px 4px rgba(0,0,0,0.15)' }}>
            {activeLocation}
          </h1>
        </div>
        
        <div style={{ fontSize: '84px', fontWeight: 300, lineHeight: 1, margin: '5px 0', position: 'relative', display: 'inline-block' }}>
          {currentTemp}
          <span style={{ fontSize: '38px', fontWeight: 300, position: 'absolute', top: '5px' }}>°</span>
        </div>

        <div style={{ fontSize: '18px', fontWeight: 500, color: 'rgba(255, 255, 255, 0.9)', marginBottom: '4px' }}>
          {conditionText}
        </div>

        <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
          H: {high}° &nbsp;•&nbsp; L: {low}°
        </div>
      </div>
    </div>
  );
};
