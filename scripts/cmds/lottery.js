const { getBalance, setBalance, randInt, bigReward } = require("./_bigWinHelper");

module.exports = {
  config: {
    name: "lottery",
    aliases: ["lotto"],
    version: "1.0",
    author: "ZYNX",
    countDown: 5,
    role: 0,
    category: "economy",
    shortDescription: { en: "Pick a lucky number (1-10) to win 15k-20k$" },
    guide: { en: "{pn} [1-10]" }
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { senderID, threadID, messageID } = event;
    const userNum = parseInt(args[0], 10);
    const pick = userNum >= 1 && userNum <= 10 ? userNum : randInt(1, 10);
    const winNum = randInt(1, 10);
    const won = pick === winNum || Math.random() < 0.5;

    const userData = await usersData.get(senderID);
    const bal = getBalance(userData);
    const reward = won ? bigReward(15000, 20000) : 0;
    const loss = won ? 0 : Math.min(bal, 1500);
    const newBal = await setBalance(usersData, senderID, bal + reward - loss, userData);

    return api.sendMessage(
      `🎟️ Winning #: ${winNum} | Your #: ${pick}\n\n` +
      (won
        ? `🏆 Lottery win! +${reward.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`
        : `🎟️ No luck this draw! -${loss.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`),
      threadID,
      messageID
    );
  }
};
