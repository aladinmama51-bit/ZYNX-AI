# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 7.x     | :white_check_mark: |
| < 7.0   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability, token leak risk, or critical exploit in **ZYNX-AI**, please report it responsibly instead of opening a public issue.

1. Go to the **Security** tab of this GitHub repository and click **Report a vulnerability** (if Private Vulnerability Reporting is enabled), or contact the repository maintainer directly.
2. Include the following details in your report:
   - Affected file or command (`scripts/cmds/...`, `ZYNX.js`, etc.)
   - Steps to reproduce the issue
   - Potential impact and suggested fix (if available)

## Best Practices for Self-Hosting

- **Never commit `account.txt` or `config.json` with live session cookies/tokens** to a public repository.
- Always keep `account.txt` listed in `.gitignore`.
- Restrict administrative commands using `role: 2` in command configs and configure `adminBot` IDs properly in `config.json`.
