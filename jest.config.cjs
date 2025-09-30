module.exports = {
  testEnvironment: "node",
  transform: {}, // necesario para ESM
  collectCoverageFrom: [
    "weather-app.js",
    "!node_modules/**"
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
