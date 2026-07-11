import React from 'react';
import type { HourlyForecast as HourlyType } from '../types';

interface HourlyForecastProps {
  hourly: HourlyType[];
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ hourly }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '8px' }}>
      <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '1px', paddingLeft: '4px' }}>
        Hourly Forecast
      </div>
      
      {/* Scrollable capsule cards row */}
      <div 
        style={{
          display: 'flex',
          gap: '12px',
          overflowX: 'auto',
          padding: '6px 2px 12px 2px',
          WebkitOverflowScrolling: 'touch',
          scrollSnapType: 'x mandatory',
          overscrollBehaviorX: 'contain'
        }}
      >
        {hourly.map((hour, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 10px',
              borderRadius: '26px',
              background: 'rgba(255, 255, 255, 0.06)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              width: '64px',
              flexShrink: 0,
              scrollSnapAlign: 'start',
              height: '110px',
              transition: 'transform 0.2s ease'
            }}
            className="touch-active"
          >
            {/* Time */}
            <div style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-secondary)' }}>
              {hour.time}
            </div>
            
            {/* Icon */}
            <div style={{ fontSize: '24px', margin: '4px 0' }}>
              {hour.icon}
            </div>
            
            {/* Temp */}
            <div style={{ fontSize: '14px', fontWeight: 600 }}>
              {hour.temp}°
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
