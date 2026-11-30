const { getBalance, setBalance, randInt, bigReward } = require("./_bigWinHelper");

module.exports = {
  config: {
    name: "meteor",
    aliases: ["crash"],
    version: "1.0",
    author: "ZYNX",
    countDown: 5,
    role: 0,
    category: "economy",
    shortDescription: { en: "Cash out before meteor crash for 10k-20k$" },
    guide: { en: "{pn} [1.5-5.0]" }
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { senderID, threadID, messageID } = event;
    const targetMult = Math.min(5, Math.max(1.2, parseFloat(args[0]) || 2.0));
    const crashAt = Number((Math.random() * 4 + 1.1).toFixed(2));
    const cashedOut = targetMult <= crashAt;

    const userData = await usersData.get(senderID);
    const bal = getBalance(userData);
    const reward = cashedOut ? bigReward(10000, 20000) : 0;
    const loss = cashedOut ? 0 : Math.min(bal, randInt(1000, 3500));
    const newBal = await setBalance(usersData, senderID, bal + reward - loss, userData);

    return api.sendMessage(
      `☄️ Crash Point: ${crashAt}x | Target: ${targetMult}x\n\n` +
      (cashedOut
        ? `🚀 Cashed out safe! +${reward.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`
        : `💥 Crashed early! -${loss.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`),
      threadID,
      messageID
    );
  }
};
