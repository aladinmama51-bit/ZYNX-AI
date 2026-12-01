const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const yts = require("yt-search");
const ytdl = require("ytdl-core");
const { createCanvas, loadImage } = require("canvas");

function setReaction(api, emoji, messageID) {
	return new Promise(resolve => {
		try {
			api.setMessageReaction(emoji, messageID, () => resolve(), true);
		} catch {
			resolve();
		}
	});
}

function drawRoundedRect(ctx, x, y, w, h, r) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.lineTo(x + w - r, y);
	ctx.quadraticCurveTo(x + w, y, x + w, y + r);
	ctx.lineTo(x + w, y + h - r);
	ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	ctx.lineTo(x + r, y + h);
	ctx.quadraticCurveTo(x, y + h, x, y + h - r);
	ctx.lineTo(x, y + r);
	ctx.quadraticCurveTo(x, y, x + r, y);
	ctx.closePath();
}

function fitText(ctx, text, maxWidth) {
	const str = String(text || "");
	if (ctx.measureText(str).width <= maxWidth) return str;
	let out = str;
	while (out.length > 0 && ctx.measureText(`${out}…`).width > maxWidth) {
		out = out.slice(0, -1);
	}
	return `${out}…`;
}

async function fetchThumb(url) {
	if (!url) return null;
	try {
		const res = await axios.get(url, {
			responseType: "arraybuffer",
			timeout: 10000
		});
		return await loadImage(Buffer.from(res.data));
	} catch {
		return null;
	}
}

async function buildTrackListCard(query, results) {
	const width = 960;
	const height = 1140;
	const canvas = createCanvas(width, height);
	const ctx = canvas.getContext("2d");

	const topThumb = await fetchThumb(results[0]?.thumbnail);

	// ডার্ক গ্রেডিয়েন্ট ব্যাকগ্রাউন্ড
	const bg = ctx.createLinearGradient(0, 0, width, height);
	bg.addColorStop(0, "#090d1a");
	bg.addColorStop(0.55, "#15102b");
	bg.addColorStop(1, "#0b1122");
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, width, height);

	// নিয়ন গ্লো অর্বস
	const glow1 = ctx.createRadialGradient(170, 120, 10, 170, 120, 260);
	glow1.addColorStop(0, "rgba(168, 85, 247, 0.32)");
	glow1.addColorStop(1, "rgba(0,0,0,0)");
	ctx.fillStyle = glow1;
	ctx.fillRect(0, 0, width, height);

	const glow2 = ctx.createRadialGradient(810, 960, 10, 810, 960, 280);
	glow2.addColorStop(0, "rgba(56, 189, 248, 0.24)");
	glow2.addColorStop(1, "rgba(0,0,0,0)");
	ctx.fillStyle = glow2;
	ctx.fillRect(0, 0, width, height);

	// মেইন গ্লাস ফ্রেম
	ctx.save();
	drawRoundedRect(ctx, 28, 24, width - 56, height - 48, 28);
	ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
	ctx.fill();
	ctx.lineWidth = 2;
	ctx.strokeStyle = "rgba(255, 255, 255, 0.13)";
	ctx.stroke();
	ctx.restore();

	// হেডার বক্স
	ctx.save();
	drawRoundedRect(ctx, 52, 48, width - 104, 132, 20);
	ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
	ctx.fill();
	ctx.restore();

	if (topThumb) {
		ctx.save();
		drawRoundedRect(ctx, 70, 64, 152, 100, 14);
		ctx.clip();
		ctx.drawImage(topThumb, 70, 64, 152, 100);
		ctx.restore();
	}

	const textStartX = topThumb ? 242 : 74;
	ctx.textAlign = "left";
	ctx.textBaseline = "middle";
	ctx.font = "bold 30px Arial";
	ctx.fillStyle = "#f8fafc";
	ctx.fillText("SEARCH RESULTS", textStartX, 94);

	ctx.font = "21px Arial";
	ctx.fillStyle = "#c084fc";
	ctx.fillText(fitText(ctx, `Query: ${query}`, width - textStartX - 245), textStartX, 134);

	// ব্যাজ
	ctx.save();
	drawRoundedRect(ctx, width - 215, 92, 142, 44, 22);
	ctx.fillStyle = "rgba(168, 85, 247, 0.2)";
	ctx.fill();
	ctx.font = "bold 18px Arial";
	ctx.fillStyle = "#d8b4fe";
	ctx.textAlign = "center";
	ctx.fillText(`TOP ${results.length}`, width - 144, 114);
	ctx.restore();

	// ১০টি ট্র্যাক রো
	const rowH = 82;
	const rowGap = 10;
	let y = 200;

	results.forEach((v, idx) => {
		ctx.save();
		drawRoundedRect(ctx, 52, y, width - 104, rowH, 16);
		ctx.fillStyle = idx % 2 === 0 ? "rgba(255, 255, 255, 0.045)" : "rgba(255, 255, 255, 0.025)";
		ctx.fill();
		ctx.lineWidth = 1;
		ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
		ctx.stroke();

		// নম্বর ব্যাজ
		const badgeColor = idx === 0 ? "#a855f7" : idx < 3 ? "#38bdf8" : "#475569";
		ctx.fillStyle = badgeColor;
		ctx.beginPath();
		ctx.arc(94, y + rowH / 2, 23, 0, Math.PI * 2);
		ctx.fill();

		ctx.fillStyle = "#ffffff";
		ctx.font = "bold 22px Arial";
		ctx.textAlign = "center";
		ctx.fillText(String(idx + 1), 94, y + rowH / 2 + 1);

		// টাইটেল
		ctx.textAlign = "left";
		ctx.font = "bold 22px Arial";
		ctx.fillStyle = "#f1f5f9";
		ctx.fillText(fitText(ctx, v.title, 620), 134, y + 29);

		// চ্যানেল ও ডিউরেশন
		ctx.font = "17px Arial";
		ctx.fillStyle = "#94a3b8";
		const channel = v.author?.name || "Unknown";
		const dur = v.timestamp || "0:00";
		ctx.fillText(fitText(ctx, `${channel}  •  ${dur}`, 620), 134, y + 57);

		// ডান পাশে ডিউরেশন পিল
		drawRoundedRect(ctx, width - 172, y + 24, 98, 34, 12);
		ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
		ctx.fill();
		ctx.font = "bold 16px Arial";
		ctx.fillStyle = "#cbd5e1";
		ctx.textAlign = "center";
		ctx.fillText(fitText(ctx, dur, 86), width - 123, y + 41);

		ctx.restore();
		y += rowH + rowGap;
	});

	// ফুটার নির্দেশনা
	ctx.font = "bold 20px Arial";
	ctx.fillStyle = "#94a3b8";
	ctx.textAlign = "center";
	ctx.fillText(`Reply with a number (1-${results.length}) to download audio`, width / 2, height - 42);

	return canvas.toBuffer("image/png");
}

