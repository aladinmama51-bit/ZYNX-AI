function getBalance(userData) {
  if (typeof userData?.money === "number" && !Number.isNaN(userData.money)) {
    return Math.max(0, Math.floor(userData.money));
  }
  if (typeof userData?.data?.money === "number" && !Number.isNaN(userData.data.money)) {
    return Math.max(0, Math.floor(userData.data.money));
  }
  return 100;
}

async function saveBalance(usersData, uid, amount, existingData = null) {
  const clean = Math.max(0, Math.floor(amount));
  const current = existingData || (await usersData.get(uid)) || {};
  await usersData.set(uid, {
    money: clean,
    exp: current.exp || 0,
    data: {
      ...(current.data || {}),
      money: clean
    }
  });
  return clean;
}

module.exports.config = {
  name: "bet",
  aliases: ["b"],
  version: "3.2",
  author: "ZYNX",
  countDown: 4,
  role: 0,
  category: "economy",
  shortDescription: {
    en: "Casino betting game"
  },
  longDescription: {
    en: "Place a bet with multipliers up to 10x"
  },
  guide: {
    en: "{pn} <amount|half|all>"
  }
};

module.exports.onStart = async function ({ api, event, args, usersData, prefix }) {
  const { senderID, threadID, messageID } = event;
  const activePrefix = prefix || global.GoatBot?.config?.prefix || "/";

  if (!args[0]) {
    return api.sendMessage(
      `🎰 Usage: ${activePrefix}bet <amount|half|all>`,
      threadID,
      messageID
    );
  }

  const userData = await usersData.get(senderID);
  const currentBalance = getBalance(userData);

  let bet;
  const raw = args[0].toLowerCase();
  if (raw === "all") {
    bet = currentBalance;
  } else if (raw === "half") {
    bet = Math.floor(currentBalance / 2);
  } else {
    bet = parseInt(args[0], 10);
  }

  if (!bet || Number.isNaN(bet) || bet <= 0) {
    return api.sendMessage("❌ Invalid bet amount!", threadID, messageID);
  }

  if (currentBalance < bet) {
    return api.sendMessage(
      `❌ Not enough balance!\n🏦 Balance: ${currentBalance.toLocaleString()}$`,
      threadID,
      messageID
    );
  }

  const outcomes = [
    { text: "💥 You lost everything!", multiplier: 0 },
    { text: "😞 You got back half.", multiplier: 0.5 },
    { text: "🟡 You broke even.", multiplier: 1 },
    { text: "🟢 You doubled your money!", multiplier: 2 },
    { text: "🔥 You tripled your bet!", multiplier: 3 },
    { text: "🎉 JACKPOT! 10x reward!", multiplier: 10 }
  ];

  const win = Math.random() < 0.6;
  let selected;

  if (win) {
    const winOutcomes = outcomes.filter((o) => o.multiplier > 0);
    selected = winOutcomes[Math.floor(Math.random() * winOutcomes.length)];
  } else {
    const loseOutcomes = outcomes.filter((o) => o.multiplier === 0);
    selected = loseOutcomes[Math.floor(Math.random() * loseOutcomes.length)];
  }

  const reward = Math.floor(bet * selected.multiplier);
  const newBalance = await saveBalance(
    usersData,
    senderID,
    currentBalance - bet + reward,
    userData
  );

  const msg =
    `${selected.text}\n\n` +
    `🎰 You bet: ${bet.toLocaleString()}$\n` +
    `💸 You won: ${reward.toLocaleString()}$\n` +
    `💰 New balance: ${newBalance.toLocaleString()}$`;

  return api.sendMessage(msg, threadID, messageID);
};
