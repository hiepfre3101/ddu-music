module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  // Test tích hợp dùng chung một CSDL test nên chạy tuần tự
  maxWorkers: 1,
  collectCoverageFrom: ['src/**/*.js', '!src/server.js'],
  coverageReporters: ['text', 'html', 'lcov'],
};
