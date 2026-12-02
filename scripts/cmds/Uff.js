const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

const API_URL = "https://only-tik.vercel.app/kshitiz";

module.exports = {
  config: {
    name: "uff",
    aliases: [],
    author: "ZYNX",
    version: "1.2",
    countDown: 5,
    role: 2,
    shortDescription: {
      en: "18+ tiktok video"
    },
    longDescription: {
      en: "Fetch and send a TikTok short video."
    },
    category: "18+",
    guide: {
      en: "{pn}"
    }
  },

  onStart: async function ({ api, event, message }) {
    const cacheDir = path.join(__dirname, "cache");
    const tempVideoPath = path.join(cacheDir, `uff_${Date.now()}.mp4`);

    const sendText = async (text) => {
      if (message && typeof message.reply === "function") {
        return message.reply(text);
      }
      return api.sendMessage(text, event.threadID, event.messageID);
    };

    try {
      await fs.ensureDir(cacheDir);

      const res = await axios.get(API_URL, { timeout: 15000 });
      const data = res.data || {};

      // API response-er possible video URL fields check kora
      const videoUrl =
        data.url ||
        data.video ||
        data.play ||
        (data.data && (data.data.url || data.data.video || data.data.play));

      if (!videoUrl) {
        return await sendText("❌ API theke kono valid video link pawa jayni.");
      }

      const videoRes = await axios({
        method: "GET",
        url: videoUrl,
        responseType: "arraybuffer",
        timeout: 20000
      });

      await fs.writeFile(tempVideoPath, Buffer.from(videoRes.data));

      if (message && typeof message.reply === "function") {
        await message.reply({
          body: data.title || "🎬 Video",
          attachment: fs.createReadStream(tempVideoPath)
        });
      } else {
        await api.sendMessage(
          {
            body: data.title || "🎬 Video",
            attachment: fs.createReadStream(tempVideoPath)
          },
          event.threadID,
          event.messageID
        );
      }
    } catch (err) {
      console.error("UFF CMD ERROR:", err.message || err);
      await sendText("⚠️ Video anar somoy error hoyeche (API down ba network issue hote pare).");
    } finally {
      // Temp file clean up
      await fs.remove(tempVideoPath).catch(() => {});
    }
  }
};
        
