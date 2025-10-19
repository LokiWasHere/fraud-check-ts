import type { ConstructorType, VerifyOptions, VerifyResponse } from "./types";
import { fetchIpInfo } from "./services/ipApi";
import { isValidIp } from "./utils/isValidIp";

/**
 * FraudChecker class for validating IP addresses against fraud criteria
 */
export class FraudChecker {
  readonly key: string | undefined;

  constructor(payload: ConstructorType) {
    this.key = typeof payload.key === "string" ? payload.key : undefined;
  }

  /**
   * Verifies an IP address against the provided options
   * @param ip - The IP address to verify
   * @param opts - Verification options including country filters and flags
   * @returns Promise resolving to verification result
   */
  public async verify(
    ip: string,
    opts: VerifyOptions
  ): Promise<VerifyResponse> {
    try {
      if (!isValidIp(ip)) {
        throw "invalid_ip";
      }

      const result = await fetchIpInfo(ip, this.key);

      // Check if API call failed
      if (result.status === "fail") {
        if (opts.allowFailStatus) {
          return { success: true };
        }

        throw "status_fail";
      }

      // Check proxy status
      const isBypassedProxy =
        (opts.byPassIcloudRelay && result.org === "iCloud Private Relay") ||
        (opts.byPassCloudflareWarp && result.org === "Cloudflare WARP") ||
        (opts.byPassCustomRelay?.includes(result.org) ?? false);

      if (result.proxy && !opts.allowProxy && !isBypassedProxy) {
        throw "is_proxy";
      }

      // Check hosting status
      if (result.hosting && !opts.allowHosting) {
        throw "is_hosting";
      }

      // Check banned countries
      if (
        "bannedCountries" in opts &&
        opts.bannedCountries.includes(result.countryCode)
      ) {
        throw "banned_country";
      }

      // Check valid countries
      if (
        "validCountries" in opts &&
        !opts.validCountries.includes(result.countryCode)
      ) {
        throw "not_valid_country";
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        reason: String(error),
      };
    }
  }

  /**
   * Static factory method to create a FraudChecker instance
   * @param payload - Constructor options
   * @returns New FraudChecker instance
   */
  static fraudChecker(payload: ConstructorType): FraudChecker {
    return new FraudChecker(payload);
  }
}
