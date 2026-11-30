const { getBalance, setBalance, bigReward } = require("./_bigWinHelper");

module.exports = {
  config: {
    name: "jackpot10k",
    aliases: ["megawin", "10k"],
    version: "1.0",
    author: "ZYNX",
    countDown: 6,
    role: 0,
    category: "economy",
    shortDescription: { en: "Claim a big win between 10k$ and 20k$" },
    guide: { en: "{pn}" }
  },

  onStart: async function ({ api, event, usersData }) {
    const { senderID, threadID, messageID } = event;
    const won = Math.random() < 0.6;
    const userData = await usersData.get(senderID);
    const bal = getBalance(userData);

    const reward = won ? bigReward(10000, 20000) : 0;
    const loss = won ? 0 : Math.min(bal, 2000);
    const newBal = await setBalance(usersData, senderID, bal + reward - loss, userData);

    return api.sendMessage(
      won
        ? `👑 Mega payout! +${reward.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`
        : `💨 Missed this round! -${loss.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`,
      threadID,
      messageID
    );
  }
};
