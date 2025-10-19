import { fraudChecker } from "../src/factories";
import { FraudChecker } from "../src/FraudChecker";

describe("fraudChecker factory function", () => {
  it("should create a FraudChecker instance with API key", () => {
    const checker = fraudChecker({ key: "test-api-key" });

    expect(checker).toBeInstanceOf(FraudChecker);
    expect(checker.key).toBe("test-api-key");
  });

  it("should create a FraudChecker instance without API key", () => {
    const checker = fraudChecker({});

    expect(checker).toBeInstanceOf(FraudChecker);
    expect(checker.key).toBeUndefined();
  });

  it("should create independent instances", () => {
    const checker1 = fraudChecker({ key: "key1" });
    const checker2 = fraudChecker({ key: "key2" });

    expect(checker1).not.toBe(checker2);
    expect(checker1.key).toBe("key1");
    expect(checker2.key).toBe("key2");
  });

  it("should handle undefined key as missing key", () => {
    const checker = fraudChecker({ key: undefined });

    expect(checker).toBeInstanceOf(FraudChecker);
    expect(checker.key).toBeUndefined();
  });
});
