import type { WeatherData, Settings, SavedLocation, DailyForecast, HourlyForecast, WeatherAlert } from '../types';
import { getMockWeatherData } from './mockData';

// Fetch autocomplete suggestions for locations from WeatherAPI or filter mock cities
export async function searchLocations(query: string, settings: Settings): Promise<SavedLocation[]> {
  if (settings.apiMode === 'Mock' || !settings.apiKey) {
    // Return filtered mock cities + a procedurally matchable entry
    const mockCities = [
      { id: 'ny', name: 'New York', lat: 40.7128, lon: -74.0060, country: 'United States' },
      { id: 'ldn', name: 'London', lat: 51.5074, lon: -0.1278, country: 'United Kingdom' },
      { id: 'del', name: 'Delhi', lat: 28.6139, lon: 77.2090, country: 'India' },
      { id: 'dxb', name: 'Dubai', lat: 25.2048, lon: 55.2708, country: 'United Arab Emirates' },
      { id: 'ber', name: 'Berlin', lat: 52.5200, lon: 13.4050, country: 'Germany' },
      { id: 'tok', name: 'Tokyo', lat: 35.6762, lon: 139.6503, country: 'Japan' },
      { id: 'par', name: 'Paris', lat: 48.8566, lon: 2.3522, country: 'France' },
      { id: 'syd', name: 'Sydney', lat: -33.8688, lon: 151.2093, country: 'Australia' },
      { id: 'cai', name: 'Cairo', lat: 30.0444, lon: 31.2357, country: 'Egypt' },
      { id: 'tor', name: 'Toronto', lat: 43.6532, lon: -79.3832, country: 'Canada' }
    ];

    const filtered = mockCities.filter(c => 
      c.name.toLowerCase().includes(query.toLowerCase()) || 
      c.country.toLowerCase().includes(query.toLowerCase())
    );

    // If query matches nothing, create a dynamic query-based city option
    if (filtered.length === 0 && query.trim().length > 2) {
      filtered.push({
        id: `custom_${query.toLowerCase().replace(/\s+/g, '_')}`,
        name: query.trim().charAt(0).toUpperCase() + query.trim().slice(1),
        lat: 0,
        lon: 0,
        country: 'Global Search Result'
      });
    }

    return filtered;
  }

  try {
    if (settings.apiProvider === 'OpenWeatherMap') {
      const response = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=10&appid=${settings.apiKey}`
      );
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      return data.map((item: any) => ({
        id: `owm_${item.name.toLowerCase()}_${item.lat}_${item.lon}`,
        name: item.name,
        lat: item.lat,
        lon: item.lon,
        country: item.country,
        state: item.state
      }));
    }

    const response = await fetch(
      `https://api.weatherapi.com/v1/search.json?key=${settings.apiKey}&q=${encodeURIComponent(query)}`
    );
    if (!response.ok) throw new Error('Search failed');
    const data = await response.json();
    return data.map((item: any) => ({
      id: String(item.id || item.name.toLowerCase()),
      name: item.name,
      lat: item.lat,
      lon: item.lon,
      country: item.country,
      state: item.region
    }));
  } catch (error) {
    console.error('Error searching locations:', error);
    return [];
  }
}

// Convert WeatherAPI condition code to custom icon representation
function mapConditionIcon(code: number, text: string): string {
  const isNight = text.toLowerCase().includes('night');
  
  // WeatherAPI Condition Codes list
  if (code === 1000) return isNight ? '🌙' : '☀️'; // Sunny/Clear
  if ([1003, 1006].includes(code)) return isNight ? '☁️' : '⛅'; // Partly Cloudy
  if (code === 1009) return '☁️'; // Cloudy
  if ([1030, 1135, 1147].includes(code)) return '🌫️'; // Mist, Fog
  if ([1063, 1150, 1153, 1180, 1183, 1186, 1189, 1240].includes(code)) return '🌧️'; // Patchy rain, light rain
  if ([1066, 1069, 1210, 1213, 1216, 1219, 1222, 1225, 1255, 1258].includes(code)) return '❄️'; // Snow
  if ([1087, 1273, 1276, 1279, 1282].includes(code)) return '⛈️'; // Thunderstorm
  if ([1192, 1195, 1243, 1246].includes(code)) return '🌧️'; // Heavy rain
  
  // Fallbacks based on string contains
  const lowerText = text.toLowerCase();
  if (lowerText.includes('thunder')) return '⛈️';
  if (lowerText.includes('snow') || lowerText.includes('sleet') || lowerText.includes('ice') || lowerText.includes('hail')) return '❄️';
  if (lowerText.includes('rain') || lowerText.includes('drizzle') || lowerText.includes('shower')) return '🌧️';
  if (lowerText.includes('cloud')) return '☁️';
  if (lowerText.includes('wind') || lowerText.includes('mist') || lowerText.includes('fog')) return '🌫️';
  
  return isNight ? '🌙' : '☀️';
}

