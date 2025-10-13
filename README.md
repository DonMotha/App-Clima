# App del Clima

Aplicación web sencilla para consultar el clima actual y el pronóstico de 5 días usando la API pública de Open‑Meteo (no requiere clave). Incluye búsqueda con sugerencias y filtro por país, interfaz responsive con Bootstrap e iconos de clima.

## Características
- Búsqueda por ciudad con sugerencias (ej.: “Santiago” muestra Chile, RD, ES, etc.).
- Permite especificar país: “Ciudad, País” (ej.: “Santiago, Chile”) para filtrar.
- Clima actual: temperatura, viento, humedad y precipitación.
- Pronóstico de 5 días con máximas/mínimas e iconos según weather_code.
- UI responsive (Bootstrap) y componentes centrados.

## Estructura del proyecto

APLICACION-CLIMA/
├─ public/
│ ├─ index.html # UI principal
│ ├─ style.css # Estilos
│ └─ app.js # Lógica frontend (búsqueda, sugerencias, render)
├─ server.js # Servidor Express para servir /public
├─ package.json
├─ jest.config.cjs # (opcional, si usas la versión Node con pruebas)
├─ weather-app.js # (opcional, versión CLI/Node)
└─ weather-app.test.js # (opcional, pruebas con Jest)

## Requisitos
- Node.js 18+ y npm

## Instalación
```bash
npm install

Ejecución en desarrollo
npm start

Abre en el navegador:

http://localhost:3000

Uso
Escribe una ciudad en el cuadro de búsqueda (ej.: “Santiago”).
Si el nombre es ambiguo, aparecerán sugerencias debajo del campo; haz clic sobre la correcta (p. ej., “Santiago, Chile”).
También puedes especificar directamente el país: “Santiago, Chile”.
Se mostrará:
Clima actual: temperatura, viento, humedad, precipitación.
Pronóstico de 5 días con iconos, máximas y mínimas.

Configuración opcional: Proxy con API Key
La app actual usa Open‑Meteo y no requiere credenciales.
Si integras un proveedor que sí requiera clave (ej.: mapas o clima de terceros), evita exponerla en el frontend:

Crea un archivo .env (no subir a Git):
WEATHER_API_KEY=tu_clave
En server.js, crea un endpoint proxy que lea la variable de entorno y haga la llamada al proveedor.
Desde public/app.js, llama a tu endpoint (por ejemplo, /api/third-weather?lat=...&lon=...) en lugar de llamar directo al proveedor.
Incluye .env en .gitignore.

Seguridad y privacidad
No se guardan datos personales; solo consultas anónimas a Open‑Meteo.
Validación básica de inputs (ciudad y país) antes de llamar a la API.
Manejo de errores sin exponer detalles internos.
Si en el futuro almacenas ubicaciones/consultas:
Solicita consentimiento, minimiza datos, usa HTTPS y cifrado en reposo, y documenta una política de privacidad.
Licencias de terceros
Bootstrap — MIT — https://github.com/twbs/bootstrap/blob/main/LICENSE
Bootstrap Icons — MIT — https://github.com/twbs/icons/blob/main/LICENSE
Express — MIT — https://github.com/expressjs/express/blob/master/LICENSE
Jest — MIT — https://github.com/jestjs/jest/blob/main/LICENSE

Proyecto integrador
RouteLLM
Routing to GPT-5
README.md
markdown
Copy
# App del Clima

Aplicación web sencilla para consultar el clima actual y el pronóstico de 5 días usando la API pública de Open‑Meteo (no requiere clave). Incluye búsqueda con sugerencias y filtro por país, interfaz responsive con Bootstrap e iconos de clima.

## Características
- Búsqueda por ciudad con sugerencias (ej.: “Santiago” muestra Chile, RD, ES, etc.).
- Permite especificar país: “Ciudad, País” (ej.: “Santiago, Chile”) para filtrar.
- Clima actual: temperatura, viento, humedad y precipitación.
- Pronóstico de 5 días con máximas/mínimas e iconos según weather_code.
- UI responsive (Bootstrap) y componentes centrados.

## Estructura del proyecto
APLICACION-CLIMA/
├─ public/
│ ├─ index.html # UI principal
│ ├─ style.css # Estilos
│ └─ app.js # Lógica frontend (búsqueda, sugerencias, render)
├─ server.js # Servidor Express para servir /public
├─ package.json
├─ jest.config.cjs # (opcional, si usas la versión Node con pruebas)
├─ weather-app.js # (opcional, versión CLI/Node)
└─ weather-app.test.js # (opcional, pruebas con Jest)


## Requisitos
- Node.js 18+ y npm

## Instalación
```bash
npm install
Ejecución en desarrollo
bash
Copy
npm start
Abre en el navegador:

http://localhost:3000
Uso
Escribe una ciudad en el cuadro de búsqueda (ej.: “Santiago”).
Si el nombre es ambiguo, aparecerán sugerencias debajo del campo; haz clic sobre la correcta (p. ej., “Santiago, Chile”).
También puedes especificar directamente el país: “Santiago, Chile”.
Se mostrará:
Clima actual: temperatura, viento, humedad, precipitación.
Pronóstico de 5 días con iconos, máximas y mínimas.
Configuración opcional: Proxy con API Key
La app actual usa Open‑Meteo y no requiere credenciales.
Si integras un proveedor que sí requiera clave (ej.: mapas o clima de terceros), evita exponerla en el frontend:

Crea un archivo .env (no subir a Git):
WEATHER_API_KEY=tu_clave
En server.js, crea un endpoint proxy que lea la variable de entorno y haga la llamada al proveedor.
Desde public/app.js, llama a tu endpoint (por ejemplo, /api/third-weather?lat=...&lon=...) en lugar de llamar directo al proveedor.
Incluye .env en .gitignore.

Seguridad y privacidad
No se guardan datos personales; solo consultas anónimas a Open‑Meteo.
Validación básica de inputs (ciudad y país) antes de llamar a la API.
Manejo de errores sin exponer detalles internos.
Si en el futuro almacenas ubicaciones/consultas:
Solicita consentimiento, minimiza datos, usa HTTPS y cifrado en reposo, y documenta una política de privacidad.
Licencias de terceros
Bootstrap — MIT — https://github.com/twbs/bootstrap/blob/main/LICENSE
Bootstrap Icons — MIT — https://github.com/twbs/icons/blob/main/LICENSE
Express — MIT — https://github.com/expressjs/express/blob/master/LICENSE
Jest — MIT — https://github.com/jestjs/jest/blob/main/LICENSE
MIT permite uso, modificación y distribución (incluido uso comercial) con atribución mínima.

Desarrollo y pruebas (opcional, versión CLI/Node)
Si utilizas la versión de línea de comandos y sus tests:

bash
Copy
npm test
Las pruebas incluyen:

Búsquedas válidas, ciudades inexistentes y entradas vacías.
Simulación de timeouts/AbortController y errores de red.
Verificación de argumentos en fetch.
Roadmap
Autocompletar en vivo mientras se escribe (sin presionar “Buscar”).
Modo oscuro automático según hora local del lugar consultado.
Gráficos de temperatura/humedad (Chart.js / Recharts) — revisar licencia MIT.
PWA con caché offline (Workbox — MIT).
Contribución
Los PRs son bienvenidos. Recomendaciones:

No subir .env ni credenciales.
Mantener actualizado este README (especialmente licencias de terceros).
Ejecutar pruebas (si aplica) antes de abrir PR.
Licencia del proyecto
MIT
