module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.js'],
  // Integration tests share a MongoDB database and must run sequentially
  workerThreads: false,
  maxWorkers: 1,
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/infrastructure/web/server.js',
  ],
  coverageDirectory: 'coverage',
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