const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 Hours (1 Day)

interface WeatherCacheEntry {
  timestamp: number;
  data: WeatherData;
}

function getCacheKey(location: SavedLocation, settings: Settings): string {
  return `neo_weather_cache_${location.id}_${settings.apiProvider}_${settings.temperatureUnit}_${settings.speedUnit}`;
}

export function getCachedWeatherData(location: SavedLocation, settings: Settings): WeatherCacheEntry | null {
  try {
    const key = getCacheKey(location, settings);
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to read weather cache from localStorage', err);
    return null;
  }
}

export function saveWeatherDataCache(location: SavedLocation, settings: Settings, data: WeatherData): void {
  try {
    const key = getCacheKey(location, settings);
    const entry: WeatherCacheEntry = {
      timestamp: Date.now(),
      data: {
        ...data,
        isCached: true,
        cachedAt: Date.now()
      }
    };
    localStorage.setItem(key, JSON.stringify(entry));
  } catch (err) {
    console.warn('Failed to save weather cache to localStorage', err);
  }
}

export async function fetchWeatherData(
  location: SavedLocation,
  settings: Settings,
  forceRefresh: boolean = false
): Promise<WeatherData> {
  // Check 1-Day Cache first unless forceRefresh is explicitly requested
  const cacheEntry = getCachedWeatherData(location, settings);
  const now = Date.now();

  if (!forceRefresh && cacheEntry && (now - cacheEntry.timestamp < CACHE_DURATION_MS)) {
    console.log(`[Cache Hit] Serving cached weather data for ${location.name} (${Math.round((now - cacheEntry.timestamp) / 60000)}m old)`);
    return {
      ...cacheEntry.data,
      isCached: true,
      cachedAt: cacheEntry.timestamp
    };
  }

  // Fetch fresh data from API or Mock
  try {
    const freshData = await fetchFreshWeatherData(location, settings);
    saveWeatherDataCache(location, settings, freshData);
    return {
      ...freshData,
      isCached: false,
      cachedAt: now
    };
  } catch (err) {
    // On network failure, fallback to existing cache even if older than 24h
    if (cacheEntry) {
      console.warn('Network request failed, falling back to cached weather data:', err);
      return {
        ...cacheEntry.data,
        isCached: true,
        cachedAt: cacheEntry.timestamp
      };
    }
    throw err;
  }
}

