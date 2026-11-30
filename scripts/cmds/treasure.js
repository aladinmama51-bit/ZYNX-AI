const { getBalance, setBalance, randInt, bigReward } = require("./_bigWinHelper");

module.exports = {
  config: {
    name: "treasure",
    aliases: ["chest"],
    version: "1.0",
    author: "ZYNX",
    countDown: 5,
    role: 0,
    category: "economy",
    shortDescription: { en: "Open a treasure chest for 10k-20k$" },
    guide: { en: "{pn} [1|2|3]" }
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { senderID, threadID, messageID } = event;
    const pick = ["1", "2", "3"].includes(args[0]) ? args[0] : String(randInt(1, 3));
    const trapBox = String(randInt(1, 3));
    const won = pick !== trapBox;

    const userData = await usersData.get(senderID);
    const bal = getBalance(userData);
    const reward = won ? bigReward(10000, 20000) : 0;
    const loss = won ? 0 : Math.min(bal, randInt(1000, 3000));
    const newBal = await setBalance(usersData, senderID, bal + reward - loss, userData);

    const boxes = [1, 2, 3].map((n) => {
      if (String(n) === trapBox) return `📦#${n}: 💀`;
      if (String(n) === pick) return `📦#${n}: 💎`;
      return `📦#${n}: 💰`;
    }).join(" | ");

    return api.sendMessage(
      `${boxes}\n\n` +
      (won
        ? `🎉 Treasure found! +${reward.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`
        : `💀 Trap box! -${loss.toLocaleString()}$\n💰 Balance: ${newBal.toLocaleString()}$`),
      threadID,
      messageID
    );
  }
};
