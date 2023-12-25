import isValidIp from "./utils/isValidIp";

type IpApiResponse =
  | {
      status: "fail";
      countryCode: undefined;
      org: undefined;
      proxy: undefined;
      hosting: undefined;
    }
  | {
      status: "success";
      countryCode: string;
      org: "iCloud Private Relay" | string;
      proxy: boolean;
      hosting: boolean;
    };

type ConstructorType = {
  key?: string;
};

type VerifyOptions = (
  | { validCountries: string[] }
  | { bannedCountries: string[] }
) & {
  allowProxy?: boolean;
  allowHosting?: boolean;
  allowFailStatus?: boolean;
  byPassIcloudRelay?: boolean;
};

type VerifyResponse =
  | {
      success: true;
    }
  | {
      success: false;
      reason:
        | "invalid_ip"
        | "status_fail"
        | "is_proxy"
        | "is_hosting"
        | "banned_country"
        | "not_valid_country"
        | string;
    };

export default class FraudChecker {
  readonly key: string | undefined;

  constructor(payload: ConstructorType) {
    if (typeof payload.key === "string") {
      this.key = payload.key;
    }
  }

  private async runApi(ip: string) {
    const axios = await import("axios").then((module) => module.default);

    const isPro = Boolean(this.key);

    const apiLink = isPro
      ? "https://pro.ip-api.com/json/"
      : "http://ip-api.com/json/";

    const result = await axios<IpApiResponse>(ip, {
      baseURL: apiLink,
      params: {
        key: isPro ? this.key : undefined,
        fields: "status,countryCode,proxy,hosting,org",
      },
    });

    return result.data;
  }

  public async verify(
    ip: string,
    opts: VerifyOptions
  ): Promise<VerifyResponse> {
    try {
      if (!isValidIp(ip)) {
        throw "invalid_ip";
      }

      const result = await this.runApi(ip);

      if (result.status === "fail") {
        if (opts.allowFailStatus) {
          return {
            success: true,
          };
        }

        throw "status_fail";
      }

      if (
        result.proxy &&
        !opts.allowProxy &&
        !(opts.byPassIcloudRelay && result.org === "iCloud Private Relay")
      ) {
        throw "is_proxy";
      }

      if (result.hosting && !opts.allowHosting) {
        throw "is_hosting";
      }

      if (
        "bannedCountries" in opts &&
        opts.bannedCountries.includes(result.countryCode)
      ) {
        throw "banned_country";
      }

      if (
        "validCountries" in opts &&
        !opts.validCountries.includes(result.countryCode)
      ) {
        throw "not_valid_country";
      }

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        reason: String(error),
      };
    }
  }

  static fraudChecker(payload: ConstructorType) {
    return new FraudChecker(payload);
  }
}

export function fraudChecker(payload: ConstructorType) {
  return new FraudChecker(payload);
}
