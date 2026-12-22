// Live weather from Open-Meteo (free, no API key, CORS-enabled).

export const KINDS = ['clear', 'partly', 'cloudy', 'fog', 'drizzle', 'rain', 'snow', 'thunder'];

export const KIND_LABEL = {
  clear: 'Clear',
  partly: 'Partly cloudy',
  cloudy: 'Cloudy',
  fog: 'Fog',
  drizzle: 'Drizzle',
  rain: 'Rain',
  snow: 'Snow',
  thunder: 'Thunderstorm',
};

// WMO weather interpretation codes -> animation kind
export function kindFromCode(code) {
  if (code === 0) return 'clear';
  if (code === 1 || code === 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'thunder';
  return 'cloudy';
}

const cache = new Map();

export function fetchWeather({ lat, lon }) {
  const key = `${lat},${lon}`;
  if (!cache.has(key)) {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      '&current=temperature_2m,weather_code,is_day,wind_speed_10m&timezone=auto';
    const p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`Weather request failed: ${r.status}`);
        return r.json();
      })
      .then((d) => ({
        kind: kindFromCode(d.current.weather_code),
        tempC: Math.round(d.current.temperature_2m),
        isDay: d.current.is_day === 1,
        wind: d.current.wind_speed_10m,
        utcOffset: d.utc_offset_seconds,
      }))
      .catch((e) => {
        cache.delete(key);
        throw e;
      });
    cache.set(key, p);
  }
  return cache.get(key);
}

export const toF = (c) => Math.round((c * 9) / 5 + 32);

export function localTime(utcOffsetSeconds) {
  const d = new Date(Date.now() + utcOffsetSeconds * 1000);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
}
