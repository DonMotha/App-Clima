# App del Clima
![CI](https://github.com/DonMotha/App-Clima/actions/workflows/ci.yml/badge.svg)

Aplicación web para consultar el clima actual y el pronóstico de 5 días usando la API pública de Open‑Meteo (sin clave). Incluye búsqueda con sugerencias y filtro por país, interfaz responsive con Bootstrap e iconos de clima.

## Tabla de contenidos
- [Características](#características)
- [Tecnologías](#tecnologías)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Ejecución](#ejecución)
- [Uso](#uso)
- [Seguridad y buenas prácticas](#seguridad-y-buenas-prácticas)
- [Licencias de terceros](#licencias-de-terceros)
- [Estado y Roadmap](#estado-y-roadmap)
- [Contribución](#contribución)
- [Licencia](#licencia)

## Características
- Búsqueda por ciudad con sugerencias (ej.: “Santiago” muestra Chile, RD, ES, etc.).
- Permite especificar país: “Ciudad, País” (ej.: “Santiago, Chile”).
- Clima actual: temperatura, viento, humedad y precipitación.
- Pronóstico de 5 días con máximas/mínimas e iconos según weather_code.
- UI responsive (Bootstrap) y componentes centrados.

## Tecnologías
- Frontend: HTML, CSS, JavaScript, Bootstrap 5, Bootstrap Icons
- Backend de desarrollo: Node.js + Express (sirve archivos estáticos)
- API: Open‑Meteo (geocoding + forecast)

## Estructura del proyecto

APLICACION-CLIMA/
├─ public/
│ ├─ index.html # UI principal
│ ├─ style.css # Estilos
│ └─ app.js # Lógica frontend (búsqueda, sugerencias, render)
├─ server.js # Servidor Express (sirve /public)
├─ package.json
├─ jest.config.cjs # (opcional, si usas la versión Node con pruebas)
├─ weather-app.js # (opcional, versión CLI/Node)
└─ weather-app.test.js # (opcional, pruebas con Jest)


## Requisitos
- Node.js 18+ y npm

## Instalación
```bash
npm install
Ejecución
npm start

Abre en el navegador:

http://localhost:3000
Uso
Escribe una ciudad en el cuadro de búsqueda (ej.: “Santiago”).
Si el nombre es ambiguo, aparecerán sugerencias; selecciona la correcta (p. ej., “Santiago, Chile”).
También puedes escribir directamente “Ciudad, País” (ej.: “Santiago, Chile”).
Se mostrará:
Clima actual: temperatura, viento, humedad y precipitación.
Pronóstico de 5 días con iconos, máximas y mínimas.
Seguridad y buenas prácticas
No se exponen claves en el frontend (Open‑Meteo no requiere clave).
Si integras proveedores con API key, usa variables de entorno y un endpoint proxy en server.js. No subas .env:
WEATHER_API_KEY=tu_clave
Validación básica de entradas y manejo de errores sin filtrar detalles internos.
Privacidad: no se almacenan datos personales; sólo consultas anónimas.
Licencias de terceros
Bootstrap — MIT — https://github.com/twbs/bootstrap/blob/main/LICENSE
Bootstrap Icons — MIT — https://github.com/twbs/icons/blob/main/LICENSE
Express — MIT — https://github.com/expressjs/express/blob/master/LICENSE
Jest — MIT — https://github.com/jestjs/jest/blob/main/LICENSE
Estado y Roadmap
Estado: activo
Próximas mejoras:

Autocompletar en vivo (mientras se escribe).
Modo oscuro automático según hora local del lugar.
Gráficos (Chart.js o Recharts) para series de temperatura/humedad.
PWA con caché offline (Workbox).
Contribución
PRs bienvenidos. Antes de abrir PR:

No subas .env ni credenciales.
Mantén actualizado este README (especialmente licencias).
Ejecuta pruebas si usas la versión CLI/Node.
Licencia
MIT
