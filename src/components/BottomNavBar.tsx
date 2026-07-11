import React from 'react';
import { MapPin, Settings as SettingsIcon } from 'lucide-react';

interface BottomNavBarProps {
  onLocationsTap: () => void;
  onSettingsTap: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ onLocationsTap, onSettingsTap }) => {
  return (
    <>
      {/* Hidden SVG definer for responsive clipPath - styled to prevent browser pruning */}
      <svg style={{ position: 'absolute', width: '1px', height: '1px', opacity: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <defs>
          <clipPath id="nav-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0,0 L 0.36,0 C 0.41,0 0.43,0.36 0.50,0.36 C 0.57,0.36 0.59,0 0.64,0 L 1,0 L 1,1 L 0,1 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Floating Bottom Navigation Container */}
      <div className="bottom-nav-container">
        {/* Glassmorphic Background layer (Clipped via SVG path) */}
        <div className="bottom-nav-glass-bg" style={{ clipPath: 'url(#nav-clip)', WebkitClipPath: 'url(#nav-clip)' }} />

        {/* SVG Top Border overlay - responsive stroke */}
        <svg 
          className="bottom-nav-svg-border" 
          viewBox="0 0 100 72" 
          preserveAspectRatio="none"
          width="100%"
          height="100%"
        >
          <path 
            d="M 0,1 L 36,1 C 41,1 43,26 50,26 C 57,26 59,1 64,1 L 100,1" 
            fill="none" 
            stroke="rgba(255, 255, 255, 0.22)" 
            strokeWidth="1.2" 
          />
        </svg>

        {/* Grab Handle or Pill element placed inside cutout */}
        <div className="nav-center-pill" />

        {/* Content Navigation Actions */}
        <div className="bottom-nav-content">
          {/* Left: Saved Locations Button */}
          <button 
            className="nav-icon-btn touch-active" 
            onClick={onLocationsTap}
            aria-label="Manage locations"
          >
            <MapPin size={22} color="rgba(255, 255, 255, 0.85)" />
          </button>

          {/* Right: Settings/API Toggles Button */}
          <button 
            className="nav-icon-btn touch-active" 
            onClick={onSettingsTap}
            aria-label="Settings and options"
          >
            <SettingsIcon size={22} color="rgba(255, 255, 255, 0.85)" />
          </button>
        </div>
      </div>
    </>
  );
};
