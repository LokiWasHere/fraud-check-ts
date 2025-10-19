import type { IpApiResponse } from "../src/types";
import { fetchIpInfo } from "../src/services/ipApi";

describe("fetchIpInfo", () => {
  // Store original fetch to restore later
  const originalFetch = global.fetch;
  const mockFetch = jest.fn();

  beforeAll(() => {
    // Mock the global fetch function for all tests in this suite
    global.fetch = mockFetch as any;
  });

  afterAll(() => {
    // Restore original fetch after all tests
    global.fetch = originalFetch;
  });

  beforeEach(() => {
    // Clear all mocks before each test
    mockFetch.mockClear();
  });

  describe("Successful API calls", () => {
    it("should fetch IP info without API key (free tier)", async () => {
      const mockResponse: IpApiResponse = {
        status: "success",
        countryCode: "US",
        org: "Google LLC",
        proxy: false,
        hosting: false,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await fetchIpInfo("8.8.8.8");

      expect(result).toEqual(mockResponse);
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("http://ip-api.com/json/8.8.8.8")
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining(
          "fields=status%2CcountryCode%2Cproxy%2Chosting%2Corg"
        )
      );
    });

    it("should fetch IP info with API key (pro tier)", async () => {
      const mockResponse: IpApiResponse = {
        status: "success",
        countryCode: "GB",
        org: "BBC",
        proxy: false,
        hosting: false,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const apiKey = "test-api-key-123";
      const result = await fetchIpInfo("1.1.1.1", apiKey);

      expect(result).toEqual(mockResponse);
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("https://pro.ip-api.com/json/1.1.1.1")
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining(`key=${apiKey}`)
      );
    });

    it("should handle proxy detection", async () => {
      const mockResponse: IpApiResponse = {
        status: "success",
        countryCode: "NL",
        org: "ProxyService",
        proxy: true,
        hosting: false,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await fetchIpInfo("192.168.1.1");

      expect(result.status).toBe("success");
      if (result.status === "success") {
        expect(result.proxy).toBe(true);
      }
    });

    it("should handle hosting detection", async () => {
      const mockResponse: IpApiResponse = {
        status: "success",
        countryCode: "US",
        org: "Amazon AWS",
        proxy: false,
        hosting: true,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await fetchIpInfo("54.1.1.1");

      expect(result.status).toBe("success");
      if (result.status === "success") {
        expect(result.hosting).toBe(true);
      }
    });

    it("should handle iCloud Private Relay", async () => {
      const mockResponse: IpApiResponse = {
        status: "success",
        countryCode: "US",
        org: "iCloud Private Relay",
        proxy: true,
        hosting: false,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await fetchIpInfo("17.1.1.1");

      expect(result.status).toBe("success");
      if (result.status === "success") {
        expect(result.org).toBe("iCloud Private Relay");
      }
    });

    it("should handle Cloudflare WARP", async () => {
      const mockResponse: IpApiResponse = {
        status: "success",
        countryCode: "US",
        org: "Cloudflare WARP",
        proxy: true,
        hosting: false,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await fetchIpInfo("1.1.1.1");

      expect(result.status).toBe("success");
      if (result.status === "success") {
        expect(result.org).toBe("Cloudflare WARP");
      }
    });
  });

  describe("Failed API calls", () => {
    it("should handle fail status from API", async () => {
      const mockResponse: IpApiResponse = {
        status: "fail",
        countryCode: undefined,
        org: undefined,
        proxy: undefined,
        hosting: undefined,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await fetchIpInfo("invalid-ip");

      expect(result.status).toBe("fail");
    });

    it("should throw error on HTTP error", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      } as Response);

      await expect(fetchIpInfo("8.8.8.8")).rejects.toThrow(
        "HTTP error! status: 404"
      );
    });

    it("should handle network errors", async () => {
      const networkError = new Error("Network error");
      mockFetch.mockRejectedValueOnce(networkError);

      await expect(fetchIpInfo("8.8.8.8")).rejects.toThrow("Network error");
    });

    it("should handle JSON parsing errors", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new Error("Invalid JSON");
        },
      } as unknown as Response);

      await expect(fetchIpInfo("8.8.8.8")).rejects.toThrow("Invalid JSON");
    });
  });

  describe("API URL construction", () => {
    it("should use free tier URL when no API key is provided", async () => {
      const mockResponse: IpApiResponse = {
        status: "success",
        countryCode: "US",
        org: "Test",
        proxy: false,
        hosting: false,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      await fetchIpInfo("1.2.3.4");

      const calledUrl = mockFetch.mock.calls?.[0]?.[0] as string;
      expect(calledUrl).toContain("http://ip-api.com/json/");
      expect(calledUrl).not.toContain("https://pro.ip-api.com");
      expect(calledUrl).not.toContain("key=");
    });

    it("should use pro tier URL when API key is provided", async () => {
      const mockResponse: IpApiResponse = {
        status: "success",
        countryCode: "US",
        org: "Test",
        proxy: false,
        hosting: false,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      await fetchIpInfo("1.2.3.4", "my-api-key");

      const calledUrl = mockFetch.mock.calls[0][0] as string;
      expect(calledUrl).toContain("https://pro.ip-api.com/json/");
      expect(calledUrl).toContain("key=my-api-key");
    });

    it("should include correct query parameters", async () => {
      const mockResponse: IpApiResponse = {
        status: "success",
        countryCode: "US",
        org: "Test",
        proxy: false,
        hosting: false,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      await fetchIpInfo("1.2.3.4");

      const calledUrl = mockFetch.mock.calls[0][0] as string;
      expect(calledUrl).toContain(
        "fields=status%2CcountryCode%2Cproxy%2Chosting%2Corg"
      );
    });
  });
});
