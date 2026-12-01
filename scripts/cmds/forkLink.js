const COOLDOWN_MS = 20 * 60 * 1000; // 20 minutes
const REPO_URL = "https://github.com/who-arch/ZYNX-AI.git";
const userCooldowns = new Map();

function formatRemaining(ms) {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${secs}s`;
}

module.exports = {
  config: {
    name: "forkLink",
    version: "1.0.0",
    author: "ZYNX",
    countDown: 1,
    role: 0,
    category: "utility",
    shortDescription: {
      en: "Send GitHub repo link when user types fork without prefix (20m per user)"
    },
    guide: {
      en: "Type 'fork' in chat without prefix."
    }
  },

  onStart: async function ({ api, event }) {
    return api.sendMessage(
      `🔗 ${REPO_URL}`,
      event.threadID,
      event.messageID
    );
  },

  onChat: async function ({ api, event }) {
    const { senderID, threadID, messageID, body } = event;
    if (!body || !senderID) return;
    if (String(senderID) === String(api.getCurrentUserID())) return;

    const cleanText = String(body).trim().toLowerCase();
    if (cleanText !== "fork") return;

    const now = Date.now();
    const uid = String(senderID);
    const lastUsed = userCooldowns.get(uid) || 0;
    const elapsed = now - lastUsed;

    if (elapsed < COOLDOWN_MS) {
      const waitText = formatRemaining(COOLDOWN_MS - elapsed);
      return api.sendMessage(
        `⏳ আপনি ইতিমধ্যে লিংক নিয়েছেন। আবার ${waitText} পর চেষ্টা করুন।`,
        threadID,
        messageID
      );
    }

    userCooldowns.set(uid, now);
    return api.sendMessage(
      `🔗 ${REPO_URL}`,
      threadID,
      messageID
    );
  }
};
