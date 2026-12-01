### ২. `CHANGELOG.md`

```markdown
# Changelog

All notable changes, new commands, and improvements to **ZYNX-AI** are documented in this file.

## [7.1.0] - 2026-12-01

### Added
- **`sing` (`song`, `music`, `play`):** Upgraded YouTube music search with a custom `node-canvas` track list card, reaction-based status updates (`⏳` / `✅` / `❌`), and multi-API audio fallback.
- **`groupinfo` (`ginfo`, `gcinfo`, `boxinfo`):** Added a high-resolution `node-canvas` group summary card displaying member stats, admin list, message count, and thread settings.
- **`couple` (`love`, `ship`, `match`):** Added an advanced glassmorphism compatibility card generator with circular avatars, heart progress ring, and custom tiers.
- **`autosticker` (`stickerauto`, `as`):** Added automatic sticker reply support with 100 sticker IDs and per-thread `on`/`off` toggles.
- **`forkLink`:** Added a no-prefix `fork` trigger with a 20-minute per-user cooldown.

### Changed
- Standardized clean message formatting across utility, media, and economy modules.
- Improved temporary cache cleanup for generated canvas images and downloaded audio files.

## [7.0.0] - 2026-11-15

### Added
- Initial **ZYNX-AI v7.0.0** release built on GoatBot V2 architecture for **Node.js 20.x**.
- Core runner and configuration files (`ZYNX.js`, `index.js`, `config.json`, `configCommands.json`).
- Docker deployment support (`Dockerfile`) and automated backup/update utilities (`restoreBackup.js`, `update.js`, `updater.js`).
- Base documentation (`README.md`, `DOCS.md`, `DOWNLOAD_SECURITY_NOTE.md`).
