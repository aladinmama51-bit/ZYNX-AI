const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

const FB_TOKEN = "6628568379|c1e620fa708a1d5696fb991c1bde5662";

function getAvatarUrl(uid) {
	return `https://graph.facebook.com/${uid}/picture?width=512&height=512&access_token=${FB_TOKEN}`;
}

async function fetchAvatar(uid) {
	try {
		const res = await axios.get(getAvatarUrl(uid), {
			responseType: "arraybuffer",
			timeout: 12000
		});
		return await loadImage(Buffer.from(res.data));
	} catch {
		const fallback = createCanvas(256, 256);
		const fctx = fallback.getContext("2d");
		fctx.fillStyle = "#1f2436";
		fctx.fillRect(0, 0, 256, 256);
		fctx.fillStyle = "#ffffff";
		fctx.font = "bold 96px Arial";
		fctx.textAlign = "center";
		fctx.textBaseline = "middle";
		fctx.fillText("?", 128, 134);
		return fallback;
	}
}

function getLoveTier(percent) {
	if (percent >= 90) {
		return {
			title: "SOULMATES FOREVER",
			note: "একদম পারফেক্ট জুটি! দুজনের কেমিস্ট্রি ১০/১০।",
			accent: "#ff2e7e",
			glow: "rgba(255, 46, 126, 0.65)"
		};
	}
	if (percent >= 75) {
		return {
			title: "TRUE ROMANCE",
			note: "দারুণ ম্যাচ! বোঝাপড়া আর ভালোবাসা দুটোই স্ট্রং।",
			accent: "#ff5ca8",
			glow: "rgba(255, 92, 168, 0.55)"
		};
	}
	if (percent >= 55) {
		return {
			title: "SWEET CHEMISTRY",
			note: "ভালো সম্ভাবনা আছে—একটু সময় দিলেই জমজমাট জুটি!",
			accent: "#a855f7",
			glow: "rgba(168, 85, 247, 0.55)"
		};
	}
	if (percent >= 35) {
		return {
			title: "CUTE FRIENDSHIP",
			note: "বন্ধুত্বটা দারুণ, তবে প্রেমের গাড়ি এখনো স্টার্ট নেয়নি।",
			accent: "#38bdf8",
			glow: "rgba(56, 189, 248, 0.55)"
		};
	}
	return {
		title: "JUST STRANGERS",
		note: "এই জুটি এখনো লোডিং হচ্ছে—আবার চেষ্টা করুন!",
		accent: "#f59e0b",
		glow: "rgba(245, 158, 11, 0.5)"
	};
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

function drawCircularAvatar(ctx, img, cx, cy, radius, borderColor, glowColor) {
	ctx.save();
	ctx.shadowColor = glowColor;
	ctx.shadowBlur = 28;
	ctx.beginPath();
	ctx.arc(cx, cy, radius + 7, 0, Math.PI * 2);
	ctx.fillStyle = borderColor;
	ctx.fill();
	ctx.restore();

	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, cy, radius, 0, Math.PI * 2);
	ctx.closePath();
	ctx.clip();
	ctx.drawImage(img, cx - radius, cy - radius, radius * 2, radius * 2);
	ctx.restore();
}

function drawHeart(ctx, cx, cy, size, fillStyle, glowColor) {
	ctx.save();
	ctx.translate(cx, cy);
	ctx.shadowColor = glowColor;
	ctx.shadowBlur = 24;
	ctx.beginPath();
	const topCurveHeight = size * 0.3;
	ctx.moveTo(0, topCurveHeight);
	ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
	ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.35, 0, size);
	ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.35, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
	ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
	ctx.closePath();
	ctx.fillStyle = fillStyle;
	ctx.fill();
	ctx.restore();
}

function trimName(name, maxLen = 16) {
	const clean = String(name || "User").replace(/\s+/g, " ").trim();
	return clean.length > maxLen ? `${clean.slice(0, maxLen - 1)}…` : clean;
}

