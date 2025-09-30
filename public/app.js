async function buscarClima() {
    const input = document.getElementById("cityInput").value.trim();
    if (!input) return alert("Introduce una ciudad válida");

    // 🔹 Detectar si el usuario escribió ", País"
    let [ciudad, pais] = input.split(",").map(x => x.trim());
    let urlGeo = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ciudad)}&count=5&language=es`;
    if (pais) {
        // intentar filtrar con ISO del país si lo escribió
        // Ej: Chile → CL, España → ES, etc
        const countryMap = { "Chile": "CL", "España": "ES", "Argentina": "AR", "México": "MX", "Republica Dominicana": "DO" };
        if (countryMap[pais]) {
            urlGeo += `&country=${countryMap[pais]}`;
        }
    }

    try {
        const geoRes = await fetch(urlGeo);
        const geoData = await geoRes.json();
        if (!geoData.results?.length) throw new Error("Ciudad no encontrada");

        // 🔹 Si hay más de una opción, mostrar sugerencias
        if (geoData.results.length > 1 && !pais) {
            mostrarSugerencias(geoData.results);
        } else {
            // tomar la primera coincidencia
            const { latitude, longitude, name, country } = geoData.results[0];
            obtenerClima(latitude, longitude, name, country);
        }

    } catch (error) {
        alert("Error: " + error.message);
    }
}

// Mostrar lista de sugerencias
function mostrarSugerencias(results) {
    const suggestions = document.getElementById("suggestions");
    suggestions.innerHTML = "";
    results.forEach(city => {
        const li = document.createElement("li");
        li.className = "list-group-item list-group-item-action";
        li.textContent = `${city.name}, ${city.country}`;
        li.onclick = () => {
            suggestions.classList.add("d-none");
            obtenerClima(city.latitude, city.longitude, city.name, city.country);
        };
        suggestions.appendChild(li);
    });
    suggestions.classList.remove("d-none");
}

// Obtener clima (tu mismo código actual)
async function obtenerClima(latitude, longitude, name, country) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relative_humidity_2m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
    const weatherRes = await fetch(url);
    const weatherData = await weatherRes.json();

    // … aquí va tu código de pintar clima + forecast …
    document.getElementById("cityName").textContent = `${name}, ${country}`;
    document.getElementById("temp").textContent = `🌡️ ${weatherData.current_weather.temperature}°C`;
    document.getElementById("wind").textContent = `💨 Viento: ${weatherData.current_weather.windspeed} km/h`;

    let lastIndex = weatherData.hourly.time.length - 1;
    document.getElementById("humidity").textContent =
        `💧 Humedad: ${weatherData.hourly.relative_humidity_2m[lastIndex]}%`;
    document.getElementById("precipitation").textContent =
        `☔ Precipitación: ${weatherData.hourly.precipitation[lastIndex]} mm`;

    document.getElementById("weatherResult").classList.remove("d-none");

    // Forecast de 5 días (igual que antes)...
    const forecastEl = document.getElementById("forecast");
    forecastEl.innerHTML = "";
    for (let i = 0; i < 5; i++) {
        const max = weatherData.daily.temperature_2m_max[i];
        const min = weatherData.daily.temperature_2m_min[i];
        const rain = weatherData.daily.precipitation_sum[i];
        const code = weatherData.daily.weather_code[i];
        const date = new Date(weatherData.daily.time[i])
            .toLocaleDateString("es-ES", { weekday: "short", day: "numeric" });

        forecastEl.innerHTML += `
      <div class="col-md-2 col-6">
        <div class="card text-center p-3 shadow-sm">
          <h6>${date}</h6>
          <i class="bi ${getWeatherIcon(code)}" style="font-size:2rem;"></i>
          <p class="text-danger">Max: ${max}°C</p>
          <p class="text-primary">Min: ${min}°C</p>
          <p><i class="bi bi-droplet"></i> ${rain} mm</p>
        </div>
      </div>`;
    }
    forecastEl.classList.remove("d-none");
}

// Función para asignar iconos de clima según el weather_code de Open-Meteo
function getWeatherIcon(code) {
  if ([0].includes(code)) return "bi-sun text-warning"; // Sol
  if ([1, 2].includes(code)) return "bi-cloud-sun text-primary"; // Parcialmente nublado
  if ([3, 45, 48].includes(code)) return "bi-cloud text-secondary"; // Nublado / niebla
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "bi-cloud-rain text-info"; // Lluvia
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "bi-snow text-light"; // Nieve
  if ([95, 96, 99].includes(code)) return "bi-cloud-lightning-rain text-dark"; // Tormenta
  return "bi-cloud"; // Default
}