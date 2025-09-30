/**
 * Tests completos para la aplicación del clima en JavaScript
 * Cubre casos límite: límites de API, red lenta, formato inesperado
 */

import { beforeAll, jest } from '@jest/globals';


// Mock de fetch global
global.fetch = jest.fn();

// Mock de readline
const mockQuestion = jest.fn();
const mockClose = jest.fn();
jest.unstable_mockModule('node:readline/promises', () => ({
  default: {
    createInterface: () => ({
      question: mockQuestion,
      close: mockClose
    })
  }
}));

let getCoordinates;
let getWeather;
let main;

beforeAll(async () => {

  const mod = await import('./weather-app.js');
  getCoordinates = mod.getCoordinates;
  getWeather = mod.getWeather;
  main = mod.main;
});

// Importar las funciones después de configurar los mocks


describe('🌍 Tests de Geocodificación', () => {
  beforeEach(() => {
    fetch.mockClear();
    console.log = jest.fn();
    console.error = jest.fn();
  });

  test('✅ Ciudad válida devuelve coordenadas', async () => {
    // Mock respuesta exitosa
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [{
          latitude: 40.4168,
          longitude: -3.7038,
          name: 'Madrid',
          country: 'España'
        }]
      })
    });

    const result = await getCoordinates('Madrid');

    expect(result.lat).toBe(40.4168);
    expect(result.lon).toBe(-3.7038);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('Madrid'),
      expect.objectContaining({ signal: expect.any(Object) })
    );
  });

  test('❌ Ciudad inexistente lanza error', async () => {
    // Mock respuesta sin resultados
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] })
    });

    await expect(getCoordinates('CiudadInventada123'))
      .rejects
      .toThrow('Ciudad no encontrada');
  });

  test('🕒 Timeout en geocodificación', async () => {
    // Mock timeout
    fetch.mockRejectedValueOnce(new Error('fetch timeout'));

    await expect(getCoordinates('Madrid'))
      .rejects
      .toThrow();
  });

  test('🔥 Error HTTP 500 en geocodificación', async () => {
    // Mock error del servidor
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => { throw new Error('Server Error'); }
    });

    await expect(getCoordinates('Madrid'))
      .rejects
      .toThrow();
  });

  test('💥 JSON malformado en geocodificación', async () => {
    // Mock JSON inválido
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => { throw new SyntaxError('Invalid JSON'); }
    });

    await expect(getCoordinates('Madrid'))
      .rejects
      .toThrow();
  });
});

describe('🌤️ Tests de API del Clima', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  test('✅ Coordenadas válidas devuelven temperatura', async () => {
    // Mock respuesta exitosa
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        current_weather: {
          temperature: 22.5,
          windspeed: 10.2,
          weathercode: 2
        }
      })
    });

    const temp = await getWeather(40.4168, -3.7038);

    expect(temp).toBe(22.5);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('latitude=40.4168'),
      expect.objectContaining({ signal: expect.any(Object) })
    );
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('longitude=-3.7038'),
      expect.any(Object)
    );
  });

  test('❌ Error en API del clima', async () => {
    // Mock error en API del clima
    fetch.mockRejectedValueOnce(new Error('Weather API Error'));

    await expect(getWeather(40.4168, -3.7038))
      .rejects
      .toThrow();
  });

  test('📦 Formato de respuesta inesperado', async () => {
    // Mock respuesta con formato diferente
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        // Falta current_weather
        some_other_field: 'unexpected'
      })
    });

    await expect(getWeather(40.4168, -3.7038))
      .rejects
      .toThrow();
  });

  test('🌍 Coordenadas extremas (Polo Norte)', async () => {
    // Mock respuesta para coordenadas extremas
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        current_weather: {
          temperature: -45.0,
          windspeed: 25.0,
          weathercode: 71
        }
      })
    });

    const temp = await getWeather(89.0, 0.0); // Polo Norte

    expect(temp).toBe(-45.0);
  });
});

