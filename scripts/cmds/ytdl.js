const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");

module.exports.config = {
  name: "ytdl",
  aliases: ["yt", "video"],
  description: "YouTube এ সার্চ করে ভিডিও ডাউনলোড করে",
  usage: "ytdl <সার্চ কিওয়ার্ড বা লিংক>",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;
  const query = args.join(" ").trim();

  if (!query) {
    return api.sendMessage(
      "❌ দয়া করে কোনো ভিডিওর নাম বা YouTube লিংক দাও।\nউদাহরণ: `ytdl lofi song`",
      threadID,
      messageID
    );
  }

  api.sendMessage(`🔍 **"${query}"** খুঁজছি এবং ডাউনলোড করছি, একটু অপেক্ষা করো...`, threadID, messageID);

  const tempDir = path.join(__dirname, "cache");
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  const fileName = `yt_${Date.now()}.mp4`;
  const outputPath = path.join(tempDir, fileName);

  // লিংক না হলে ytsearch1: দিয়ে প্রথম ভিডিও নেয়
  const target = query.startsWith("http") ? query : `ytsearch1:${query}`;

  // সেরা MP4 ফরম্যাটে (720p বা তার নিচে যাতে সাইজ ঠিক থাকে) ডাউনলোড
  const command = `yt-dlp -f "bestvideo[ext=mp4][height<=720]+bestaudio[ext=m4a]/best[ext=mp4][height<=720]/best" --merge-output-format mp4 -o "${outputPath}" "${target}"`;

  exec(command, (error) => {
    if (error) {
      console.error("YTDL Error:", error);
      return api.sendMessage(
        "⚠️ ভিডিও ডাউনলোড করা যায়নি। সার্ভারে `yt-dlp` ইনস্টল আছে কি না এবং ভিডিওটি অ্যাভেইলেবল কি না চেক করো।",
        threadID,
        messageID
      );
    }

    if (!fs.existsSync(outputPath)) {
      return api.sendMessage("❌ ডাউনলোড ফাইল খুঁজে পাওয়া যায়নি।", threadID, messageID);
    }

    const stats = fs.statSync(outputPath);
    const fileSizeMB = stats.size / (1024 * 1024);

    // Messenger অ্যাটাচমেন্ট সাইজ লিমিট (~25MB) মাথায় রেখে চেক
    if (fileSizeMB > 25) {
      fs.unlinkSync(outputPath);
      return api.sendMessage(
        `📦 ভিডিওটির সাইজ **${fileSizeMB.toFixed(1)} MB**, যা সরাসরি পাঠানোর লিমিটের চেয়ে বড়। ছোট বা কম রেজোলিউশনের ভিডিও ট্রাই করো।`,
        threadID,
        messageID
      );
    }

    api.sendMessage(
      {
        body: `✅ ডাউনলোড সম্পন্ন: **${query}**`,
        attachment: fs.createReadStream(outputPath)
      },
      threadID,
      () => {
        // পাঠানোর পর সার্ভারের জায়গা বাঁচাতে ফাইল ডিলিট
        fs.unlink(outputPath, () => {});
      },
      messageID
    );
  });
};
    
