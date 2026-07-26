export interface SavedLocation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  country?: string;
  state?: string;
}

export interface WeatherAlert {
  event: string;
  sender: string;
  description: string;
  start: string; // Formatting standard date
  end: string;
  severity: 'low' | 'moderate' | 'severe' | 'extreme';
}

export interface HourlyForecast {
  time: string; // e.g., "1 AM"
  temp: number;
  conditionText: string;
  icon: string;
  rainChance?: number; // % chance of rain
  precipMm?: number;   // precipitation volume in mm
  windSpeed?: number;  // wind speed in active unit
  windDir?: string;    // wind direction (e.g. N, NE, SW)
}

export interface DailyForecast {
  day: string; // e.g., "Mon"
  date: string; // e.g., "Jul 12"
  maxTemp: number;
  minTemp: number;
  conditionText: string;
  icon: string;
  rainChance: number; // percentage
}

export interface AirQuality {
  aqi: number; // 0-500 (US EPA AQI)
  label: string; // e.g., "Good", "Moderate", "Poor"
  details: string; // e.g., "Low Health Risk"
}

export interface WindData {
  speed: number; // relative to active speed unit
  direction: string; // e.g. "NNE"
  degree: number; // 0 - 360
  gust: number; // gusts speed
}

export interface UVData {
  index: number; // 0 - 11+
  label: string; // e.g. "Low", "Moderate", "Very High"
  sunrise: string; // e.g. "05:42 AM"
  sunset: string; // e.g. "07:18 PM"
  countdownText: string; // e.g. "Sunset in 3h 12m"
}

export interface RainMeterData {
  volume: number; // mm
  probability: number; // %
}

export interface WeatherData {
  activeLocation: string;
  currentTemp: number;
  conditionText: string;
  high: number;
  low: number;
  icon: string;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  aqi: AirQuality;
  wind: WindData;
  uv: UVData;
  rain: RainMeterData;
  alert?: WeatherAlert;
  isCached?: boolean;
  cachedAt?: number;
}

export interface Settings {
  temperatureUnit: 'C' | 'F';
  speedUnit: 'kmh' | 'mph';
  apiMode: 'Mock' | 'Live';
  apiKey: string;
  apiProvider: 'WeatherAPI' | 'OpenWeatherMap';
}
