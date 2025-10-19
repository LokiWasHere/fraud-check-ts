import type { IpApiResponse } from "../types";

/**
 * Fetches IP information from the IP-API service
 * @param ip - The IP address to query
 * @param apiKey - Optional API key for pro tier access
 * @returns Promise resolving to the API response
 */
export async function fetchIpInfo(
  ip: string,
  apiKey?: string
): Promise<IpApiResponse> {
  const isPro = Boolean(apiKey);
  const apiLink = isPro
    ? "https://pro.ip-api.com/json/"
    : "http://ip-api.com/json/";

  const params = new URLSearchParams({
    ...(isPro && apiKey && { key: apiKey }),
    fields: "status,countryCode,proxy,hosting,org",
  });

  const url = `${apiLink}${ip}?${params}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: IpApiResponse = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}
