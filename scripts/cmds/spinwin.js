const { getBalance, setBalance, bigReward } = require("./_bigWinHelper");

const WHEELS = ["💎", "👑", "💵", "🚀", "🔥"];

module.exports = {
  config: {
    name: "spinwin",
    aliases: ["bigspin"],
    version: "1.0",
    author: "ZYNX",
    countDown: 5,
    role: 0,
    category: "economy",
    shortDescription: { en: "Spin the wheel to win 10k-20k$" },
    guide: { en: "{pn}" }
  },

  onStart: async function ({ api, event, usersData }) {
    const { senderID, threadID, messageID } = event;
    const pick = WHEELS[Math.floor(Math.random() * WHEELS.length)];
    const won = Math.random() < 0.65;
    const userData = await usersData.get(senderID);
    const bal = getBalance(userData);

    const reward = won ? bigReward(10000, 20000) : 0;
    const loss = won ? 0 : Math.min(bal, 2000);
    const newBal = await setBalance(usersData, senderID, bal + reward - loss, userData);

    return api.sendMessage(
      `🎡 Wheel Landed: ${pick}\n\n` +
      (won
        ? `🎉 Big spin hit! +${reward.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`
        : `❌ Miss! -${loss.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`),
      threadID,
      messageID
    );
  }
};
