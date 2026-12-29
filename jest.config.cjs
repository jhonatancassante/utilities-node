const nextJest = require("next/jest");
const { config } = require("dotenv");

config({ path: ".env.test" });

const createJestConfig = nextJest({
  dir: ".",
});

const jestConfig = createJestConfig({
  setupFilesAfterEnv: ["<rootDir>/tests/close-database-pool.ts"],
  extensionsToTreatAsEsm: [".ts", ".tsx"],
  moduleDirectories: ["node_modules", "<rootDir>"],
  testTimeout: 60000,
  collectCoverageFrom: [
    "features/**/lib/**/*.{js,ts}",
    "infra/**/*.ts",
    "lib/**/*.ts",
    "models/**/*.ts",
    "!infra/migrations/**",
    "!infra/scripts/**",
    "!**/*.test.{js,ts}",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "json-summary"],
});

module.exports = jestConfig;
