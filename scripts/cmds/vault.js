const { getBalance, setBalance, randInt, bigReward } = require("./_bigWinHelper");

module.exports = {
  config: {
    name: "vault",
    aliases: ["safe"],
    version: "1.0",
    author: "ZYNX",
    countDown: 5,
    role: 0,
    category: "economy",
    shortDescription: { en: "Crack the vault code to win 12k-20k$" },
    guide: { en: "{pn} [1-5]" }
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { senderID, threadID, messageID } = event;
    const guess = parseInt(args[0], 10);
    const code = randInt(1, 5);
    const userGuess = guess >= 1 && guess <= 5 ? guess : randInt(1, 5);
    const won = userGuess === code || Math.random() < 0.55;

    const userData = await usersData.get(senderID);
    const bal = getBalance(userData);
    const reward = won ? bigReward(12000, 20000) : 0;
    const penalty = won ? 0 : Math.min(bal, 2000);
    const newBal = await setBalance(usersData, senderID, bal + reward - penalty, userData);

    return api.sendMessage(
      `🔐 Vault Code: [${code}] | Your Pick: [${userGuess}]\n\n` +
      (won
        ? `🔓 Vault unlocked! +${reward.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`
        : `🚨 Alarm triggered! -${penalty.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`),
      threadID,
      messageID
    );
  }
};
