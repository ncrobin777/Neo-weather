import React, { useState } from 'react';
import type { WeatherData } from '../types';
import { Wind, Droplets } from 'lucide-react';

interface InteractiveHubProps {
  weatherData: WeatherData;
}

export const InteractiveHub: React.FC<InteractiveHubProps> = ({ weatherData }) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const { daily, aqi, wind, uv, rain } = weatherData;

  // 1. Calculate min/max range for the 7-day forecast temp bars
  const minWeekTemp = Math.min(...daily.map(d => d.minTemp));
  const maxWeekTemp = Math.max(...daily.map(d => d.maxTemp));
  const weekRange = maxWeekTemp - minWeekTemp || 1;

  // 2. AQI Gauge Parameters
  const aqiRadius = 45;
  const aqiCircumference = 2 * Math.PI * aqiRadius;
  const aqiPercent = Math.min(aqi.aqi / 500, 1);
  const aqiDashoffset = aqiCircumference - aqiPercent * aqiCircumference;

  // AQI color mapping
  const getAqiColor = (val: number) => {
    if (val <= 50) return '#4cc9f0'; // Good (Blue/Teal)
    if (val <= 100) return '#e9c46a'; // Moderate (Yellow)
    if (val <= 150) return '#f4a261'; // Orange
    if (val <= 200) return '#e76f51'; // Red
    return '#b5179e'; // Purple/Hazardous
  };

  // 3. UV Index Gauge Parameters
  // Semi-circle path length: PI * R = PI * 55 ≈ 172.8
  const uvRadius = 50;
  const uvCircumference = Math.PI * uvRadius;
  const uvPercent = Math.min(uv.index / 12, 1);
  const uvDashoffset = uvCircumference - uvPercent * uvCircumference;

  // Compute position of UV dot on semi-circle
  // Angle starts at 180 degrees (left) and goes to 0 degrees (right)
  const angle = Math.PI - uvPercent * Math.PI;
  const dotX = 65 + uvRadius * Math.cos(angle);
  const dotY = 65 - uvRadius * Math.sin(angle);

  return (
    <div className="glass-panel" style={{ padding: '16px' }}>
      {/* 3-segment tab header */}
      <div className="tab-header">
        <button 
          className={`tab-btn touch-active ${activeTab === 0 ? 'active' : ''}`}
          onClick={() => setActiveTab(0)}
        >
          Forecast
        </button>
        <button 
          className={`tab-btn touch-active ${activeTab === 1 ? 'active' : ''}`}
          onClick={() => setActiveTab(1)}
        >
          Air & Wind
        </button>
        <button 
          className={`tab-btn touch-active ${activeTab === 2 ? 'active' : ''}`}
          onClick={() => setActiveTab(2)}
        >
          UV & Rain
        </button>
      </div>

      {/* Tab Panels */}
      <div className="hub-content-transition">
        {/* TAB 1: 1-Week Forecast */}
        {activeTab === 0 && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {daily.map((day, idx) => {
              // Calculate day temp bar position & width percentages
              const barLeft = ((day.minTemp - minWeekTemp) / weekRange) * 100;
              const barWidth = ((day.maxTemp - day.minTemp) / weekRange) * 100;

              return (
                <div 
                  key={idx} 
                  style={{
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    fontSize: '14px',
                    fontWeight: 500
                  }}
                >
                  {/* Day Title */}
                  <div style={{ width: '70px', color: idx === 0 ? '#fff' : 'var(--text-secondary)' }}>
                    {day.day}
                  </div>
                  
                  {/* Icon & Rain Chance */}
                  <div style={{ width: '65px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '18px' }}>{day.icon}</span>
                    {day.rainChance > 10 ? (
                      <span style={{ fontSize: '10px', color: '#4cc9f0', fontWeight: 600 }}>
                        {day.rainChance}%
                      </span>
                    ) : (
                      <span style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>-</span>
                    )}
                  </div>

                  {/* Temp Bar */}
                  <div style={{ display: 'flex', alignItems: 'center', flex: 1, justifyContent: 'flex-end' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', width: '28px', textAlign: 'right' }}>
                      {day.minTemp}°
                    </span>
                    
                    <div className="temp-bar-container">
                      <div 
                        className="temp-bar-fill" 
                        style={{ 
                          left: `${barLeft}%`, 
                          width: `${Math.max(barWidth, 4)}%` // min width 4% to ensure visibility
                        }}
                      />
                    </div>

                    <span style={{ fontSize: '12px', fontWeight: 600, width: '28px', textAlign: 'left' }}>
                      {day.maxTemp}°
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: Air Quality & Wind Speed */}
        {activeTab === 1 && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-around', 
                alignItems: 'center',
                padding: '10px 0'
              }}
            >
              {/* Left Column: AQI Radial Circle */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px' }}>
                  Air Quality
                </div>
                <div className="aqi-circular-container">
                  <svg className="aqi-svg" viewBox="0 0 100 100">
                    <circle className="aqi-track" cx="50" cy="50" r={aqiRadius} />
                    <circle 
                      className="aqi-fill" 
                      cx="50" 
                      cy="50" 
                      r={aqiRadius} 
                      stroke={getAqiColor(aqi.aqi)}
                      strokeDasharray={aqiCircumference}
                      strokeDashoffset={aqiDashoffset}
                    />
                  </svg>
                  <div className="aqi-value-text">
                    {aqi.aqi}
                    <span>AQI</span>
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: getAqiColor(aqi.aqi) }}>
                    {aqi.label}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {aqi.details}
                  </div>
                </div>
              </div>

              {/* Vertical Divider */}
              <div style={{ width: '1px', height: '110px', background: 'rgba(255, 255, 255, 0.1)' }} />

              {/* Right Column: Rotating Wind Compass */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px' }}>
                  Wind Status
                </div>
                
                <div className="compass-container">
                  <span className="compass-direction-label compass-label-n">N</span>
                  <span className="compass-direction-label compass-label-e">E</span>
                  <span className="compass-direction-label compass-label-s">S</span>
                  <span className="compass-direction-label compass-label-w">W</span>
                  
                  {/* Needle */}
                  <div 
                    className="compass-needle" 
                    style={{ transform: `rotate(${wind.degree}deg)` }}
                  />
                  
                  {/* Central speed display */}
                  <div className="compass-wind-stats">
                    <Wind size={14} color="var(--text-secondary)" style={{ marginBottom: '2px' }} />
                    <span style={{ fontSize: '14px', fontWeight: 700 }}>{wind.speed}</span>
                    <span style={{ fontSize: '8px', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                      {wind.direction}
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'center', fontSize: '10px', color: 'var(--text-secondary)' }}>
                  Gusts up to <strong style={{ color: '#fff' }}>{wind.gust}</strong>
                </div>
              </div>
            </div>

            {/* 24-Hour Wind Velocity Graph */}
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Wind size={12} color="#4cc9f0" />
                <span>24-Hour Wind Speed Trend</span>
              </div>

              <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '6px', scrollbarWidth: 'none' }}>
                {weatherData.hourly.map((h, i) => {
                  const speed = h.windSpeed ?? wind.speed;
                  const maxSpeed = Math.max(...weatherData.hourly.map(item => item.windSpeed ?? wind.speed), 1);
                  const barHeight = Math.max(12, Math.round((speed / maxSpeed) * 45));

                  return (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '42px', gap: '4px' }}>
                      <span style={{ fontSize: '10px', fontWeight: 600, color: '#4cc9f0' }}>{speed}</span>
                      <div style={{ width: '100%', height: '50px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                        <div style={{
                          width: '14px',
                          height: `${barHeight}px`,
                          borderRadius: '6px',
                          background: 'linear-gradient(180deg, #4cc9f0 0%, rgba(76, 201, 240, 0.2) 100%)',
                          transition: 'height 0.3s ease'
                        }} />
                      </div>
                      <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>{h.windDir || 'N'}</span>
                      <span style={{ fontSize: '9px', color: 'var(--text-tertiary)' }}>{h.time}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: UV Index & Rain Meter */}
        {activeTab === 2 && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-around', 
                alignItems: 'center',
                padding: '10px 0'
              }}
            >
              {/* Left Column: UV Parabolic Arc */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px' }}>
                  UV Index
                </div>
                
                <div className="uv-arc-container">
                  <svg className="uv-arc-svg" viewBox="0 0 130 90">
                    <defs>
                      <linearGradient id="uv-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#4cc9f0" />
                        <stop offset="50%" stopColor="#f4a261" />
                        <stop offset="100%" stopColor="#f72585" />
                      </linearGradient>
                    </defs>
                    {/* Track path: arc radius 50 */}
                    <path 
                      className="uv-arc-track" 
                      d="M 15 65 A 50 50 0 0 1 115 65" 
                    />
                    <path 
                      className="uv-arc-fill" 
                      d="M 15 65 A 50 50 0 0 1 115 65" 
                      strokeDashoffset={uvDashoffset}
                    />
                    {/* Rotating pointer dot */}
                    <circle 
                      className="uv-arc-dot"
                      cx={dotX}
                      cy={dotY}
                      r="5"
                    />
                  </svg>
                  <div className="uv-index-value">
                    {uv.index}
                    <span>{uv.label}</span>
                  </div>
                </div>

                <div style={{ fontSize: '10px', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '-10px' }}>
                  {uv.countdownText}
                </div>
              </div>

              {/* Vertical Divider */}
              <div style={{ width: '1px', height: '110px', background: 'rgba(255, 255, 255, 0.1)' }} />

              {/* Right Column: Liquid Rain Volume */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px' }}>
                  Rain Meter
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {/* Liquid Visual container */}
                  <div className="rain-liquid-container">
                    {/* Falling Raindrops */}
                    <div className="rain-drop" style={{ left: '20%', animationDelay: '0s' }} />
                    <div className="rain-drop" style={{ left: '50%', animationDelay: '0.4s' }} />
                    <div className="rain-drop" style={{ left: '80%', animationDelay: '0.8s' }} />
                    
                    <div 
                      className="rain-liquid-fill" 
                      style={{ height: `${Math.max(rain.probability, 5)}%` }} // min height 5% to show blue base
                    />
                  </div>

                  {/* Digital readings */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', fontWeight: 700 }}>
                      <Droplets size={14} color="#4cc9f0" />
                      <span>{rain.volume} mm</span>
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {rain.probability}% Chance
                    </div>
                    <div style={{ fontSize: '9px', color: 'var(--text-tertiary)', maxWidth: '80px', lineHeight: '1.2' }}>
                      Accumulated volume today
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 24-Hour Hourly Rain & Precipitation Graph */}
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.5px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Droplets size={12} color="#4cc9f0" />
                <span>24-Hour Hourly Precipitation Graph</span>
              </div>

              <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '6px', scrollbarWidth: 'none' }}>
                {weatherData.hourly.map((h, i) => {
                  const chance = h.rainChance ?? 0;
                  const mm = h.precipMm ?? 0;
                  const maxMm = Math.max(...weatherData.hourly.map(item => item.precipMm ?? 0), 1);
                  const barHeight = Math.max(8, Math.round((mm / maxMm) * 45));

                  return (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '42px', gap: '4px' }}>
                      <span style={{ fontSize: '10px', fontWeight: 600, color: chance > 30 ? '#4cc9f0' : 'rgba(255,255,255,0.4)' }}>
                        {mm > 0 ? `${mm}mm` : `${chance}%`}
                      </span>
                      <div style={{ width: '100%', height: '50px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                        <div style={{
                          width: '14px',
                          height: `${barHeight}px`,
                          borderRadius: '6px',
                          background: chance > 50 
                            ? 'linear-gradient(180deg, #4361ee 0%, #4cc9f0 100%)'
                            : 'linear-gradient(180deg, rgba(76, 201, 240, 0.4) 0%, rgba(76, 201, 240, 0.1) 100%)',
                          transition: 'height 0.3s ease'
                        }} />
                      </div>
                      <span style={{ fontSize: '9px', color: 'var(--text-tertiary)' }}>{h.time}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