async function buildCoupleCard({ uid1, uid2, name1, name2, percent }) {
	const width = 1000;
	const height = 560;
	const canvas = createCanvas(width, height);
	const ctx = canvas.getContext("2d");

	const tier = getLoveTier(percent);
	const [avatar1, avatar2] = await Promise.all([fetchAvatar(uid1), fetchAvatar(uid2)]);

	// ডার্ক গ্রেডিয়েন্ট ব্যাকগ্রাউন্ড
	const bg = ctx.createLinearGradient(0, 0, width, height);
	bg.addColorStop(0, "#0b0f1e");
	bg.addColorStop(0.5, "#16132b");
	bg.addColorStop(1, "#0d1324");
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, width, height);

	// ব্যাকগ্রাউন্ড গ্লো অর্বস
	const orb1 = ctx.createRadialGradient(230, 260, 10, 230, 260, 250);
	orb1.addColorStop(0, tier.glow);
	orb1.addColorStop(1, "rgba(0,0,0,0)");
	ctx.fillStyle = orb1;
	ctx.fillRect(0, 0, width, height);

	const orb2 = ctx.createRadialGradient(770, 260, 10, 770, 260, 250);
	orb2.addColorStop(0, "rgba(99, 102, 241, 0.35)");
	orb2.addColorStop(1, "rgba(0,0,0,0)");
	ctx.fillStyle = orb2;
	ctx.fillRect(0, 0, width, height);

	// গ্লাস কার্ড ফ্রেম
	ctx.save();
	drawRoundedRect(ctx, 36, 32, width - 72, height - 64, 30);
	ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
	ctx.fill();
	ctx.lineWidth = 2;
	ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
	ctx.stroke();
	ctx.restore();

	// টপ টাইটেল ব্যাজ
	ctx.save();
	drawRoundedRect(ctx, width / 2 - 175, 58, 350, 44, 22);
	ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
	ctx.fill();
	ctx.font = "bold 20px Arial";
	ctx.fillStyle = tier.accent;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText(`♥ ${tier.title} ♥`, width / 2, 80);
	ctx.restore();

	// দুই পাশে অ্যাভাটার
	const avatarY = 250;
	const leftX = 225;
	const rightX = 775;
	const avatarRadius = 102;

	drawCircularAvatar(ctx, avatar1, leftX, avatarY, avatarRadius, tier.accent, tier.glow);
	drawCircularAvatar(ctx, avatar2, rightX, avatarY, avatarRadius, "#818cf8", "rgba(129, 140, 248, 0.6)");

	// মাঝখানে প্রগ্রেস রিং + হার্ট + পার্সেন্টেজ
	const centerX = width / 2;
	const centerY = 245;
	const ringRadius = 92;

	ctx.save();
	ctx.beginPath();
	ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
	ctx.lineWidth = 14;
	ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
	ctx.stroke();

	const startAngle = -Math.PI / 2;
	const endAngle = startAngle + (Math.PI * 2 * percent) / 100;
	ctx.beginPath();
	ctx.arc(centerX, centerY, ringRadius, startAngle, endAngle);
	ctx.lineWidth = 14;
	ctx.lineCap = "round";
	ctx.strokeStyle = tier.accent;
	ctx.shadowColor = tier.glow;
	ctx.shadowBlur = 20;
	ctx.stroke();
	ctx.restore();

	drawHeart(ctx, centerX, centerY - 56, 38, tier.accent, tier.glow);

	ctx.font = "bold 46px Arial";
	ctx.fillStyle = "#ffffff";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillText(`${percent}%`, centerX, centerY + 18);

	// দুই ইউজারের নাম পিল
	ctx.save();
	drawRoundedRect(ctx, leftX - 135, 378, 270, 44, 14);
	ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
	ctx.fill();
	ctx.font = "bold 22px Arial";
	ctx.fillStyle = "#f8fafc";
	ctx.fillText(trimName(name1), leftX, 400);
	ctx.restore();

	ctx.save();
	drawRoundedRect(ctx, rightX - 135, 378, 270, 44, 14);
	ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
	ctx.fill();
	ctx.font = "bold 22px Arial";
	ctx.fillStyle = "#f8fafc";
	ctx.fillText(trimName(name2), rightX, 400);
	ctx.restore();

	// নিচে ক্যাপশন / প্রগ্রেস বার
	const barWidth = 540;
	const barX = width / 2 - barWidth / 2;
	const barY = 452;
	ctx.save();
	drawRoundedRect(ctx, barX, barY, barWidth, 14, 7);
	ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
	ctx.fill();

	const fillW = Math.max(18, Math.round((barWidth * percent) / 100));
	drawRoundedRect(ctx, barX, barY, fillW, 14, 7);
	ctx.fillStyle = tier.accent;
	ctx.fill();
	ctx.restore();

	ctx.font = "20px Arial";
	ctx.fillStyle = "#cbd5e1";
	ctx.fillText(tier.note, width / 2, 495);

	return {
		buffer: canvas.toBuffer("image/png"),
		tier
	};
}