describe('⚡ Tests de Casos Límite Específicos', () => {
  beforeEach(() => {
    fetch.mockClear();
    mockQuestion.mockClear();
    mockClose.mockClear();
    console.log = jest.fn();
    console.error = jest.fn();
  });

  test('🚫 Límite de solicitudes API (429 Too Many Requests)', async () => {
    // Mock respuesta 429
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: async () => ({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded'
      })
    });

    await expect(getCoordinates('Madrid'))
      .rejects
      .toThrow();
  });

  test('🐌 Conexión muy lenta (timeout simulado)', async () => {
    // Mock timeout después de mucho tiempo
    fetch.mockImplementationOnce(() => 
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 100)
      )
    );

    await expect(getCoordinates('Madrid'))
      .rejects
      .toThrow('Request timeout');
  });

  test('📡 Conexión intermitente (falla y luego funciona)', async () => {
    // Primera llamada falla, segunda funciona
    fetch
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{
            latitude: 40.4168,
            longitude: -3.7038
          }]
        })
      });

    // Primera llamada debería fallar
    await expect(getCoordinates('Madrid')).rejects.toThrow();

    // Segunda llamada debería funcionar
    const result = await getCoordinates('Madrid');
    expect(result.lat).toBe(40.4168);
  });

  test('🔄 API devuelve estructura completamente diferente', async () => {
    // Mock respuesta con estructura totalmente diferente
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        // Estructura completamente diferente
        locations: [{ coords: { lat: 40, lng: -3 } }],
        status: 'success'
      })
    });

    await expect(getCoordinates('Madrid'))
      .rejects
      .toThrow('Ciudad no encontrada');
  });

  test('🌡️ Temperatura extrema (valores fuera de rango)', async () => {
    // Mock temperatura extrema
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        current_weather: {
          temperature: -273.15, // Cero absoluto (imposible)
          windspeed: 1000,      // Viento imposible
          weathercode: 999      // Código inexistente
        }
      })
    });

    const temp = await getWeather(40.4168, -3.7038);
    
    // Debería devolver el valor aunque sea extremo
    expect(temp).toBe(-273.15);
  });
});

describe('🔄 Tests de Integración Completa', () => {
  beforeEach(() => {
    fetch.mockClear();
    mockQuestion.mockClear();
    mockClose.mockClear();
    console.log = jest.fn();
    console.error = jest.fn();
  });

  test('✅ Flujo completo exitoso', async () => {
    // Configurar input del usuario
    mockQuestion.mockResolvedValueOnce('Barcelona');

    // Mock geocodificación exitosa
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [{
          latitude: 41.3888,
          longitude: 2.1590,
          name: 'Barcelona'
        }]
      })
    });

    // Mock clima exitoso
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        current_weather: {
          temperature: 24.5,
          windspeed: 12.0,
          weathercode: 2
        }
      })
    });

    await main();

    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('Barcelona')
    );
    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('24.5°C')
    );
    expect(mockClose).toHaveBeenCalled();
  });

  test('❌ Geocodificación falla, clima no se consulta', async () => {
    mockQuestion.mockResolvedValueOnce('CiudadInexistente');

    // Mock geocodificación que falla
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] })
    });

    await main();

    expect(console.error).toHaveBeenCalledWith(
      'Error:', 'Ciudad no encontrada'
    );
    expect(fetch).toHaveBeenCalledTimes(1); // Solo geocodificación
    expect(mockClose).toHaveBeenCalled();
  });

  test('⚠️ Geocodificación OK, pero falla API del clima', async () => {
    mockQuestion.mockResolvedValueOnce('Madrid');

    // Mock geocodificación exitosa
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [{
          latitude: 40.4168,
          longitude: -3.7038
        }]
      })
    });

    // Mock API del clima que falla
    fetch.mockRejectedValueOnce(new Error('Weather API down'));

    await main();

    expect(console.error).toHaveBeenCalledWith(
      'Error:', 'Weather API down'
    );
    expect(fetch).toHaveBeenCalledTimes(2); // Geocodificación + clima
    expect(mockClose).toHaveBeenCalled();
  });
});

describe('🎯 Tests de Casos Extremos Adicionales', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  test('🌊 Entrada con caracteres especiales', async () => {
    // Ciudades con caracteres especiales
    const ciudadesEspeciales = ['São Paulo', 'Zürich', 'Москва', '北京'];
    
    for (const ciudad of ciudadesEspeciales) {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{
            latitude: 0,
            longitude: 0,
            name: ciudad
          }]
        })
      });

      const result = await getCoordinates(ciudad);
      expect(result.lat).toBeDefined();
      expect(result.lon).toBeDefined();
    }
  });

  test('📏 Entrada muy larga', async () => {
    const ciudadMuyLarga = 'A'.repeat(1000);
    
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] })
    });

    await expect(getCoordinates(ciudadMuyLarga))
      .rejects
      .toThrow('Ciudad no encontrada');
  });

  test('🔢 Coordenadas con muchos decimales', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        current_weather: {
          temperature: 22.123456789,
          windspeed: 10.987654321,
          weathercode: 2
        }
      })
    });

    const temp = await getWeather(40.123456789, -3.987654321);
    expect(typeof temp).toBe('number');
    expect(temp).toBe(22.123456789);
  });
});

