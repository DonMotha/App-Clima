// weather-app.js (ESM limpio)

import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { pathToFileURL } from 'node:url';

// Helper: fetch con timeout
function fetchWithTimeout(url, { timeout = 5000, ...options } = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(id));
}

async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const res = await fetchWithTimeout(url, { timeout: 3000 });
  if (!res.ok) {
    throw new Error(`Geocoding error: ${res.status || 'unknown'}`);
  }
  const data = await res.json();
  if (data?.results?.length > 0) {
    return {
      lat: data.results[0].latitude,
      lon: data.results[0].longitude
    };
  }
  throw new Error('Ciudad no encontrada');
}

async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  const res = await fetchWithTimeout(url, { timeout: 3000 });
  if (!res.ok) {
    throw new Error(`Weather error: ${res.status || 'unknown'}`);
  }
  const data = await res.json();
  if (!data?.current_weather || typeof data.current_weather.temperature !== 'number') {
    throw new Error('Formato de respuesta inesperado');
  }
  return data.current_weather.temperature;
}

async function main() {
  // Crear rl dentro de main para evitar efectos al importar en tests
  const rl = readline.createInterface({ input, output });
  const city = await rl.question('Introduce el nombre de la ciudad: ');
  try {
    const { lat, lon } = await getCoordinates(city);
    const temp = await getWeather(lat, lon);
    console.log(`La temperatura actual en ${city} es ${temp}°C`);
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    rl.close();
  }
}
// Ejecuta main solo si se invoca directamente (no al importar en tests)
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
function getWeatherIcon(code) {
  // Mapeo básico usando Bootstrap Icons
  if ([0].includes(code)) return "bi-sun text-warning"; // soleado
  if ([1, 2].includes(code)) return "bi-cloud-sun text-primary"; // parcialmente nublado
  if ([3, 45, 48].includes(code)) return "bi-cloud text-secondary"; // nublado/niebla
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "bi-cloud-rain text-info"; // lluvia
  if ([71, 73, 75].includes(code)) return "bi-snow text-light"; // nieve
  if ([95, 96, 99].includes(code)) return "bi-cloud-lightning-rain text-dark"; // tormenta
  return "bi-cloud"; // default
}



export { getCoordinates, getWeather, main, getWeatherIcon };