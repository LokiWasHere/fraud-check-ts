import { FraudChecker } from "../src/FraudChecker";
import type { IpApiResponse } from "../src/types";
import * as ipApiService from "../src/services/ipApi";

describe("FraudChecker", () => {
  let mockFetchIpInfo: jest.SpyInstance;

  beforeEach(() => {
    // Spy on fetchIpInfo instead of mocking the entire module
    mockFetchIpInfo = jest
      .spyOn(ipApiService, "fetchIpInfo")
      .mockImplementation();
  });

  afterEach(() => {
    // Restore the original implementation after each test
    mockFetchIpInfo.mockRestore();
  });

  describe("Constructor", () => {
    it("should create instance with API key", () => {
      const checker = new FraudChecker({ key: "test-key" });
      expect(checker.key).toBe("test-key");
    });

    it("should create instance without API key", () => {
      const checker = new FraudChecker({});
      expect(checker.key).toBeUndefined();
    });
  });

  describe("verify method", () => {
    let checker: FraudChecker;

    beforeEach(() => {
      checker = new FraudChecker({ key: "test-key" });
    });

    describe("IP validation", () => {
      it("should reject invalid IP address", async () => {
        const result = await checker.verify("invalid-ip", {
          validCountries: ["US"],
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("invalid_ip");
        }
        expect(mockFetchIpInfo).not.toHaveBeenCalled();
      });

      it("should accept valid IPv4 address", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Test Org",
          proxy: false,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("8.8.8.8", {
          validCountries: ["US"],
        });

        expect(result.success).toBe(true);
        expect(mockFetchIpInfo).toHaveBeenCalledWith("8.8.8.8", "test-key");
      });

      it("should accept valid IPv6 address", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Test Org",
          proxy: false,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("2001:4860:4860::8888", {
          validCountries: ["US"],
        });

        expect(result.success).toBe(true);
        expect(mockFetchIpInfo).toHaveBeenCalledWith(
          "2001:4860:4860::8888",
          "test-key"
        );
      });
    });

    describe("API status handling", () => {
      it("should reject when API returns fail status and allowFailStatus is false", async () => {
        const mockResponse: IpApiResponse = {
          status: "fail",
          countryCode: undefined,
          org: undefined,
          proxy: undefined,
          hosting: undefined,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("8.8.8.8", {
          validCountries: ["US"],
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("status_fail");
        }
      });

      it("should accept when API returns fail status and allowFailStatus is true", async () => {
        const mockResponse: IpApiResponse = {
          status: "fail",
          countryCode: undefined,
          org: undefined,
          proxy: undefined,
          hosting: undefined,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("8.8.8.8", {
          validCountries: ["US"],
          allowFailStatus: true,
        });

        expect(result.success).toBe(true);
      });
    });

    describe("Proxy detection", () => {
      it("should reject proxy when allowProxy is false", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Proxy Service",
          proxy: true,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US"],
          allowProxy: false,
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("is_proxy");
        }
      });

      it("should accept proxy when allowProxy is true", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Proxy Service",
          proxy: true,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US"],
          allowProxy: true,
        });

        expect(result.success).toBe(true);
      });

      it("should bypass iCloud Private Relay when byPassIcloudRelay is true", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "iCloud Private Relay",
          proxy: true,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US"],
          allowProxy: false,
          byPassIcloudRelay: true,
        });

        expect(result.success).toBe(true);
      });

      it("should reject iCloud Private Relay when byPassIcloudRelay is false", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "iCloud Private Relay",
          proxy: true,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US"],
          allowProxy: false,
          byPassIcloudRelay: false,
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("is_proxy");
        }
      });

      it("should bypass Cloudflare WARP when byPassCloudflareWarp is true", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Cloudflare WARP",
          proxy: true,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US"],
          allowProxy: false,
          byPassCloudflareWarp: true,
        });

        expect(result.success).toBe(true);
      });

      it("should reject Cloudflare WARP when byPassCloudflareWarp is false", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Cloudflare WARP",
          proxy: true,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US"],
          allowProxy: false,
          byPassCloudflareWarp: false,
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("is_proxy");
        }
      });

      it("should bypass custom relay when in byPassCustomRelay list", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Custom VPN Service",
          proxy: true,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US"],
          allowProxy: false,
          byPassCustomRelay: ["Custom VPN Service", "Another Service"],
        });

        expect(result.success).toBe(true);
      });

      it("should reject custom relay when not in byPassCustomRelay list", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Custom VPN Service",
          proxy: true,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US"],
          allowProxy: false,
          byPassCustomRelay: ["Different Service"],
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("is_proxy");
        }
      });
    });

    describe("Hosting detection", () => {
      it("should reject hosting when allowHosting is false", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Amazon AWS",
          proxy: false,
          hosting: true,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("54.1.1.1", {
          validCountries: ["US"],
          allowHosting: false,
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("is_hosting");
        }
      });

      it("should accept hosting when allowHosting is true", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Amazon AWS",
          proxy: false,
          hosting: true,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("54.1.1.1", {
          validCountries: ["US"],
          allowHosting: true,
        });

        expect(result.success).toBe(true);
      });
    });

    describe("Country filtering with validCountries", () => {
      it("should accept IP from valid country", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Test Org",
          proxy: false,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("8.8.8.8", {
          validCountries: ["US", "CA", "GB"],
        });

        expect(result.success).toBe(true);
      });

      it("should reject IP from country not in valid list", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "CN",
          org: "Test Org",
          proxy: false,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US", "CA", "GB"],
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("not_valid_country");
        }
      });
    });

    describe("Country filtering with bannedCountries", () => {
      it("should accept IP from non-banned country", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Test Org",
          proxy: false,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("8.8.8.8", {
          bannedCountries: ["CN", "RU", "KP"],
        });

        expect(result.success).toBe(true);
      });

      it("should reject IP from banned country", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "CN",
          org: "Test Org",
          proxy: false,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          bannedCountries: ["CN", "RU", "KP"],
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("banned_country");
        }
      });
    });

    describe("Complex scenarios", () => {
      it("should handle multiple checks passing", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "Residential ISP",
          proxy: false,
          hosting: false,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US", "CA"],
          allowProxy: false,
          allowHosting: false,
        });

        expect(result.success).toBe(true);
      });

      it("should fail on first failing check (proxy)", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "VPN Service",
          proxy: true,
          hosting: true,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("1.2.3.4", {
          validCountries: ["US"],
          allowProxy: false,
          allowHosting: false,
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("is_proxy");
        }
      });

      it("should check hosting if proxy check passes", async () => {
        const mockResponse: IpApiResponse = {
          status: "success",
          countryCode: "US",
          org: "AWS",
          proxy: false,
          hosting: true,
        };

        mockFetchIpInfo.mockResolvedValueOnce(mockResponse);

        const result = await checker.verify("54.1.1.1", {
          validCountries: ["US"],
          allowProxy: false,
          allowHosting: false,
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toBe("is_hosting");
        }
      });
    });

    describe("Error handling", () => {
      it("should handle API errors gracefully", async () => {
        mockFetchIpInfo.mockRejectedValueOnce(new Error("Network error"));

        const result = await checker.verify("8.8.8.8", {
          validCountries: ["US"],
        });

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.reason).toContain("Error");
        }
      });
    });
  });

  describe("Static factory method", () => {
    it("should create FraudChecker instance via static method", () => {
      const checker = FraudChecker.fraudChecker({ key: "test-key" });
      expect(checker).toBeInstanceOf(FraudChecker);
      expect(checker.key).toBe("test-key");
    });

    it("should create FraudChecker instance without key via static method", () => {
      const checker = FraudChecker.fraudChecker({});
      expect(checker).toBeInstanceOf(FraudChecker);
      expect(checker.key).toBeUndefined();
    });
  });
});
