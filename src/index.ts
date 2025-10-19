/**
 * Main entry point for the fraud-check-ts package
 * Exports the FraudChecker class and related types
 */

// Export the main class
export { FraudChecker } from "./FraudChecker";
export { FraudChecker as default } from "./FraudChecker";

// Export types
export type {
  ConstructorType,
  VerifyOptions,
  VerifyResponse,
  VerifySuccessResponse,
  VerifyFailureResponse,
  FailureReason,
  IpApiResponse,
  IpApiSuccessResponse,
  IpApiFailResponse,
} from "./types";

// Export factory function
export { fraudChecker } from "./factories";

// Export utility functions if needed
export { isValidIp } from "./utils/isValidIp";