async function downloadAudioBuffer(videoUrl, outputPath) {
	// ১. ytdl-core দিয়ে চেষ্টা
	try {
		await new Promise((resolve, reject) => {
			const stream = ytdl(videoUrl, {
				filter: "audioonly",
				quality: "highestaudio",
				highWaterMark: 1 << 24
			});
			const writer = fs.createWriteStream(outputPath);
			stream.on("error", reject);
			writer.on("error", reject);
			writer.on("finish", resolve);
			stream.pipe(writer);
		});
		const stat = await fs.stat(outputPath);
		if (stat.size > 10000) return true;
	} catch {}

	// ২. ফলব্যাক অডিও API
	const apis = [
		async () => {
			const res = await axios.get(`https://api.ryzendesu.vip/api/downloader/ytmp3?url=${encodeURIComponent(videoUrl)}`, {
				timeout: 25000
			});
			return res.data?.url || res.data?.data?.url || null;
		},
		async () => {
			const res = await axios.get(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(videoUrl)}`, {
				timeout: 25000
			});
			return res.data?.result?.download?.url || res.data?.result?.url || null;
		}
	];

	for (const fn of apis) {
		try {
			const dlUrl = await fn();
			if (dlUrl && typeof dlUrl === "string" && dlUrl.startsWith("http")) {
				const audioRes = await axios.get(dlUrl, {
					responseType: "arraybuffer",
					timeout: 45000,
					maxContentLength: 26 * 1024 * 1024
				});
				const buf = Buffer.from(audioRes.data);
				if (buf.byteLength > 10000) {
					await fs.writeFile(outputPath, buf);
					return true;
				}
			}
		} catch {}
	}

	return false;
}

module.exports = {
	config: {
		name: "sing",
		aliases: ["song", "music", "play"],
		version: "3.0.0",
		author: "ZYNX",
		countDown: 8,
		role: 0,
		category: "music",
		shortDescription: {
			en: "Search songs with an advanced canvas card and play audio"
		},
		longDescription: {
			en: "Search YouTube tracks, display a 10-item canvas card, and send selected audio with reaction status."
		},
		guide: {
			en: "{pn} <song name>"
		}
	},

	onStart: async function ({ event, args, message, api }) {
		const query = args.join(" ").trim();
		if (!query) {
			return message.reply("❌ গানের নাম লিখুন।");
		}

		const cacheDir = path.join(__dirname, "cache");
		const imgPath = path.join(cacheDir, `sing_card_${event.senderID}_${Date.now()}.png`);

		try {
			await fs.ensureDir(cacheDir);
			await setReaction(api, "⏳", event.messageID);

			const search = await yts(query);
			const results = (search?.videos || []).slice(0, 10);
			if (!results.length) {
				await setReaction(api, "❌", event.messageID);
				return message.reply("❌ কোনো গান পাওয়া যায়নি।");
			}

			const buffer = await buildTrackListCard(query, results);
			await fs.writeFile(imgPath, buffer);

			await setReaction(api, "✅", event.messageID);

			return message.reply(
				{
					body: `1–${results.length} এর মধ্যে যেকোনো নম্বর রিপ্লাই করুন।`,
					attachment: fs.createReadStream(imgPath)
				},
				(err, info) => {
					if (!err && info?.messageID && global.GoatBot?.onReply) {
						global.GoatBot.onReply.set(info.messageID, {
							commandName: module.exports.config.name,
							messageID: info.messageID,
							author: event.senderID,
							results
						});
					}
					setTimeout(() => {
						fs.unlink(imgPath).catch(() => {});
					}, 6000);
				}
			);
		} catch (error) {
			console.error("[SING SEARCH]", error.message);
			await setReaction(api, "❌", event.messageID);
			try {
				if (await fs.pathExists(imgPath)) await fs.unlink(imgPath);
			} catch {}
			return message.reply("❌ সার্চ করতে সমস্যা হয়েছে।");
		}
	},

	onReply: async function ({ api, event, Reply, message }) {
		const { results, author } = Reply;
		if (String(event.senderID) !== String(author)) return;

		const num = parseInt(String(event.body || "").trim(), 10);
		if (isNaN(num) || num < 1 || num > results.length) {
			await setReaction(api, "❌", event.messageID);
			return message.reply(`❌ 1 থেকে ${results.length} এর মধ্যে নম্বর দিন।`);
		}

		const video = results[num - 1];
		const cacheDir = path.join(__dirname, "cache");
		const audioPath = path.join(cacheDir, `sing_audio_${event.senderID}_${Date.now()}.mp3`);

		try {
			await fs.ensureDir(cacheDir);
			await setReaction(api, "⏳", event.messageID);

			const ok = await downloadAudioBuffer(video.url, audioPath);
			if (!ok || !(await fs.pathExists(audioPath))) {
				await setReaction(api, "❌", event.messageID);
				return message.reply("❌ অডিও ডাউনলোড করা যায়নি।");
			}

			const stat = await fs.stat(audioPath);
			if (stat.size > 25 * 1024 * 1024) {
				await setReaction(api, "❌", event.messageID);
				return message.reply("⚠️ ফাইল সাইজ ২৫ MB-এর বেশি।");
			}

			await message.reply({
				body: `🎶 ${video.title}\n⏱️ ${video.timestamp || "N/A"}`,
				attachment: fs.createReadStream(audioPath)
			});

			await setReaction(api, "✅", event.messageID);
		} catch (error) {
			console.error("[SING DOWNLOAD]", error.message);
			await setReaction(api, "❌", event.messageID);
			return message.reply("❌ অডিও পাঠাতে সমস্যা হয়েছে।");
		} finally {
			setTimeout(() => {
				fs.unlink(audioPath).catch(() => {});
			}, 8000);
		}
	}
};
