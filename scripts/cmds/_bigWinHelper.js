function getBalance(userData) {
  if (typeof userData?.money === "number" && !Number.isNaN(userData.money)) {
    return Math.max(0, Math.floor(userData.money));
  }
  if (typeof userData?.data?.money === "number" && !Number.isNaN(userData.data.money)) {
    return Math.max(0, Math.floor(userData.data.money));
  }
  return 100;
}

async function setBalance(usersData, uid, amount, existingData = null) {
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

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function bigReward(min = 10000, max = 20000) {
  return randInt(min, max);
}

function parseOptionalBet(raw, balance, defaultBet = 500) {
  if (!raw) return { bet: Math.min(defaultBet, balance) };
  const lower = raw.toLowerCase();
  let bet;
  if (lower === "all") bet = balance;
  else if (lower === "half") bet = Math.floor(balance / 2);
  else bet = parseInt(raw, 10);

  if (Number.isNaN(bet) || bet < 0) {
    return { error: "❌ Invalid bet amount!" };
  }
  if (balance < bet) {
    return { error: `❌ Not enough balance!\n💰 Balance: ${balance.toLocaleString()}$` };
  }
  return { bet };
}

module.exports = {
  getBalance,
  setBalance,
  randInt,
  bigReward,
  parseOptionalBet
};
