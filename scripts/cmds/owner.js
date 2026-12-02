const fs = require("fs-extra");
const request = require("request");
const path = require("path");

module.exports = {
  config: {
    name: "owner",
    version: "2.0.0",
    author: "Zynx",
    role: 0,
    shortDescription: "Stylish owner information",
    category: "Information",
    guide: {
      en: "owner"
    }
  },

  onStart: async function ({ api, event }) {
    const ownerText = `
╭━━━〔 👑 OWNER PROFILE 〕━━━╮
┃
┃  ✦ Name     : ARK(Daniel Park)
┃  ✦ Nickname : Shihab
┃  ✦ Age      : 80+
┃  ✦ Status   : Single ultra pro max
┃  ✦ Role     : koitam na 
┃  ✦ Study    : flirting 
┃  ✦ Location : Uganda 
┃
╰━━━━━━━━━━━━━━━━━━━━━━╯

╭━━━〔 ⚡ ABOUT OWNER 〕━━━╮
┃
┃  • Bot Developer
┃  • Messenger Bot Creator
┃  • Technology Enthusiast
┃
╰━━━━━━━━━━━━━━━━━━━━━━╯

     『  』
`;

    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, "owner.jpg");

    await fs.ensureDir(cacheDir);

    const imgLink = https://photos.app.goo.gl/eZXXqdKiJGuvsFKt9

    const send = () => {
      api.sendMessage(
        {
          body: ownerText,
          attachment: fs.createReadStream(imgPath)
        },
        event.threadID,
        () => {
          if (fs.existsSync(imgPath))
            fs.unlinkSync(imgPath);
        },
        event.messageID
      );
    };

    request(imgLink)
      .pipe(fs.createWriteStream(imgPath))
      .on("close", send);
  }
};