describe('🚨 Tests de Manejo de Errores Específicos', () => {
  beforeEach(() => {
    fetch.mockClear();
    console.error = jest.fn();
  });

  test('🚫 Error 429 - Límite de solicitudes excedido', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 429,
      statusText: 'Too Many Requests',
      json: async () => ({
        error: 'Rate limit exceeded',
        retry_after: 3600
      })
    });

    await expect(getCoordinates('Madrid'))
      .rejects
      .toThrow();
  });

  test('🌐 Error de red - Sin conexión', async () => {
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(getCoordinates('Madrid'))
      .rejects
      .toThrow('Failed to fetch');
  });

  test('📦 Respuesta con campos faltantes', async () => {
    // Mock respuesta incompleta
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [{
          // Falta latitude
          longitude: -3.7038,
          name: 'Madrid'
        }]
      })
    });

    const result = await getCoordinates('Madrid');
    expect(result.lat).toBeUndefined();
    expect(result.lon).toBe(-3.7038);
  });

  test('🌡️ API clima devuelve estructura inesperada', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        // Estructura completamente diferente
        weather_data: {
          temp: 22.5 // En vez de current_weather.temperature
        }
      })
    });

    await expect(getWeather(40.4168, -3.7038))
      .rejects
      .toThrow();
  });

  test('🔄 API devuelve null/undefined', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => null
    });

    await expect(getCoordinates('Madrid'))
      .rejects
      .toThrow();
  });
});

describe('🎮 Tests de Función Principal (main)', () => {
  beforeEach(() => {
    fetch.mockClear();
    mockQuestion.mockClear();
    mockClose.mockClear();
    console.log = jest.fn();
    console.error = jest.fn();
  });

  test('✅ Flujo completo exitoso', async () => {
    mockQuestion.mockResolvedValueOnce('Barcelona');

    // Mock geocodificación
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: [{
          latitude: 41.3888,
          longitude: 2.1590
        }]
      })
    });

    // Mock clima
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        current_weather: {
          temperature: 24.5
        }
      })
    });

    await main();

    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('Barcelona')
    );
    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('24.5°C')
    );
    expect(mockClose).toHaveBeenCalled();
  });

  test('❌ Usuario ingresa ciudad inexistente', async () => {
    mockQuestion.mockResolvedValueOnce('CiudadFalsa');

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] })
    });

    await main();

    expect(console.error).toHaveBeenCalledWith(
      'Error:', 'Ciudad no encontrada'
    );
    expect(mockClose).toHaveBeenCalled();
  });

  test('🌐 Falla total de red', async () => {
    mockQuestion.mockResolvedValueOnce('Madrid');

    fetch.mockRejectedValueOnce(new Error('Network failure'));

    await main();

    expect(console.error).toHaveBeenCalledWith(
      'Error:', 'Network failure'
    );
    expect(mockClose).toHaveBeenCalled();
  });
});

describe('🔧 Tests de Robustez', () => {
  test('🎯 Múltiples llamadas rápidas (stress test)', async () => {
    // Simular múltiples llamadas rápidas
    const ciudades = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla'];
    
    // Mock respuestas para todas las ciudades
    ciudades.forEach((ciudad, index) => {
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [{
            latitude: 40 + index,
            longitude: -3 - index,
            name: ciudad
          }]
        })
      });
    });

    const promesas = ciudades.map(ciudad => getCoordinates(ciudad));
    const resultados = await Promise.all(promesas);

    expect(resultados).toHaveLength(4);
    resultados.forEach(resultado => {
      expect(resultado.lat).toBeDefined();
      expect(resultado.lon).toBeDefined();
    });
  });

  test('💾 Memoria: Entrada muy grande', async () => {
    const entradaGigante = 'x'.repeat(100000); // 100KB de texto
    
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] })
    });

    await expect(getCoordinates(entradaGigante))
      .rejects
      .toThrow('Ciudad no encontrada');
  });
});

// Configuración de Jest
export default {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  collectCoverageFrom: [
    'weather-app.js',
    '!node_modules/**'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};