module.exports = {
	config: {
		name: "couple",
		aliases: ["love", "ship", "match"],
		version: "2.0.0",
		author: "ZYNX",
		countDown: 5,
		role: 0,
		category: "fun",
		shortDescription: {
			en: "Generate an advanced couple match card"
		},
		longDescription: {
			en: "Match two random members or mentioned users with a custom love percentage card."
		},
		guide: {
			en: "{pn} — random match in group\n{pn} @tag — match yourself with tagged user\n{pn} @user1 @user2 — match two tagged users"
		}
	},

	onStart: async function ({ api, event, usersData }) {
		const { threadID, messageID, senderID, mentions, messageReply } = event;
		const botID = String(api.getCurrentUserID());
		const mentionIDs = mentions ? Object.keys(mentions).map(String) : [];

		let uid1 = String(senderID);
		let uid2 = null;

		if (mentionIDs.length >= 2) {
			[uid1, uid2] = mentionIDs;
		} else if (mentionIDs.length === 1) {
			uid2 = mentionIDs[0];
		} else if (messageReply?.senderID && String(messageReply.senderID) !== uid1) {
			uid2 = String(messageReply.senderID);
		} else {
			try {
				const threadInfo = await api.getThreadInfo(threadID);
				const participants = (threadInfo?.participantIDs || [])
					.map(String)
					.filter(id => id !== uid1 && id !== botID);

				if (!participants.length) {
					return api.sendMessage("❌ ম্যাচ করার জন্য গ্রুপে পর্যাপ্ত মেম্বার নেই।", threadID, messageID);
				}
				uid2 = participants[Math.floor(Math.random() * participants.length)];
			} catch {
				return api.sendMessage("❌ গ্রুপ মেম্বারদের তথ্য আনা সম্ভব হয়নি।", threadID, messageID);
			}
		}

		const cacheDir = path.join(__dirname, "cache");
		const imgPath = path.join(cacheDir, `couple_${Date.now()}_${Math.floor(Math.random() * 1000)}.png`);

		try {
			await fs.ensureDir(cacheDir);

			const [name1, name2] = await Promise.all([
				usersData.getName(uid1).catch(() => "User 1"),
				usersData.getName(uid2).catch(() => "User 2")
			]);

			const percent = Math.floor(Math.random() * 100) + 1;
			const { buffer, tier } = await buildCoupleCard({
				uid1,
				uid2,
				name1,
				name2,
				percent
			});

			await fs.writeFile(imgPath, buffer);

			await api.sendMessage(
				{
					body:
						`💞 ${name1} ❤️ ${name2}\n` +
						`📊 Love Match: ${percent}% (${tier.title})\n` +
						`💬 ${tier.note}`,
					mentions: [
						{ tag: name1, id: uid1 },
						{ tag: name2, id: uid2 }
					],
					attachment: fs.createReadStream(imgPath)
				},
				threadID,
				messageID
			);
		} catch (error) {
			console.error("[COUPLE]", error.message);
			return api.sendMessage("❌ কার্ড তৈরি করতে সমস্যা হয়েছে।", threadID, messageID);
		} finally {
			try {
				if (await fs.pathExists(imgPath)) {
					await fs.unlink(imgPath);
				}
			} catch {}
		}
	}
};
