function getBalance(userData) {
  if (typeof userData?.money === "number" && !Number.isNaN(userData.money)) {
    return Math.max(0, Math.floor(userData.money));
  }
  if (typeof userData?.data?.money === "number" && !Number.isNaN(userData.data.money)) {
    return Math.max(0, Math.floor(userData.data.money));
  }
  return 0;
}

module.exports.config = {
  name: "daily",
  aliases: ["claim"],
  version: "1.1",
  author: "ZYNX",
  countDown: 5,
  role: 0,
  shortDescription: {
    en: "Claim daily reward"
  },
  category: "economy",
  guide: {
    en: "{pn}"
  }
};

module.exports.onStart = async function ({ api, event, usersData }) {
  const { senderID, threadID, messageID } = event;

  const cooldown = 24 * 60 * 60 * 1000; // 24h
  const reward = 34000;

  const userData = (await usersData.get(senderID)) || {};
  const dataObj = userData.data || {};

  const lastClaim = dataObj.lastDaily || 0;
  const now = Date.now();

  if (now - lastClaim < cooldown) {
    const remaining = cooldown - (now - lastClaim);

    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

    return api.sendMessage(
      `⏳ You already claimed your daily reward!\n🕒 Come back after ${hours}h ${minutes}m`,
      threadID,
      messageID
    );
  }

  const currentMoney = getBalance(userData);
  const newBalance = currentMoney + reward;

  await usersData.set(senderID, {
    money: newBalance,
    exp: userData.exp || 0,
    data: {
      ...dataObj,
      money: newBalance,
      lastDaily: now
    }
  });

  return api.sendMessage(
    `🎁 Daily Reward Claimed!\n\n` +
    `💵 Reward: ${reward.toLocaleString()}$\n` +
    `🏦 New Balance: ${newBalance.toLocaleString()}$`,
    threadID,
    messageID
  );
};
