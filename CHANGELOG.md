# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.5.0] - 2025-10-19

### Added

- ✨ **byPassCustomRelay** option - Whitelist specific VPN/proxy organizations by name
- ✨ **byPassCloudflareWarp** option - Allow Cloudflare WARP specifically
- ✨ **isValidIp** utility exported - Validate IPv4/IPv6 addresses independently
- 📚 Comprehensive README with detailed examples for all options
- 🧪 Complete test suite with 100% coverage of all features
- 📝 Detailed documentation files (PROXY_BYPASS_GUIDE.md, TESTING.md)
- 🔧 .npmignore file to exclude unnecessary files from package
- 📄 LICENSE file (ISC License)

### Changed

- 🔧 Refactored codebase into modular structure
  - Separated types into `src/types.ts`
  - Extracted API service into `src/services/ipApi.ts`
  - Moved FraudChecker to `src/FraudChecker.ts`
  - Created factory functions in `src/factories.ts`
- 📦 Updated package.json with proper exports field
- 📦 Enhanced package metadata (keywords, repository, homepage)
- 📝 Improved description and documentation
- 🔧 Added TypeScript strict mode support

### Fixed

- 🐛 Fixed proxy bypass logic to handle custom relays correctly
- 🐛 Improved error handling for API failures
- 🔧 Better TypeScript type definitions

## [0.4.0] - Previous Release

### Added

- ✨ **byPassIcloudRelay** option - Allow iCloud Private Relay
- 🔧 Improved error handling

### Features

- Country filtering (whitelist/blacklist)
- Proxy detection
- Hosting detection
- IP validation (IPv4/IPv6)

## [0.3.0] and earlier

Initial releases with basic fraud checking functionality.

---

## Upgrade Guide

### From 0.4.0 to 0.5.0

No breaking changes! All existing code will continue to work.

**New features you can use:**

```typescript
// New: Custom relay bypass
const result = await checker.verify(ip, {
  validCountries: ["US"],
  byPassCustomRelay: ["NordVPN", "ProtonVPN"], // NEW!
});

// New: Cloudflare WARP bypass
const result = await checker.verify(ip, {
  validCountries: ["US"],
  byPassCloudflareWarp: true, // NEW!
});

// New: Direct IP validation
import { isValidIp } from "fraud-check-ts";
const valid = isValidIp("8.8.8.8"); // NEW!
```

---

[0.5.0]: https://github.com/yourusername/fraud-check-ts/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/yourusername/fraud-check-ts/releases/tag/v0.4.0
