const { getBalance, setBalance, randInt, bigReward } = require("./_bigWinHelper");

module.exports = {
  config: {
    name: "duel",
    aliases: ["quickduel"],
    version: "1.0",
    author: "ZYNX",
    countDown: 5,
    role: 0,
    category: "economy",
    shortDescription: { en: "Roll higher power than rival to win 10k-20k$" },
    guide: { en: "{pn}" }
  },

  onStart: async function ({ api, event, usersData }) {
    const { senderID, threadID, messageID } = event;
    const myPower = randInt(40, 100);
    const rivalPower = randInt(25, 95);
    const won = myPower >= rivalPower;

    const userData = await usersData.get(senderID);
    const bal = getBalance(userData);
    const reward = won ? bigReward(10000, 20000) : 0;
    const loss = won ? 0 : Math.min(bal, 2500);
    const newBal = await setBalance(usersData, senderID, bal + reward - loss, userData);

    return api.sendMessage(
      `⚔️ Your Power: ${myPower} vs Rival: ${rivalPower}\n\n` +
      (won
        ? `🏆 Duel won! +${reward.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`
        : `💥 Duel lost! -${loss.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`),
      threadID,
      messageID
    );
  }
};
