const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

const API_ENDPOINTS = [
  (url) => `https://api.ryzendesu.vip/api/ai/remini?url=${encodeURIComponent(url)}`,
  (url) => `https://api.vreden.my.id/api/remini?url=${encodeURIComponent(url)}`,
  (url) => `https://bk9.fun/tools/enhance?url=${encodeURIComponent(url)}`
];

async function tryRemoteUpscale(imgUrl) {
  for (const buildUrl of API_ENDPOINTS) {
    try {
      const target = buildUrl(imgUrl);
      const res = await axios.get(target, {
        responseType: "arraybuffer",
        timeout: 45000,
        headers: {
          "User-Agent": "Mozilla/5.0",
          Accept: "image/*,application/json"
        }
      });

      const contentType = String(res.headers["content-type"] || "");

      if (contentType.startsWith("image/") && res.data?.byteLength > 2048) {
        return Buffer.from(res.data);
      }

      const jsonText = Buffer.from(res.data).toString("utf8");
      const parsed = JSON.parse(jsonText);
      const resultUrl =
        parsed?.url ||
        parsed?.result ||
        parsed?.data?.url ||
        parsed?.data?.result ||
        parsed?.BK9;

      if (typeof resultUrl === "string" && resultUrl.startsWith("http")) {
        const imgRes = await axios.get(resultUrl, {
          responseType: "arraybuffer",
          timeout: 45000
        });
        if (imgRes.data?.byteLength > 2048) {
          return Buffer.from(imgRes.data);
        }
      }
    } catch (_) {
      // Try next endpoint
    }
  }
  return null;
}

async function localHdUpscale(imgUrl) {
  const res = await axios.get(imgUrl, {
    responseType: "arraybuffer",
    timeout: 30000,
    headers: { "User-Agent": "Mozilla/5.0" }
  });

  const img = await loadImage(Buffer.from(res.data));
  const scale = img.width < 1200 ? 2 : 1.5;
  const width = Math.min(Math.round(img.width * scale), 3840);
  const height = Math.min(Math.round(img.height * scale), 3840);

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.filter = "contrast(1.06) saturate(1.08)";
  ctx.drawImage(img, 0, 0, width, height);

  return canvas.toBuffer("image/png");
}

module.exports = {
  config: {
    name: "4k",
    aliases: ["hd", "upscale", "remini"],
    version: "2.1",
    author: "ZYNX",
    countDown: 10,
    role: 0,
    category: "AI",
    shortDescription: {
      en: "Enhance or upscale image quality to HD/4K"
    },
    longDescription: {
      en: "Upscale and enhance image resolution using AI with automatic fallback."
    },
    guide: {
      en: "{pn} [image url] or reply to an image"
    }
  },

  onStart: async function ({ message, event, args, api }) {
    let imgUrl = null;

    if (event.messageReply?.attachments?.length > 0) {
      const photo = event.messageReply.attachments.find(
        (att) => att.type === "photo" || att.type === "animated_image"
      );
      if (photo?.url) imgUrl = photo.url;
    } else if (event.attachments?.length > 0) {
      const photo = event.attachments.find((att) => att.type === "photo");
      if (photo?.url) imgUrl = photo.url;
    } else if (args[0]) {
      imgUrl = args.join(" ").trim();
    }

    if (!imgUrl) {
      return message.reply("🖼️ Reply to an image or provide a valid image URL.");
    }

    if (!/^https?:\/\/\S+$/i.test(imgUrl)) {
      return message.reply("❌ Invalid image URL.");
    }

    const startTime = Date.now();
    const cacheDir = path.join(__dirname, "cache");
    const outputPath = path.join(cacheDir, `4k_${Date.now()}_${Math.floor(Math.random() * 1000)}.png`);
    let waitMsg = null;

    try {
      await fs.ensureDir(cacheDir);

      waitMsg = await message.reply(
        "⏳ | 𝐙𝐘𝐍𝐗 𝐈𝐌𝐀𝐆𝐄 𝐄𝐍𝐇𝐀𝐍𝐂𝐄𝐑\n\nEnhancing your image to HD/4K..."
      );

      if (event?.messageID) {
        api.setMessageReaction("⏳", event.messageID, () => {}, true);
      }

      let mode = "AI Ultra HD";
      let outputBuffer = await tryRemoteUpscale(imgUrl);

      if (!outputBuffer) {
        mode = "HD Smart Upscale";
        outputBuffer = await localHdUpscale(imgUrl);
      }

      await fs.writeFile(outputPath, outputBuffer);

      if (waitMsg?.messageID) {
        api.unsendMessage(waitMsg.messageID, () => {});
        waitMsg = null;
      }

      const processTime = ((Date.now() - startTime) / 1000).toFixed(2);

      if (event?.messageID) {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
      }

      await message.reply({
        body:
          `╭━━━━━━━━━━━━━━╮\n` +
          `   𝐙𝐘𝐍𝐗 𝐇𝐃 𝐄𝐍𝐇𝐀𝐍𝐂𝐄\n` +
          `╰━━━━━━━━━━━━━━╯\n\n` +
          `✅ Image enhanced successfully\n` +
          `⚡ Mode: ${mode}\n` +
          `⏱️ Time: ${processTime}s\n` +
          `✦ Author: ZYNX`,
        attachment: fs.createReadStream(outputPath)
      });
    } catch (error) {
      console.error("4k command error:", error.message || error);

      if (waitMsg?.messageID) {
        api.unsendMessage(waitMsg.messageID, () => {});
      }

      if (event?.messageID) {
        api.setMessageReaction("❌", event.messageID, () => {}, true);
      }

      await message.reply(
        "❌ | Image enhancement failed.\nPlease try again with a valid photo or direct image link."
      );
    } finally {
      try {
        if (await fs.pathExists(outputPath)) {
          await fs.unlink(outputPath);
        }
      } catch (_) {}
    }
  }
};
