/**
 * Failure reason types for IP verification
 */
export type FailureReason =
  | "invalid_ip"
  | "status_fail"
  | "is_proxy"
  | "is_hosting"
  | "banned_country"
  | "not_valid_country";

/**
 * IP-API response when the request fails
 */
export type IpApiFailResponse = {
  status: "fail";
  countryCode: undefined;
  org: undefined;
  proxy: undefined;
  hosting: undefined;
};

/**
 * IP-API response when the request succeeds
 */
export type IpApiSuccessResponse = {
  status: "success";
  countryCode: string;
  org: "iCloud Private Relay" | "Cloudflare WARP" | string;
  proxy: boolean;
  hosting: boolean;
};

/**
 * Union type for IP-API responses
 */
export type IpApiResponse = IpApiFailResponse | IpApiSuccessResponse;

/**
 * Constructor options for FraudChecker
 */
export type ConstructorType = {
  key?: string;
};

/**
 * Options for verifying an IP address
 */
export type VerifyOptions = (
  | { validCountries: string[] }
  | { bannedCountries: string[] }
) & {
  allowProxy?: boolean;
  allowHosting?: boolean;
  allowFailStatus?: boolean;
  byPassIcloudRelay?: boolean;
  byPassCloudflareWarp?: boolean;
  byPassCustomRelay?: string[];
};

/**
 * Successful verification response
 */
export type VerifySuccessResponse = {
  success: true;
};

/**
 * Failed verification response
 */
export type VerifyFailureResponse = {
  success: false;
  reason: FailureReason | string;
};

/**
 * Union type for verification responses
 */
export type VerifyResponse = VerifySuccessResponse | VerifyFailureResponse;
