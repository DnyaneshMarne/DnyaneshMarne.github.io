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

const TTL = 10 * 60 * 1000;

const parse = (d) => ({
  kind: kindFromCode(d.current.weather_code),
  tempC: Math.round(d.current.temperature_2m),
  isDay: d.current.is_day === 1,
  wind: d.current.wind_speed_10m,
  utcOffset: d.utc_offset_seconds,
  // local minutes after midnight
  sunrise: toMinutes(d.daily?.sunrise?.[0]),
  sunset: toMinutes(d.daily?.sunset?.[0]),
});

function toMinutes(iso) {
  if (!iso) return null;
  const [h, m] = iso.slice(11, 16).split(':').map(Number);
  return h * 60 + m;
}

// minutes after midnight in a place, from its UTC offset
export function localMinutes(utcOffsetSeconds) {
  const d = new Date(Date.now() + utcOffsetSeconds * 1000);
  return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
}

// within 50 minutes of sunrise or sunset
export function isGoldenHour(w) {
  if (!w || w.sunrise == null) return false;
  const now = localMinutes(w.utcOffset);
  return Math.abs(now - w.sunrise) < 50 || Math.abs(now - w.sunset) < 50;
}

// One request for every place; cached for 10 minutes per browser session.
// Takes { key: {lat, lon} } and resolves to { key: weather }.
export async function fetchAllWeather(placeMap) {
  const keys = Object.keys(placeMap);
  const cacheKey = `wx2:${keys.join(',')}`;
  try {
    const hit = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
    if (hit && Date.now() - hit.t < TTL) return hit.data;
  } catch (e) {
    /* storage unavailable */
  }
  const lat = keys.map((k) => placeMap[k].lat).join(',');
  const lon = keys.map((k) => placeMap[k].lon).join(',');
  const r = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      '&current=temperature_2m,weather_code,is_day,wind_speed_10m&daily=sunrise,sunset&forecast_days=1&timezone=auto'
  );
  if (!r.ok) throw new Error(`Weather request failed: ${r.status}`);
  const json = await r.json();
  const list = Array.isArray(json) ? json : [json];
  const data = Object.fromEntries(keys.map((k, i) => [k, parse(list[i])]));
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), data }));
  } catch (e) {
    /* ignore */
  }
  return data;
}

export const toF = (c) => Math.round((c * 9) / 5 + 32);

export function localTime(utcOffsetSeconds) {
  const d = new Date(Date.now() + utcOffsetSeconds * 1000);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
}
