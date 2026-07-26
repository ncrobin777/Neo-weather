import React, { useState } from 'react';
import type { Settings } from '../types';
import { X, Key, Share2, Check, AlertTriangle, Download } from 'lucide-react';
import html2canvas from 'html2canvas';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onUpdateSettings: (newSettings: Settings) => void;
  dashboardRefId: string;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  dashboardRefId
}) => {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [apiMode, setApiMode] = useState(settings.apiMode);
  const [apiProvider, setApiProvider] = useState(settings.apiProvider || 'WeatherAPI');
  const [shareLoading, setShareLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync state with settings when modal is opened
  React.useEffect(() => {
    if (isOpen) {
      setApiKey(settings.apiKey);
      setApiMode(settings.apiMode);
      setApiProvider(settings.apiProvider || 'WeatherAPI');
      setSuccessMsg(null);
      setErrorMsg(null);
    }
  }, [isOpen, settings]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    // If live mode is selected, check if API key is present
    if (apiMode === 'Live' && !apiKey.trim()) {
      setErrorMsg('API Key is required to run in Live mode.');
      return;
    }

    onUpdateSettings({
      ...settings,
      apiKey: apiKey.trim(),
      apiMode,
      apiProvider
    });

    setSuccessMsg('Settings updated successfully!');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleExportConfigFile = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "neo_weather_config.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setSuccessMsg('Local config file downloaded!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Failed to export config:', err);
      setErrorMsg('Failed to export config file.');
    }
  };

  const handleUnitToggle = (field: 'temperatureUnit' | 'speedUnit', value: 'C' | 'F' | 'kmh' | 'mph') => {
    onUpdateSettings({
      ...settings,
      [field]: value
    });
  };

  // Screenshot and download/share logic
  const handleShareDashboard = async () => {
    setShareLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const dashboardElement = document.getElementById(dashboardRefId);
      if (!dashboardElement) {
        throw new Error('Dashboard element not found for screenshot');
      }

      // Render dashboard to canvas using html2canvas
      // Note: hide interactive non-visual bottom nav or other overlays
      const canvas = await html2canvas(dashboardElement, {
        useCORS: true,
        allowTaint: true,
        scale: 2, // high quality
        backgroundColor: null, // transparent to let background linear gradient show
        ignoreElements: (el) => {
          // Ignore modals and nav bars
          return el.classList.contains('bottom-nav-container') || el.classList.contains('modal-overlay');
        }
      });

      const dataUrl = canvas.toDataURL('image/png');

      // Check if native navigator.share is supported with files (Mobile Web / PWA / Android wrapped)
      if (navigator.share && navigator.canShare) {
        // Convert base64 dataUrl to File
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'weather-dashboard.png', { type: 'image/png' });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Neo Weather Dashboard',
            text: 'Check out the weather on my premium Aero Glass app!'
          });
          setSuccessMsg('Shared successfully!');
          setTimeout(() => setSuccessMsg(null), 3000);
          setShareLoading(false);
          return;
        }
      }

      // Fallback: direct download link trigger
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `neo-weather-${new Date().toISOString().slice(0, 10)}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setSuccessMsg('Dashboard image downloaded!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Screenshot share error:', err);
      setErrorMsg('Failed to capture dashboard image');
    } finally {
      setShareLoading(false);
    }
  };

  return (
    <div className={`modal-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ height: 'auto' }}>
        <div className="modal-drag-handle" />

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Settings & Customization</h2>
          <button 
            className="touch-active"
            onClick={onClose}
            style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Status indicators */}
        {successMsg && (
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', color: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Check size={14} />
            <span>{successMsg}</span>
          </div>
        )}
        
        {errorMsg && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', color: '#fca5a5', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <AlertTriangle size={14} />
            <span>{errorMsg}</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Section 1: User Metrics Settings */}
          <div>
            <h3 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
              Unit Configuration
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Temperature Unit */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px' }}>Temperature Unit</span>
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <button 
                    onClick={() => handleUnitToggle('temperatureUnit', 'C')}
                    style={{ background: settings.temperatureUnit === 'C' ? 'rgba(255,255,255,0.15)' : 'transparent', border: 'none', color: '#fff', fontSize: '12px', fontWeight: 600, padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Celsius (°C)
                  </button>
                  <button 
                    onClick={() => handleUnitToggle('temperatureUnit', 'F')}
                    style={{ background: settings.temperatureUnit === 'F' ? 'rgba(255,255,255,0.15)' : 'transparent', border: 'none', color: '#fff', fontSize: '12px', fontWeight: 600, padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Fahrenheit (°F)
                  </button>
                </div>
              </div>

              {/* Speed Unit */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px' }}>Wind Speed Unit</span>
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <button 
                    onClick={() => handleUnitToggle('speedUnit', 'kmh')}
                    style={{ background: settings.speedUnit === 'kmh' ? 'rgba(255,255,255,0.15)' : 'transparent', border: 'none', color: '#fff', fontSize: '12px', fontWeight: 600, padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    km/h
                  </button>
                  <button 
                    onClick={() => handleUnitToggle('speedUnit', 'mph')}
                    style={{ background: settings.speedUnit === 'mph' ? 'rgba(255,255,255,0.15)' : 'transparent', border: 'none', color: '#fff', fontSize: '12px', fontWeight: 600, padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    mph
                  </button>
                </div>
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }} />

          {/* Section 2: API Keys Config */}
          <form onSubmit={handleSaveSettings}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <Key size={14} color="var(--text-secondary)" />
              <h3 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Weather API Settings
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Mode Toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px' }}>Data Fetch Mode</span>
                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <button 
                    type="button"
                    onClick={() => setApiMode('Mock')}
                    style={{ background: apiMode === 'Mock' ? 'rgba(255,255,255,0.15)' : 'transparent', border: 'none', color: '#fff', fontSize: '12px', fontWeight: 600, padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Mock Data
                  </button>
                  <button 
                    type="button"
                    onClick={() => setApiMode('Live')}
                    style={{ background: apiMode === 'Live' ? 'rgba(255,255,255,0.15)' : 'transparent', border: 'none', color: '#fff', fontSize: '12px', fontWeight: 600, padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Live API
                  </button>
                </div>
              </div>

              {/* Provider Selection */}
              {apiMode === 'Live' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px' }}>API Provider</span>
                  <div style={{ display: 'flex', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <button 
                      type="button"
                      onClick={() => setApiProvider('WeatherAPI')}
                      style={{ background: apiProvider === 'WeatherAPI' ? 'rgba(255,255,255,0.15)' : 'transparent', border: 'none', color: '#fff', fontSize: '12px', fontWeight: 600, padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}
                    >
                      WeatherAPI
                    </button>
                    <button 
                      type="button"
                      onClick={() => setApiProvider('OpenWeatherMap')}
                      style={{ background: apiProvider === 'OpenWeatherMap' ? 'rgba(255,255,255,0.15)' : 'transparent', border: 'none', color: '#fff', fontSize: '12px', fontWeight: 600, padding: '6px 12px', borderRadius: '8px', cursor: 'pointer' }}
                    >
                      OpenWeather
                    </button>
                  </div>
                </div>
              )}

              {/* API Key input */}
              {apiMode === 'Live' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {apiProvider === 'WeatherAPI' ? 'WeatherAPI.com Key' : 'OpenWeatherMap Key'}
                  </label>
                  <input
                    type="password"
                    placeholder={`Enter ${apiProvider === 'WeatherAPI' ? 'WeatherAPI' : 'OpenWeatherMap'} Key...`}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      padding: '10px 14px',
                      color: '#fff',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                  <span style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
                    API keys are stored locally on your device storage.
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                <button
                  type="submit"
                  className="touch-active"
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '12px',
                    color: '#fff',
                    padding: '12px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Apply & Save Settings
                </button>

                <button
                  type="button"
                  onClick={handleExportConfigFile}
                  className="touch-active"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '12px',
                    color: 'rgba(255, 255, 255, 0.85)',
                    padding: '10px',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Download size={14} />
                  <span>Backup Config File (.json)</span>
                </button>
              </div>
            </div>
          </form>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }} />

          {/* Section 3: Save and Share Dashboard */}
          <div>
            <h3 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
              Dashboard Sharing
            </h3>

            <button
              onClick={handleShareDashboard}
              disabled={shareLoading}
              className="touch-active"
              style={{
                width: '100%',
                background: 'linear-gradient(90deg, #4cc9f0, #4895ef)',
                border: 'none',
                borderRadius: '16px',
                color: '#fff',
                padding: '14px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 15px rgba(76, 201, 240, 0.25)',
                opacity: shareLoading ? 0.7 : 1
              }}
            >
              {shareLoading ? (
                <span>Generating Image...</span>
              ) : (
                <>
                  <Share2 size={16} />
                  <span>Save / Share Dashboard</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
