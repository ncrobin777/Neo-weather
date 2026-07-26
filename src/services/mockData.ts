import type { WeatherData, Settings, DailyForecast, HourlyForecast, WeatherAlert } from '../types';

// Simple hashing function to generate consistent mock data for custom cities
function stringHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

const WEATHER_CONDITIONS = [
  { text: 'Sunny', icon: '☀️' },
  { text: 'Partly Cloudy', icon: '⛅' },
  { text: 'Cloudy', icon: '☁️' },
  { text: 'Rainy', icon: '🌧️' },
  { text: 'Heavy Rain', icon: '⛈️' },
  { text: 'Thunderstorm', icon: '⛈️' },
  { text: 'Windy', icon: '💨' }
];

export const PREDEFINED_CITIES = [
  { name: 'New York', lat: 40.7128, lon: -74.0060, country: 'United States' },
  { name: 'London', lat: 51.5074, lon: -0.1278, country: 'United Kingdom' },
  { name: 'Delhi', lat: 28.6139, lon: 77.2090, country: 'India' },
  { name: 'Dubai', lat: 25.2048, lon: 55.2708, country: 'United Arab Emirates' },
  { name: 'Berlin', lat: 52.5200, lon: 13.4050, country: 'Germany' }
];

export function getMockWeatherData(cityName: string, settings: Settings): WeatherData {
  const hash = stringHash(cityName);
  
  // Base weather values based on hash or specific presets
  let baseTemp = 15 + (hash % 25); // 15C to 40C
  let conditionIndex = hash % WEATHER_CONDITIONS.length;
  let condition = WEATHER_CONDITIONS[conditionIndex];
  let aqi = 15 + (hash % 250); // 15 to 265 AQI
  let windSpeed = 3 + (hash % 25); // 3 to 28
  let windDegree = hash % 360;
  let uvIndex = 1 + (hash % 11); // 1 to 11
  let rainProb = hash % 100;
  let rainVolume = condition.text.includes('Rain') || condition.text.includes('Thunderstorm') 
    ? (5 + (hash % 15)) 
    : (hash % 3 === 0 ? parseFloat((0.2 + (hash % 2) * 0.5).toFixed(1)) : 0);

  // Hardcode specific realistic states for the main pre-populated cities to make them look hand-crafted
  const lowerCity = cityName.toLowerCase();
  if (lowerCity.includes('new york')) {
    baseTemp = 23;
    condition = { text: 'Partly Cloudy', icon: '⛅' };
    aqi = 42;
    windSpeed = 11;
    windDegree = 240;
    uvIndex = 6;
    rainProb = 15;
    rainVolume = 0;
  } else if (lowerCity.includes('london')) {
    baseTemp = 16;
    condition = { text: 'Rainy', icon: '🌧️' };
    aqi = 22;
    windSpeed = 16;
    windDegree = 180;
    uvIndex = 2;
    rainProb = 85;
    rainVolume = 4.2;
  } else if (lowerCity.includes('delhi')) {
    baseTemp = 36;
    condition = { text: 'Thunderstorm', icon: '⛈️' };
    aqi = 195; // Unhealthy
    windSpeed = 18;
    windDegree = 90;
    uvIndex = 8;
    rainProb = 75;
    rainVolume = 12.5;
  } else if (lowerCity.includes('dubai')) {
    baseTemp = 41;
    condition = { text: 'Sunny', icon: '☀️' };
    aqi = 120; // Moderate
    windSpeed = 8;
    windDegree = 320;
    uvIndex = 11; // Extreme
    rainProb = 0;
    rainVolume = 0;
  } else if (lowerCity.includes('berlin')) {
    baseTemp = 21;
    condition = { text: 'Cloudy', icon: '☁️' };
    aqi = 34;
    windSpeed = 9;
    windDegree = 150;
    uvIndex = 4;
    rainProb = 20;
    rainVolume = 0.1;
  }

  // Adjust units
  const convertTemp = (celsius: number) => {
    if (settings.temperatureUnit === 'F') {
      return Math.round((celsius * 9) / 5 + 32);
    }
    return Math.round(celsius);
  };

  const convertSpeed = (kmh: number) => {
    if (settings.speedUnit === 'mph') {
      return Math.round(kmh * 0.621371);
    }
    return Math.round(kmh);
  };

  const high = Math.round(baseTemp + 3 + (hash % 4));
  const low = Math.round(baseTemp - 4 - (hash % 3));
  const currentTemp = baseTemp;

  // Generate 24 Hourly Cards
  const hourly: HourlyForecast[] = [];
  const startHour = 8; // start hour loop
  for (let i = 0; i < 24; i++) {
    const hourVal = (startHour + i) % 24;
    const ampm = hourVal >= 12 ? 'PM' : 'AM';
    const displayHour = hourVal % 12 === 0 ? 12 : hourVal % 12;
    const timeString = `${displayHour} ${ampm}`;
    
    // Simulate diurnal temperature variation
    const tempOffset = Math.sin((i / 24) * 2 * Math.PI - Math.PI / 2) * 4;
    const hourlyTemp = Math.round(currentTemp + tempOffset);
    
    // Slightly vary condition text
    let hourlyCondition = condition;
    if (i % 6 === 0) {
      const conditionOffset = (conditionIndex + Math.floor(i / 6)) % WEATHER_CONDITIONS.length;
      hourlyCondition = WEATHER_CONDITIONS[conditionOffset];
    }

    const hRainChance = hourlyCondition.text.includes('Rain') || hourlyCondition.text.includes('Thunderstorm') 
      ? Math.min(95, 50 + ((i * 3) % 45)) 
      : (i * 7) % 25;
    const hPrecipMm = hRainChance > 30 ? parseFloat((0.4 + ((i % 5) * 0.9)).toFixed(1)) : 0;
    const hWindSpeed = convertSpeed(Math.max(2, Math.round(windSpeed + Math.sin(i) * 5)));
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const hWindDir = dirs[(Math.floor(windDegree / 45) + i) % 8];

    hourly.push({
      time: timeString,
      temp: convertTemp(hourlyTemp),
      conditionText: hourlyCondition.text,
      icon: hourlyCondition.icon,
      rainChance: hRainChance,
      precipMm: hPrecipMm,
      windSpeed: hWindSpeed,
      windDir: hWindDir
    });
  }

  // Generate 7-Day Forecast
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daily: DailyForecast[] = [];
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const forecastDate = new Date();
    forecastDate.setDate(today.getDate() + i);
    const dayName = i === 0 ? 'Today' : daysOfWeek[forecastDate.getDay()];
    const dateLabel = forecastDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Add variations per day
    const dayHash = hash + i;
    const dayCond = WEATHER_CONDITIONS[dayHash % WEATHER_CONDITIONS.length];
    const dayHigh = baseTemp + 2 + (dayHash % 5);
    const dayLow = baseTemp - 5 - (dayHash % 4);
    
    daily.push({
      day: dayName,
      date: dateLabel,
      maxTemp: convertTemp(dayHigh),
      minTemp: convertTemp(dayLow),
      conditionText: dayCond.text,
      icon: dayCond.icon,
      rainChance: dayCond.text.includes('Rain') || dayCond.text.includes('Thunderstorm') ? 60 + (dayHash % 40) : dayHash % 30
    });
  }

  // AQI Label & Details mapping
  let aqiLabel = 'Good';
  let aqiDetails = 'Low Health Risk';
  if (aqi > 50 && aqi <= 100) {
    aqiLabel = 'Moderate';
    aqiDetails = 'Acceptable Air Quality';
  } else if (aqi > 100 && aqi <= 150) {
    aqiLabel = 'Unhealthy for Sensitive Groups';
    aqiDetails = 'Mild Health Risk';
  } else if (aqi > 150 && aqi <= 200) {
    aqiLabel = 'Poor';
    aqiDetails = 'Health Effects Possible';
  } else if (aqi > 200) {
    aqiLabel = 'Very Poor';
    aqiDetails = 'Health Warning Issued';
  }

  // Wind direction degree map
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const dirIdx = Math.round(windDegree / 22.5) % 16;
  const windDirection = directions[dirIdx];

  // UV details mapping
  let uvLabel = 'Low';
  if (uvIndex >= 3 && uvIndex <= 5) uvLabel = 'Moderate';
  else if (uvIndex >= 6 && uvIndex <= 7) uvLabel = 'High';
  else if (uvIndex >= 8 && uvIndex <= 10) uvLabel = 'Very High';
  else if (uvIndex >= 11) uvLabel = 'Extreme';

  // Alerts: simulate alert for extreme conditions
  let alert: WeatherAlert | undefined = undefined;
  if (lowerCity.includes('delhi')) {
    alert = {
      event: 'Severe Dust Storm & Heat Alert',
      sender: 'India Meteorological Department',
      description: 'Severe dust storm accompanied by heavy winds and maximum temperature reaching 44°C is expected. Citizens are requested to stay indoors and maintain adequate hydration.',
      start: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      end: '10:00 PM',
      severity: 'severe'
    };
  } else if (lowerCity.includes('dubai') && uvIndex >= 11) {
    alert = {
      event: 'Extreme Heat & High UV Alert',
      sender: 'UAE National Center of Meteorology',
      description: 'Extremely high UV index (11+) expected during peak midday hours. Avoid direct exposure to sunlight between 11 AM and 3 PM.',
      start: '11:00 AM',
      end: '04:00 PM',
      severity: 'extreme'
    };
  } else if (lowerCity.includes('london') && rainProb > 80) {
    alert = {
      event: 'Yellow Warning for Heavy Rain',
      sender: 'UK Met Office',
      description: 'Persistent rainfall will cause localized water logging and travel disruptions. Pedestrians and motorists are requested to take caution.',
      start: '02:00 PM',
      end: '08:00 PM',
      severity: 'moderate'
    };
  } else if (hash % 10 === 0) { // Procedural alert for 10% of generated cities
    alert = {
      event: 'Severe Winds Warning',
      sender: 'Local Environmental Protection Agency',
      description: 'High velocity wind gusts up to 50 km/h predicted. Ensure all outdoor installations are tightly anchored.',
      start: '06:00 PM',
      end: '11:30 PM',
      severity: 'severe'
    };
  }

  return {
    activeLocation: cityName,
    currentTemp: convertTemp(currentTemp),
    conditionText: condition.text,
    high: convertTemp(high),
    low: convertTemp(low),
    icon: condition.icon,
    hourly,
    daily,
    aqi: {
      aqi,
      label: aqiLabel,
      details: aqiDetails
    },
    wind: {
      speed: convertSpeed(windSpeed),
      direction: windDirection,
      degree: windDegree,
      gust: convertSpeed(Math.round(windSpeed * 1.3))
    },
    uv: {
      index: uvIndex,
      label: uvLabel,
      sunrise: '05:42 AM',
      sunset: '07:18 PM',
      countdownText: 'Sunset in 2h 45m'
    },
    rain: {
      volume: rainVolume,
      probability: rainProb
    },
    alert
  };
}
