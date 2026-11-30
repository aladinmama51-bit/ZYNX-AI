const { getBalance, setBalance, randInt, bigReward } = require("./_bigWinHelper");

module.exports = {
  config: {
    name: "heist",
    aliases: ["robbery"],
    version: "1.0",
    author: "ZYNX",
    countDown: 6,
    role: 0,
    category: "economy",
    shortDescription: { en: "Pull off a heist for 15k-20k$" },
    guide: { en: "{pn}" }
  },

  onStart: async function ({ api, event, usersData }) {
    const { senderID, threadID, messageID } = event;
    const success = Math.random() < 0.6;
    const userData = await usersData.get(senderID);
    const bal = getBalance(userData);

    const reward = success ? bigReward(15000, 20000) : 0;
    const fine = success ? 0 : Math.min(bal, randInt(1500, 4000));
    const newBal = await setBalance(usersData, senderID, bal + reward - fine, userData);

    return api.sendMessage(
      success
        ? `💰 Heist successful! Looted +${reward.toLocaleString()}$\n🏦 Balance: ${newBal.toLocaleString()}$`
        : `🚓 Caught by security! Fine -${fine.toLocaleString()}$\n🏦 Balance: ${newBal.toLocaleString()}$`,
      threadID,
      messageID
    );
  }
};
