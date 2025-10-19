import { isValidIp } from "../src/utils/isValidIp";

describe("isValidIp", () => {
  describe("Valid IPv4 addresses", () => {
    it("should validate standard IPv4 addresses", () => {
      expect(isValidIp("192.168.1.1")).toBe(true);
      expect(isValidIp("8.8.8.8")).toBe(true);
      expect(isValidIp("127.0.0.1")).toBe(true);
      expect(isValidIp("0.0.0.0")).toBe(true);
      expect(isValidIp("255.255.255.255")).toBe(true);
    });

    it("should validate edge case IPv4 addresses", () => {
      expect(isValidIp("10.0.0.1")).toBe(true);
      expect(isValidIp("172.16.0.1")).toBe(true);
      expect(isValidIp("192.168.0.1")).toBe(true);
      expect(isValidIp("1.1.1.1")).toBe(true);
    });
  });

  describe("Invalid IPv4 addresses", () => {
    it("should reject IPv4 addresses with invalid octets", () => {
      expect(isValidIp("256.1.1.1")).toBe(false);
      expect(isValidIp("1.256.1.1")).toBe(false);
      expect(isValidIp("1.1.256.1")).toBe(false);
      expect(isValidIp("1.1.1.256")).toBe(false);
      expect(isValidIp("999.999.999.999")).toBe(false);
    });

    it("should reject malformed IPv4 addresses", () => {
      expect(isValidIp("192.168.1")).toBe(false);
      expect(isValidIp("192.168.1.1.1")).toBe(false);
      expect(isValidIp("192.168..1")).toBe(false);
      expect(isValidIp("192.168.1.")).toBe(false);
      expect(isValidIp(".192.168.1.1")).toBe(false);
    });
  });

  describe("Valid IPv6 addresses", () => {
    it("should validate full IPv6 addresses", () => {
      expect(isValidIp("2001:0db8:85a3:0000:0000:8a2e:0370:7334")).toBe(true);
      expect(isValidIp("2001:db8:85a3:0:0:8a2e:370:7334")).toBe(true);
      expect(isValidIp("fe80:0000:0000:0000:0204:61ff:fe9d:f156")).toBe(true);
    });

    it("should validate compressed IPv6 addresses", () => {
      expect(isValidIp("::1")).toBe(true);
      expect(isValidIp("::")).toBe(true);
      expect(isValidIp("2001:db8::8a2e:370:7334")).toBe(true);
      expect(isValidIp("::ffff:192.0.2.1")).toBe(false); // IPv4-mapped IPv6 not fully supported
    });

    it("should validate various IPv6 formats", () => {
      expect(isValidIp("2001:0db8:0000:0000:0000:ff00:0042:8329")).toBe(true);
      expect(isValidIp("2001:db8:0:0:0:ff00:42:8329")).toBe(true);
      expect(isValidIp("fe80::1")).toBe(true);
    });
  });

  describe("Invalid IPv6 addresses", () => {
    it("should reject malformed IPv6 addresses", () => {
      expect(isValidIp("2001:0db8:85a3::8a2e:370k:7334")).toBe(false); // 'k' is invalid
      expect(isValidIp("02001:0db8:0000:0000:0000:ff00:0042:8329")).toBe(false); // Too many digits
      expect(isValidIp("2001:0db8:85a3:::8a2e:370:7334")).toBe(false); // Triple colon
    });

    it("should reject too many groups", () => {
      expect(isValidIp("2001:0db8:85a3:0000:0000:8a2e:0370:7334:extra")).toBe(
        false
      );
    });
  });

  describe("Invalid inputs", () => {
    it("should reject empty and null-like values", () => {
      expect(isValidIp("")).toBe(false);
      expect(isValidIp(" ")).toBe(false);
    });

    it("should reject non-IP strings", () => {
      expect(isValidIp("not-an-ip")).toBe(false);
      expect(isValidIp("abc.def.ghi.jkl")).toBe(false);
      expect(isValidIp("example.com")).toBe(false);
      expect(isValidIp("192.168.1.1/24")).toBe(false);
    });

    it("should reject special characters and spaces", () => {
      expect(isValidIp("192.168.1.1 ")).toBe(false);
      expect(isValidIp(" 192.168.1.1")).toBe(false);
      expect(isValidIp("192.168.1.1\n")).toBe(false);
    });
  });
});
