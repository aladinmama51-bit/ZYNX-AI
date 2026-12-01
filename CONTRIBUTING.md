# Contributing to ZYNX-AI

Thank you for your interest in contributing to **ZYNX-AI**! Contributions such as new commands, bug fixes, performance improvements, and documentation updates are always welcome.

## Getting Started

1. **Fork the Repository**
   Click the **Fork** button at the top right of the repository page.

2. **Clone Your Fork**
   ```bash
   git clone [https://github.com/YOUR_USERNAME/ZYNX-AI.git](https://github.com/YOUR_USERNAME/ZYNX-AI.git)
   cd ZYNX-AI
Create a New Branch

Bash
git checkout -b feat/your-feature-name
Install Dependencies

Bash
npm install







Adding a New Command (scripts/cmds/)
All custom commands live inside scripts/cmds/. Follow this standard module structure:

JavaScript
module.exports = {
  config: {
    name: "example",
    aliases: ["ex"],
    version: "1.0.0",
    author: "YourName",
    countDown: 5,
    role: 0, // 0: Everyone, 1: Group Admin, 2: Bot Admin
    category: "utility",
    shortDescription: {
      en: "Short description of the command"
    },
    longDescription: {
      en: "Detailed description of how the command works"
    },
    guide: {
      en: "{pn} <argument>"
    }
  },

  onStart: async function ({ api, event, args, message }) {
    // Command execution logic
  }
};
Command Guidelines
Node.js Compatibility: Target Node.js 20.x standards (async/await, clean error handling with try/catch).

Clean Output: Keep bot responses concise, readable, and free of unnecessary clutter or promotional tags.

Temporary Files: If your command generates images or audio (node-canvas, fs-extra), save them inside scripts/cmds/cache/ and delete them immediately after sending.

Rate Limiting & Safety: Set an appropriate countDown and validate user inputs before executing API calls or file operations.

Pull Request Process
Test your changes locally to ensure there are no syntax or runtime errors.

Keep pull requests focused on a single feature or bug fix.

Provide a clear description of what was added or changed in your PR summary.

Ensure sensitive files (account.txt, credentials, tokens) are never committed.
