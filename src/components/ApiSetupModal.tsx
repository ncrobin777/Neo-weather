import React, { useState } from 'react';
import type { Settings } from '../types';
import { Key, Download, Check, Sparkles, ShieldCheck, Cpu } from 'lucide-react';

interface ApiSetupModalProps {
  isOpen: boolean;
  onComplete: (newSettings: Settings) => void;
  currentSettings: Settings;
}

export const ApiSetupModal: React.FC<ApiSetupModalProps> = ({
  isOpen,
  onComplete,
  currentSettings
}) => {
  const [apiMode, setApiMode] = useState<'Mock' | 'Live'>(currentSettings.apiMode || 'Mock');
  const [apiProvider, setApiProvider] = useState<'WeatherAPI' | 'OpenWeatherMap'>(currentSettings.apiProvider || 'WeatherAPI');
  const [apiKey, setApiKey] = useState(currentSettings.apiKey || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = (exportFile: boolean = false) => {
    setErrorMsg(null);
    if (apiMode === 'Live' && !apiKey.trim()) {
      setErrorMsg('Please enter a valid API key to use Live mode, or select Free Mock Mode.');
      return;
    }

    const updatedSettings: Settings = {
      ...currentSettings,
      apiMode,
      apiProvider,
      apiKey: apiKey.trim()
    };

    if (exportFile) {
      try {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(updatedSettings, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "neo_weather_config.json");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      } catch (e) {
        console.error('Failed to export local config file:', e);
      }
    }

    onComplete(updatedSettings);
  };

  return (
    <div className="modal-overlay open" style={{ zIndex: 1000, alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div 
        className="modal-sheet fade-in" 
        style={{ 
          height: 'auto', 
          maxHeight: '85vh', 
          overflowY: 'auto', 
          borderRadius: '28px', 
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
          transform: 'none'
        }}
      >
        <div className="modal-drag-handle" style={{ marginTop: '0px', marginBottom: '20px' }} />

        {/* Modal Title Banner */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(76, 201, 240, 0.2) 0%, rgba(67, 97, 238, 0.2) 100%)',
            border: '1px solid rgba(76, 201, 240, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px auto'
          }}>
            <Sparkles size={28} color="#4cc9f0" />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '6px', letterSpacing: '0.3px' }}>
            Welcome to Neo Weather
          </h2>
          <p style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.7)', padding: '0 10px' }}>
            Configure your weather data source. Once set, your settings will be remembered and saved locally.
          </p>
        </div>

        {errorMsg && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '12px',
            padding: '10px 14px',
            color: '#fca5a5',
            fontSize: '12px',
            marginBottom: '16px'
          }}>
            {errorMsg}
          </div>
        )}

        {/* Mode Selector Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
          {/* Card 1: Free Mock Mode */}
          <div 
            onClick={() => setApiMode('Mock')}
            style={{
              padding: '16px',
              borderRadius: '16px',
              border: apiMode === 'Mock' ? '2px solid #4cc9f0' : '1px solid rgba(255, 255, 255, 0.1)',
              background: apiMode === 'Mock' ? 'rgba(76, 201, 240, 0.1)' : 'rgba(255, 255, 255, 0.04)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Cpu size={22} color={apiMode === 'Mock' ? '#4cc9f0' : 'rgba(255, 255, 255, 0.6)'} />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700 }}>Quick Start (Mock Mode)</div>
                <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.6)' }}>
                  No API key required. Instant demo data.
                </div>
              </div>
            </div>
            {apiMode === 'Mock' && <Check size={18} color="#4cc9f0" />}
          </div>

          {/* Card 2: Live API Mode */}
          <div 
            onClick={() => setApiMode('Live')}
            style={{
              padding: '16px',
              borderRadius: '16px',
              border: apiMode === 'Live' ? '2px solid #4cc9f0' : '1px solid rgba(255, 255, 255, 0.1)',
              background: apiMode === 'Live' ? 'rgba(76, 201, 240, 0.1)' : 'rgba(255, 255, 255, 0.04)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Key size={22} color={apiMode === 'Live' ? '#4cc9f0' : 'rgba(255, 255, 255, 0.6)'} />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700 }}>Live Weather API Key</div>
                <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.6)' }}>
                  Fetch real-time atmospheric data.
                </div>
              </div>
            </div>
            {apiMode === 'Live' && <Check size={18} color="#4cc9f0" />}
          </div>
        </div>

        {/* Live Mode API Details */}
        {apiMode === 'Live' && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '20px'
          }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255, 255, 255, 0.8)', display: 'block', marginBottom: '8px' }}>
              Select API Provider
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
              <button
                type="button"
                onClick={() => setApiProvider('WeatherAPI')}
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  border: apiProvider === 'WeatherAPI' ? '1px solid #4cc9f0' : '1px solid rgba(255,255,255,0.15)',
                  background: apiProvider === 'WeatherAPI' ? 'rgba(76, 201, 240, 0.2)' : 'rgba(0,0,0,0.2)',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                WeatherAPI.com
              </button>
              <button
                type="button"
                onClick={() => setApiProvider('OpenWeatherMap')}
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  border: apiProvider === 'OpenWeatherMap' ? '1px solid #4cc9f0' : '1px solid rgba(255,255,255,0.15)',
                  background: apiProvider === 'OpenWeatherMap' ? 'rgba(76, 201, 240, 0.2)' : 'rgba(0,0,0,0.2)',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                OpenWeatherMap
              </button>
            </div>

            <label style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255, 255, 255, 0.8)', display: 'block', marginBottom: '6px' }}>
              {apiProvider} API Key
            </label>
            <input
              type="password"
              placeholder={`Enter your ${apiProvider} key...`}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '10px',
                background: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#fff',
                fontSize: '13px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            onClick={() => handleSave(false)}
            className="touch-active"
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #4cc9f0 0%, #4361ee 100%)',
              border: 'none',
              color: '#fff',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 15px rgba(76, 201, 240, 0.3)'
            }}
          >
            <ShieldCheck size={18} />
            <span>Save & Start Application</span>
          </button>

          <button
            onClick={() => handleSave(true)}
            className="touch-active"
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '14px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: 'rgba(255, 255, 255, 0.9)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Download size={16} />
            <span>Save & Export Local File (.json)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
