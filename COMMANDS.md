# ZYNX-AI Command Reference

Complete documentation of core commands available in **ZYNX-AI**.  
*(Replace `{pn}` with your configured bot prefix from `config.json`.)*

---

## Media & Music

| Command | Aliases | Role | Usage | Description |
| :--- | :--- | :--- | :--- | :--- |
| `sing` | `song`, `music`, `play` | Everyone (`0`) | `{pn}sing <song name>` | Searches YouTube, renders a 10-track `node-canvas` card, and sends audio upon number reply (`1–10`) with reaction status. |
| `autodl` | — | Auto (`onChat`) | *Send any media link* | Automatically detects supported social media/video URLs in chat and downloads media with fallback APIs. |

---

## Utility & Group Management

| Command | Aliases | Role | Usage | Description |
| :--- | :--- | :--- | :--- | :--- |
| `groupinfo` | `ginfo`, `gcinfo`, `boxinfo` | Everyone (`0`) | `{pn}groupinfo` | Generates a `node-canvas` group card showing member count, admin list, message count, approval mode, and invite status. |
| `forkLink` | — | Everyone (`0`) | `fork` *(no prefix)* | Sends the official repository URL when `fork` is typed without a prefix (20-minute cooldown per user). |

---

## Fun & Interactive

| Command | Aliases | Role | Usage | Description |
| :--- | :--- | :--- | :--- | :--- |
| `couple` | `love`, `ship`, `match` | Everyone (`0`) | `{pn}couple [@user1] [@user2]` | Generates a custom `node-canvas` compatibility card with avatars, progress ring, and match percentage. |
| `autosticker` | `stickerauto`, `as` | Everyone (`0`) | `{pn}autosticker <on/off/status>` | Automatically replies with a random sticker from a 100-sticker pool whenever a sticker is sent in chat. |

---

## Economy & Games

| Command | Category | Reward Range | Description |
| :--- | :--- | :--- | :--- |
| `treasure` | Economy | `$10,000 – $20,000` | Dig and unlock hidden treasure rewards synced with user balance. |
| `vault` | Economy | `$10,000 – $20,000` | Crack the secure vault for high-value cash payouts. |
| `heist` | Economy | `$10,000 – $20,000` | High-reward heist game with synchronized balance updates. |

---

## Role Legend
- **`0` (Everyone):** Usable by all group and inbox users.
- **`1` (Group Admin):** Restricted to group administrators.
- **`2` (Bot Admin):** Restricted to bot owners listed in `config.json`.
