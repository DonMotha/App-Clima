module.exports = {
  testEnvironment: "node",
  transform: {}, // necesario para ESM
  collectCoverageFrom: [
    "weather-app.js",
    "!node_modules/**"
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 60,
      lines: 60,
      statements: 60
    }
  }
};
