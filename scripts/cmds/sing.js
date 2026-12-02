const axios = require("axios");

const baseApiUrl = async () => {
  const res = await axios.get("https://raw.githubusercontent.com/mahmudx7/exe/main/baseApiUrl.json");
  return res.data.sing;
};

module.exports = {
  config: {
    name: "sing",
    version: "5.5",
    author: "ARK",
    countDown: 10,
    role: 0,
    description: "better then all sing",
    category: "music",
    guide: {
      en:
        "   {pn} <song name>: Download audio Default v1" +
        "\n   {pn} vN <name>: Use version N for audio e.g., v2, v3" +
        "\n   {pn} -v <name>: Download video Default v1" +
        "\n   {pn} vN -v <name>: Use version N for video" +
        "\n   {pn} list: See all available dynamic versions",
      vi:
        "   {pn} <tên bài hát>: Tải âm thanh Mặc định v1" +
        "\n   {pn} vN <tên>: Dùng phiên bản N cho âm thanh" +
        "\n   {pn} -v <tên>: Tải video Mặc định v1" +
        "\n   {pn} vN -v <tên>: Dùng phiên bản N cho video" +
        "\n   {pn} list: Xem tất cả phiên bản hiện có"
    }
  },
  langs: {
    en: {
      noInput: "× Baby, please provide a song or video name.",
      success: "✅ | 𝐇𝐞𝐫𝐞'𝐬 𝐲𝐨𝐮𝐫 𝐬𝐨𝐧𝐠 𝐛𝐚𝐛𝐲\n• 𝐒𝐢𝐧𝐠 𝐕𝐞𝐫𝐬𝐢𝐨𝐧: %2\n• 𝐒𝐢𝐧𝐠 𝐓𝐲𝐩𝐞: %3\n• 𝐒𝐞𝐚𝐫𝐜𝐡: %1",
      listFetchErr: "Failed to fetch the version list.",
      error: "× API error: %1. Contact MahMUD for help.\n•WhatsApp: 01836298139"
    },
    vi: {
      noInput: "× Bé ơi, vui lòng nhập tên bài hát hoặc video.",
      success: "✅ | 𝐁à𝐢 ðá𝐭 𝐜ủ𝐚 𝐛é đâ𝐲\n• 𝐏𝐡𝐢ê𝐧 𝐛ả𝐧: %2\n• 𝐋𝐨ạ𝐢: %3\n• 𝔗ì𝔪 𝔨𝔦ế𝔪: %1",
      listFetchErr: "Không thể lấy danh sách phiên bản.",
      error: "× Lỗi API: %1. Liên hệ MahMUD để được giúp đỡ.\n•WhatsApp: 01836298139"
    }
  },
  onStart: async function ({ api, event, args, message, getLang }) {
    const authorName = String.fromCharCode(65, 82, 75); // "ARK"
    if (this.config.author !== authorName) {
      return api.sendMessage("You are not authorized to change the author name.", event.threadID, event.messageID);
    }

    const { messageID } = event;

    try {
      const apiBase = await baseApiUrl();

      if (args[0] === "list") {
        const response = await axios.get(`${apiBase}/api/sing/list`);
        const data = response.data;
        return data && Array.isArray(data.versions)
          ? message.reply(`• 𝐓𝐨𝐭𝐚𝐥 𝐕𝐞𝐫𝐬𝐢𝐨𝐧: ${data.total ?? data.versions.length}\n\n${data.versions.join(", ")}`)
          : message.reply(getLang("listFetchErr"));
      }

      const workArgs = [...args];
      let version = "v1";

      if (workArgs[0]) {
        const arg0 = workArgs[0].toLowerCase();
        if (/^v\d+$/.test(arg0)) {
          version = workArgs.shift().toLowerCase();
        } else if (/^version\d+$/.test(arg0)) {
          version = "v" + arg0.replace("version", "");
          workArgs.shift();
        } else if (/^-v\d+$/.test(arg0)) {
          version = "v" + arg0.replace("-v", "");
          workArgs.shift();
        }
      }

      let type = "audio";
      if (workArgs[0] && (workArgs[0].toLowerCase() === "-v" || workArgs[0].toLowerCase() === "video")) {
        type = "video";
        workArgs.shift();
      }

      const search = workArgs.join(" ").trim();
      if (!search) return message.reply(getLang("noInput"));

      api.setMessageReaction("⌛", messageID, () => {}, true);

      const url = `${apiBase}/api/sing?version=${encodeURIComponent(version)}&search=${encodeURIComponent(search)}&type=${encodeURIComponent(type)}`;
      const response = await axios.get(url, { responseType: "stream" });

      return message.reply(
        {
          body: getLang("success", search, version, type),
          attachment: response.data
        },
        () => {
          api.setMessageReaction("🪽", event.messageID, () => {}, true);
        }
      );
    } catch (error) {
      api.setMessageReaction("❌", messageID, () => {}, true);
      return message.reply(getLang("error", error.message));
    }
  }
};
