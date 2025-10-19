import { FraudChecker } from "./FraudChecker";
import type { ConstructorType } from "./types";

/**
 * Factory function to create a FraudChecker instance
 * @param payload - Constructor options
 * @returns New FraudChecker instance
 */
export function fraudChecker(payload: ConstructorType): FraudChecker {
  return new FraudChecker(payload);
}