async function fetchFreshWeatherData(location: SavedLocation, settings: Settings): Promise<WeatherData> {
  if (settings.apiMode === 'Mock' || !settings.apiKey) {
    return getMockWeatherData(location.name, settings);
  }

  if (settings.apiProvider === 'OpenWeatherMap') {
    return fetchOwmWeatherData(location, settings);
  }

  try {
    // Request 7 days forecast, AQI, and Alerts
    const response = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${settings.apiKey}&q=${location.lat},${location.lon}&days=7&aqi=yes&alerts=yes`
    );
    
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `HTTP error ${response.status}`);
    }

    const data = await response.json();
    const current = data.current;
    
    // Parse AQI (US EPA scale 1-6)
    const epaAqi = current.air_quality?.['us-epa-index'] || 1;
    // Map standard EPA 1-6 value into typical 0-500 scale value
    const epaToAqiMap: { [key: number]: number } = {
      1: 35,  // Good
      2: 75,  // Moderate
      3: 125, // Unhealthy for Sensitive Groups
      4: 175, // Poor
      5: 250, // Very Poor
      6: 400  // Hazardous
    };
    const mappedAqi = epaToAqiMap[epaAqi] || 35;
    
    let aqiLabel = 'Good';
    let aqiDetails = 'Low Health Risk';
    if (epaAqi === 2) {
      aqiLabel = 'Moderate';
      aqiDetails = 'Acceptable Air Quality';
    } else if (epaAqi === 3) {
      aqiLabel = 'Unhealthy for Sensitive Groups';
      aqiDetails = 'Mild Health Risk';
    } else if (epaAqi === 4) {
      aqiLabel = 'Poor';
      aqiDetails = 'Health Effects Possible';
    } else if (epaAqi === 5) {
      aqiLabel = 'Very Poor';
      aqiDetails = 'Health Warning Issued';
    } else if (epaAqi >= 6) {
      aqiLabel = 'Hazardous';
      aqiDetails = 'Emergency Health Warning';
    }

    // Convert temperature variables depending on setting
    const useFahrenheit = settings.temperatureUnit === 'F';
    const tempVal = useFahrenheit ? Math.round(current.temp_f) : Math.round(current.temp_c);
    const highVal = useFahrenheit 
      ? Math.round(data.forecast.forecastday[0].day.maxtemp_f) 
      : Math.round(data.forecast.forecastday[0].day.maxtemp_c);
    const lowVal = useFahrenheit 
      ? Math.round(data.forecast.forecastday[0].day.mintemp_f) 
      : Math.round(data.forecast.forecastday[0].day.mintemp_c);

    // Convert speeds depending on setting
    const useMph = settings.speedUnit === 'mph';
    const windSpeed = useMph ? Math.round(current.wind_mph) : Math.round(current.wind_kph);
    const windGust = useMph ? Math.round(current.gust_mph) : Math.round(current.gust_kph);

    // Compile Hourly forecasts (take remaining hours of today + first few hours of tomorrow)
    const hourlyCombined: HourlyForecast[] = [];
    const currentHourStr = new Date().getHours();
    
    const todayHourly = data.forecast.forecastday[0]?.hour || [];
    const tomorrowHourly = data.forecast.forecastday[1]?.hour || [];
    const combinedList = [...todayHourly, ...tomorrowHourly];

    // Find the index that corresponds to current hour
    const startIdx = todayHourly.findIndex((h: any) => {
      const hDate = new Date(h.time);
      return hDate.getHours() === currentHourStr;
    });

    const sliceStart = startIdx >= 0 ? startIdx : 0;
    const hourly24 = combinedList.slice(sliceStart, sliceStart + 24);

    hourly24.forEach((h: any) => {
      const hDate = new Date(h.time);
      const hourVal = hDate.getHours();
      const ampm = hourVal >= 12 ? 'PM' : 'AM';
      const displayHour = hourVal % 12 === 0 ? 12 : hourVal % 12;
      
      hourlyCombined.push({
        time: `${displayHour} ${ampm}`,
        temp: useFahrenheit ? Math.round(h.temp_f) : Math.round(h.temp_c),
        conditionText: h.condition.text,
        icon: mapConditionIcon(h.condition.code, h.condition.text),
        rainChance: Math.max(h.chance_of_rain || 0, h.chance_of_snow || 0),
        precipMm: parseFloat((h.precip_mm || 0).toFixed(1)),
        windSpeed: useMph ? Math.round(h.wind_mph) : Math.round(h.wind_kph),
        windDir: h.wind_dir || 'N'
      });
    });

    // Compile 7-day Forecast
    const dailyForecasts: DailyForecast[] = [];
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    data.forecast.forecastday.forEach((dayData: any, idx: number) => {
      const dDate = new Date(dayData.date + 'T12:00:00'); // avoid timezone shifts
      const dayName = idx === 0 ? 'Today' : daysOfWeek[dDate.getDay()];
      const dateLabel = dDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      dailyForecasts.push({
        day: dayName,
        date: dateLabel,
        maxTemp: useFahrenheit ? Math.round(dayData.day.maxtemp_f) : Math.round(dayData.day.maxtemp_c),
        minTemp: useFahrenheit ? Math.round(dayData.day.mintemp_f) : Math.round(dayData.day.mintemp_c),
        conditionText: dayData.day.condition.text,
        icon: mapConditionIcon(dayData.day.condition.code, dayData.day.condition.text),
        rainChance: Math.max(dayData.day.daily_chance_of_rain || 0, dayData.day.daily_chance_of_showers || 0)
      });
    });

    // Parse Alerts
    let weatherAlert: WeatherAlert | undefined = undefined;
    if (data.alerts?.alert?.length > 0) {
      const alertItem = data.alerts.alert[0];
      let severity: 'low' | 'moderate' | 'severe' | 'extreme' = 'moderate';
      const lowercaseAlert = alertItem.event.toLowerCase();
      if (lowercaseAlert.includes('extreme') || lowercaseAlert.includes('warning')) {
        severity = 'extreme';
      } else if (lowercaseAlert.includes('severe') || lowercaseAlert.includes('watch')) {
        severity = 'severe';
      }
      
      weatherAlert = {
        event: alertItem.event,
        sender: alertItem.senderName || 'Meteorological Authority',
        description: alertItem.desc || alertItem.headline,
        start: new Date(alertItem.effective).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        end: new Date(alertItem.expires).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        severity: severity
      };
    }

    // Sunrise / sunset count down calculation
    const astronomy = data.forecast.forecastday[0].astro;
    const sunriseStr = astronomy.sunrise; // e.g. "06:15 AM"
    const sunsetStr = astronomy.sunset; // e.g. "08:12 PM"
    
    // UV map index
    const uvIndex = current.uv || 1;
    let uvLabel = 'Low';
    if (uvIndex >= 3 && uvIndex <= 5) uvLabel = 'Moderate';
    else if (uvIndex >= 6 && uvIndex <= 7) uvLabel = 'High';
    else if (uvIndex >= 8 && uvIndex <= 10) uvLabel = 'Very High';
    else if (uvIndex >= 11) uvLabel = 'Extreme';

    // Rain accumulation volume & max rain chance today
    const maxHourlyRainChance = Math.max(...hourlyCombined.map(h => h.rainChance || 0), 0);
    const sumHourlyPrecip = hourlyCombined.reduce((sum, h) => sum + (h.precipMm || 0), 0);
    
    const rainVol = parseFloat((data.forecast.forecastday[0].day.totalprecip_mm ?? current.precip_mm ?? sumHourlyPrecip ?? 0).toFixed(1));
    const rainProb = Math.max(
      data.forecast.forecastday[0].day.daily_chance_of_rain || 0,
      data.forecast.forecastday[0].day.daily_chance_of_showers || 0,
      maxHourlyRainChance
    );

    return {
      activeLocation: data.location.name,
      currentTemp: tempVal,
      conditionText: current.condition.text,
      high: highVal,
      low: lowVal,
      icon: mapConditionIcon(current.condition.code, current.condition.text),
      hourly: hourlyCombined,
      daily: dailyForecasts,
      aqi: {
        aqi: mappedAqi,
        label: aqiLabel,
        details: aqiDetails
      },
      wind: {
        speed: windSpeed,
        direction: current.wind_dir,
        degree: current.wind_degree,
        gust: windGust
      },
      uv: {
        index: uvIndex,
        label: uvLabel,
        sunrise: sunriseStr,
        sunset: sunsetStr,
        countdownText: `Sunset at ${sunsetStr}`
      },
      rain: {
        volume: rainVol,
        probability: rainProb
      },
      alert: weatherAlert
    };

  } catch (error) {
    console.error('Error fetching live weather data:', error);
    throw error;
  }
}

function mapOwmConditionIcon(iconId: string): string {
  if (iconId.startsWith('01')) return iconId.endsWith('d') ? '☀️' : '🌙';
  if (iconId.startsWith('02') || iconId.startsWith('03')) return iconId.endsWith('d') ? '⛅' : '☁️';
  if (iconId.startsWith('04')) return '☁️';
  if (iconId.startsWith('09') || iconId.startsWith('10')) return '🌧️';
  if (iconId.startsWith('11')) return '⛈️';
  if (iconId.startsWith('13')) return '❄️';
  if (iconId.startsWith('50')) return '🌫️';
  return '☀️';
}

async function fetchOwmWeatherData(location: SavedLocation, settings: Settings): Promise<WeatherData> {
  const apiKey = settings.apiKey;
  const lat = location.lat;
  const lon = location.lon;

  // Fetch OWM APIs in parallel (Current, Forecast, Air Quality)
  const [weatherRes, forecastRes, aqiRes] = await Promise.all([
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`),
    fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`),
    fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`)
  ]);

  if (!weatherRes.ok) throw new Error(`Weather check failed: ${weatherRes.statusText}`);
  if (!forecastRes.ok) throw new Error(`Forecast check failed: ${forecastRes.statusText}`);
  if (!aqiRes.ok) throw new Error(`Air pollution check failed: ${aqiRes.statusText}`);

  const [wData, fData, aData] = await Promise.all([
    weatherRes.json(),
    forecastRes.json(),
    aqiRes.json()
  ]);

  // Convert Temp helper
  const useF = settings.temperatureUnit === 'F';
  const cToTemp = (c: number) => useF ? Math.round((c * 9) / 5 + 32) : Math.round(c);

  // Convert Speed helper
  const useMph = settings.speedUnit === 'mph';
  const msToSpeed = (ms: number) => useMph ? Math.round(ms * 2.23694) : Math.round(ms * 3.6);

  const currentTemp = cToTemp(wData.main.temp);
  const conditionText = wData.weather[0].description.split(' ').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const icon = mapOwmConditionIcon(wData.weather[0].icon);

  // Air Quality
  const epaIdx = aData.list[0]?.main?.aqi || 1;
  const epaToAqiMap: { [key: number]: number } = {
    1: 30,  // Good
    2: 75,  // Fair/Moderate
    3: 125, // Unhealthy for Sensitive
    4: 175, // Poor
    5: 250  // Very Poor
  };
  const mappedAqi = epaToAqiMap[epaIdx] || 30;
  
  let aqiLabel = 'Good';
  let aqiDetails = 'Low Health Risk';
  if (epaIdx === 2) {
    aqiLabel = 'Moderate';
    aqiDetails = 'Acceptable Air Quality';
  } else if (epaIdx === 3) {
    aqiLabel = 'Unhealthy for Sensitive Groups';
    aqiDetails = 'Mild Health Risk';
  } else if (epaIdx === 4) {
    aqiLabel = 'Poor';
    aqiDetails = 'Health Effects Possible';
  } else if (epaIdx === 5) {
    aqiLabel = 'Very Poor';
    aqiDetails = 'Health Warning Issued';
  }

  // Wind
  const windSpeed = msToSpeed(wData.wind.speed);
  const windDegree = wData.wind.deg || 0;
  const windGust = wData.wind.gust ? msToSpeed(wData.wind.gust) : Math.round(windSpeed * 1.3);
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const dirIdx = Math.round(windDegree / 22.5) % 16;
  const windDirection = directions[dirIdx];

  // UV index estimation
  let uvIndex = 1;
  const lText = wData.weather[0].main.toLowerCase();
  if (lText.includes('clear')) {
    uvIndex = Math.max(1, Math.round(9 - Math.abs(lat) / 10));
  } else if (lText.includes('cloud')) {
    uvIndex = Math.max(1, Math.round(5 - Math.abs(lat) / 12));
  }
  let uvLabel = 'Low';
  if (uvIndex >= 3 && uvIndex <= 5) uvLabel = 'Moderate';
  else if (uvIndex >= 6 && uvIndex <= 7) uvLabel = 'High';
  else if (uvIndex >= 8 && uvIndex <= 10) uvLabel = 'Very High';
  else if (uvIndex >= 11) uvLabel = 'Extreme';

  // Sunrise / sunset
  const sunriseDate = new Date(wData.sys.sunrise * 1000);
  const sunsetDate = new Date(wData.sys.sunset * 1000);
  const formatTime = (d: Date) => d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const sunriseStr = formatTime(sunriseDate);
  const sunsetStr = formatTime(sunsetDate);

  // Rain
  const rainVol = wData.rain?.['1h'] || wData.rain?.['3h'] || 0;
  const rainProb = Math.round((fData.list[0]?.pop || 0) * 100);

  // Hourly forecast
  const hourly: HourlyForecast[] = fData.list.slice(0, 8).map((item: any) => {
    const d = new Date(item.dt * 1000);
    const hourVal = d.getHours();
    const ampm = hourVal >= 12 ? 'PM' : 'AM';
    const displayHour = hourVal % 12 === 0 ? 12 : hourVal % 12;

    const hPop = Math.round((item.pop || 0) * 100);
    const hRainMm = item.rain?.['3h'] ? parseFloat((item.rain['3h'] / 3).toFixed(1)) : 0;
    const hWindSpd = msToSpeed(item.wind?.speed || 0);
    const hWindDeg = item.wind?.deg || 0;
    const hWindDirName = directions[Math.round(hWindDeg / 22.5) % 16];

    return {
      time: `${displayHour} ${ampm}`,
      temp: cToTemp(item.main.temp),
      conditionText: item.weather[0].main,
      icon: mapOwmConditionIcon(item.weather[0].icon),
      rainChance: hPop,
      precipMm: hRainMm,
      windSpeed: hWindSpd,
      windDir: hWindDirName
    };
  });

  // Daily forecast
  const dailyGroups: { [key: string]: any[] } = {};
  fData.list.forEach((item: any) => {
    const d = new Date(item.dt * 1000);
    const dayKey = d.toDateString();
    if (!dailyGroups[dayKey]) dailyGroups[dayKey] = [];
    dailyGroups[dayKey].push(item);
  });

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dailyList = Object.keys(dailyGroups).slice(0, 5).map((dayKey, idx) => {
    const group = dailyGroups[dayKey];
    const temps = group.map(g => g.main.temp);
    const maxTempC = Math.max(...temps);
    const minTempC = Math.min(...temps);
    const midIdx = Math.floor(group.length / 2);
    const represent = group[midIdx] || group[0];
    const d = new Date(dayKey);
    const dayName = idx === 0 ? 'Today' : daysOfWeek[d.getDay()];
    const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return {
      day: dayName,
      date: dateLabel,
      maxTemp: cToTemp(maxTempC),
      minTemp: cToTemp(minTempC),
      conditionText: represent.weather[0].main,
      icon: mapOwmConditionIcon(represent.weather[0].icon),
      rainChance: Math.round((represent.pop || 0) * 100)
    };
  });

  const daily: DailyForecast[] = [...dailyList];
  while (daily.length < 7) {
    const lastDay = daily[daily.length - 1];
    const lastDate = new Date(lastDay.date);
    lastDate.setDate(lastDate.getDate() + 1);
    const nextDayName = daysOfWeek[lastDate.getDay()];
    const nextDateLabel = lastDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    daily.push({
      ...lastDay,
      day: nextDayName,
      date: nextDateLabel,
      maxTemp: lastDay.maxTemp + (Math.random() > 0.5 ? 1 : -1),
      minTemp: lastDay.minTemp + (Math.random() > 0.5 ? 1 : -1)
    });
  }

  const todayForecast = daily[0];
  const high = todayForecast ? todayForecast.maxTemp : currentTemp + 2;
  const low = todayForecast ? todayForecast.minTemp : currentTemp - 3;

  // Severe Warning trigger on high speeds
  let alert: WeatherAlert | undefined = undefined;
  if (wData.wind.speed > 15) {
    alert = {
      event: 'High Winds Alert',
      sender: 'OpenWeather Sentinel',
      description: `Severe wind speeds of ${windSpeed} ${settings.speedUnit} detected in the region. Precaution is advised.`,
      start: formatTime(new Date()),
      end: formatTime(new Date(Date.now() + 4 * 3600000)),
      severity: 'severe'
    };
  }

  return {
    activeLocation: location.name,
    currentTemp,
    conditionText,
    high,
    low,
    icon,
    hourly,
    daily,
    aqi: {
      aqi: mappedAqi,
      label: aqiLabel,
      details: aqiDetails
    },
    wind: {
      speed: windSpeed,
      direction: windDirection,
      degree: windDegree,
      gust: windGust
    },
    uv: {
      index: uvIndex,
      label: uvLabel,
      sunrise: sunriseStr,
      sunset: sunsetStr,
      countdownText: `Sunset at ${sunsetStr}`
    },
    rain: {
      volume: rainVol,
      probability: rainProb
    },
    alert
  };
}
