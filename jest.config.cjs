const nextJest = require("next/jest");
const { config } = require("dotenv");

config({ path: ".env.test" });

const createJestConfig = nextJest({
  dir: ".",
});

const jestConfig = createJestConfig({
  setupFilesAfterEnv: ["<rootDir>/tests/close-database-pool.js"],
  moduleDirectories: ["node_modules", "<rootDir>"],
  testTimeout: 60000,
  collectCoverageFrom: [
    "features/**/lib/**/*.js",
    "infra/**/*.js",
    "lib/**/*.js",
    "models/**/*.js",
    "!infra/migrations/**",
    "!infra/scripts/**",
    "!**/*.test.js",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "json-summary"],
});

module.exports = jestConfig;
