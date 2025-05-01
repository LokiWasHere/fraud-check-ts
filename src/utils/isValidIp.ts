export default function (ip: string): boolean {
  // IPv4 validation
  const ipv4Pattern = /^((25[0-5]|(2[0-4]|1[0-9]|[1-9]|)[0-9])(\.(?!$)|$)){4}$/;
  if (ipv4Pattern.test(ip)) {
    return true;
  }

  // IPv6 validation
  const ipv6Pattern =
    /^([0-9a-f]{1,4}:){7}([0-9a-f]{1,4})$|^(([0-9a-f]{1,4}:){0,6})?::((([0-9a-f]{1,4}:){0,6})([0-9a-f]{1,4}))?$/i;
  return ipv6Pattern.test(ip);
}
