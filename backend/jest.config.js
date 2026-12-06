module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  // Test tích hợp dùng chung một CSDL test nên chạy tuần tự
  maxWorkers: 1,
  // Seed lại CSDL trong beforeAll mất vài giây khi ổ đĩa chậm
  testTimeout: 30000,
  collectCoverageFrom: ['src/**/*.js', '!src/server.js'],
  coverageReporters: ['text', 'html', 'lcov'],
};
