import React from 'react';
import { MapPin, Settings as SettingsIcon } from 'lucide-react';

interface BottomNavBarProps {
  onLocationsTap: () => void;
  onSettingsTap: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ onLocationsTap, onSettingsTap }) => {
  const [dragOffset, setDragOffset] = React.useState(0);
  const startYRef = React.useRef<number | null>(null);

  // Mouse / Pointer / Touch Drag Up logic
  const handleDragStart = (clientY: number) => {
    startYRef.current = clientY;
  };

  const handleDragMove = (clientY: number) => {
    if (startYRef.current === null) return;
    const diffY = startYRef.current - clientY;
    if (diffY > 0) {
      // Limit visual pull displacement to max 25px
      setDragOffset(Math.min(diffY, 25));
    }
    // If pulled up by more than 20px, trigger settings menu
    if (diffY > 20) {
      onSettingsTap();
      handleDragEnd();
    }
  };

  const handleDragEnd = () => {
    startYRef.current = null;
    setDragOffset(0);
  };

  return (
    <>
      {/* Hidden SVG definer for responsive clipPath */}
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

        {/* Interactive Grab Handle Pill (Click & Drag/Scroll Up for PC and Mobile) */}
        <div 
          className="nav-center-pill touch-active"
          onClick={onSettingsTap}
          onMouseDown={(e) => handleDragStart(e.clientY)}
          onMouseMove={(e) => {
            if (e.buttons === 1) handleDragMove(e.clientY);
          }}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          onTouchStart={(e) => handleDragStart(e.touches[0].clientY)}
          onTouchMove={(e) => handleDragMove(e.touches[0].clientY)}
          onTouchEnd={handleDragEnd}
          style={{
            transform: `translate(-50%, ${-dragOffset}px)`,
            transition: startYRef.current === null ? 'transform 0.25s cubic-bezier(0.25, 1, 0.5, 1)' : 'none',
            cursor: 'grab'
          }}
          title="Click or swipe up for Settings"
        />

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
