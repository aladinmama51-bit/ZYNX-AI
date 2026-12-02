const axios = require("axios");

module.exports = {
  config: {
    name: "gan",
    version: "1.0.3",
    role: 0,
    author: "MOHAMMAD AKASH",
    shortDescription: "Play random song directly online 🎶",
    longDescription: "Searches and sends a random song directly from online without manual links",
    category: "media",
    guide: "{p}gan [optional keyword]"
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    // ⌛ React for loading
    api.setMessageReaction("🎶", messageID, () => {}, true);

    try {
      // User kichu likhle oita search korbe, na dile random word/letter diye khujbe
      const keywords = ["love", "chill", "night", "vibe", "sad", "beats", "acoustic", "pop", "lofi", "melody"];
      const query = args && args.length > 0
        ? args.join(" ")
        : keywords[Math.floor(Math.random() * keywords.length)];

      const res = await axios.get("https://itunes.apple.com/search", {
        params: {
          term: query,
          media: "music",
          entity: "song",
          limit: 25
        }
      });

      // Je song gulo te direct audio preview URL ache ogulo filter kora
      const tracks = (res.data.results || []).filter(item => item.previewUrl);

      if (tracks.length === 0) {
        api.setMessageReaction("❌", messageID, () => {}, true);
        return api.sendMessage("❌ Online-e kono gan pawa jayni! Abar try koro.", threadID, messageID);
      }

      const picked = tracks[Math.floor(Math.random() * tracks.length)];

      // Audio file-ta stream hisebe download kore pathano
      const audioStream = await axios({
        method: "GET",
        url: picked.previewUrl,
        responseType: "stream"
      });

      api.setMessageReaction("✅", messageID, () => {}, true);

      return api.sendMessage(
        {
          body: `🎵 ${picked.trackName}\n👤 ${picked.artistName}`,
          attachment: audioStream.data
        },
        threadID,
        messageID
      );
    } catch (err) {
      console.error("GAN CMD ERROR:", err);
      api.setMessageReaction("❌", messageID, () => {}, true);
      return api.sendMessage("⚠️ Online theke gan ante somossa hocche.", threadID, messageID);
    }
  }
};
                            
