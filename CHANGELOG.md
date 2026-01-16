# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-16

### Added
- Initial release of opencode-ntfy-notifications
- Support for permission request notifications (high priority)
- Support for question/input request notifications (high priority)
- Support for session idle/task completion notifications (default priority)
- Environment variable configuration (NTFY_TOKEN, NTFY_URL, NTFY_PATH, NTFY_ERROR_LOG, NTFY_DEBOUNCE_MS)
- **Debounce feature** - Prevents duplicate notifications within configurable time window (default: 1000ms)
- Error logging to file when notifications fail
- Comprehensive test suite with debounce testing
- TypeScript type definitions
- MIT License

### Features
- Works with ntfy.sh and self-hosted ntfy servers
- Bun native implementation
- Zero configuration with sensible defaults
- Graceful degradation when token is not configured
- Debouncing prevents notification spam
- Detailed logging for troubleshooting

[1.0.0]: https://github.com/israelsaba/opencode-ntfy-notifications/releases/tag/v1.0.0
