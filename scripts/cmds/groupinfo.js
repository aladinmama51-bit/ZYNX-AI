const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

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
	let trimmed = str;
	while (trimmed.length > 0 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
		trimmed = trimmed.slice(0, -1);
	}
	return `${trimmed}…`;
}

async function fetchGroupImage(imageSrc, groupName) {
	if (imageSrc) {
		try {
			const res = await axios.get(imageSrc, {
				responseType: "arraybuffer",
				timeout: 12000
			});
			return await loadImage(Buffer.from(res.data));
		} catch {}
	}

	const fallback = createCanvas(256, 256);
	const fctx = fallback.getContext("2d");
	const grad = fctx.createLinearGradient(0, 0, 256, 256);
	grad.addColorStop(0, "#3b82f6");
	grad.addColorStop(1, "#8b5cf6");
	fctx.fillStyle = grad;
	fctx.fillRect(0, 0, 256, 256);

	const initial = String(groupName || "G").trim().charAt(0).toUpperCase() || "G";
	fctx.fillStyle = "#ffffff";
	fctx.font = "bold 116px Arial";
	fctx.textAlign = "center";
	fctx.textBaseline = "middle";
	fctx.fillText(initial, 128, 136);
	return fallback;
}

async function buildGroupCard(data) {
	const width = 1080;
	const height = 680;
	const canvas = createCanvas(width, height);
	const ctx = canvas.getContext("2d");

	const groupImg = await fetchGroupImage(data.imageSrc, data.groupName);

	// ব্যাকগ্রাউন্ড গ্রেডিয়েন্ট
	const bg = ctx.createLinearGradient(0, 0, width, height);
	bg.addColorStop(0, "#090d1a");
	bg.addColorStop(0.5, "#111936");
	bg.addColorStop(1, "#0b1121");
	ctx.fillStyle = bg;
	ctx.fillRect(0, 0, width, height);

	// নিয়ন গ্লো অর্বস
	const glow1 = ctx.createRadialGradient(180, 140, 10, 180, 140, 280);
	glow1.addColorStop(0, "rgba(56, 189, 248, 0.28)");
	glow1.addColorStop(1, "rgba(0, 0, 0, 0)");
	ctx.fillStyle = glow1;
	ctx.fillRect(0, 0, width, height);

	const glow2 = ctx.createRadialGradient(900, 540, 10, 900, 540, 300);
	glow2.addColorStop(0, "rgba(168, 85, 247, 0.25)");
	glow2.addColorStop(1, "rgba(0, 0, 0, 0)");
	ctx.fillStyle = glow2;
	ctx.fillRect(0, 0, width, height);

	// মেইন গ্লাস কার্ড ফ্রেম
	ctx.save();
	drawRoundedRect(ctx, 32, 28, width - 64, height - 56, 28);
	ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
	ctx.fill();
	ctx.lineWidth = 2;
	ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
	ctx.stroke();
	ctx.restore();

	// টপ হেডার ব্যানার
	ctx.save();
	drawRoundedRect(ctx, 60, 54, width - 120, 146, 22);
	ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
	ctx.fill();
	ctx.restore();

	// গ্রুপ অ্যাভাটার (বাম পাশে)
	const avatarX = 138;
	const avatarY = 127;
	const avatarR = 54;

	ctx.save();
	ctx.shadowColor = "rgba(56, 189, 248, 0.65)";
	ctx.shadowBlur = 20;
	ctx.beginPath();
	ctx.arc(avatarX, avatarY, avatarR + 5, 0, Math.PI * 2);
	ctx.fillStyle = "#38bdf8";
	ctx.fill();
	ctx.restore();

	ctx.save();
	ctx.beginPath();
	ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
	ctx.closePath();
	ctx.clip();
	ctx.drawImage(groupImg, avatarX - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2);
	ctx.restore();

	// গ্রুপ নাম ও Thread ID
	ctx.textAlign = "left";
	ctx.textBaseline = "middle";
	ctx.font = "bold 34px Arial";
	ctx.fillStyle = "#f8fafc";
	ctx.fillText(fitText(ctx, data.groupName, 620), 218, 106);

	ctx.font = "20px Arial";
	ctx.fillStyle = "#94a3b8";
	ctx.fillText(`THREAD ID: ${data.threadID}`, 218, 148);

	// ডান পাশে স্ট্যাটাস ব্যাজ
	ctx.save();
	drawRoundedRect(ctx, width - 250, 96, 165, 42, 21);
	ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
	ctx.fill();
	ctx.font = "bold 18px Arial";
	ctx.fillStyle = "#38bdf8";
	ctx.textAlign = "center";
	ctx.fillText("GROUP INFO", width - 167, 117);
	ctx.restore();

	// ৪টি স্ট্যাট বক্স (Members, Admins, Messages, Approval)
	const stats = [
		{ label: "TOTAL MEMBERS", value: String(data.totalMembers), sub: data.genderSub, color: "#38bdf8" },
		{ label: "TOTAL ADMINS", value: String(data.adminCount), sub: "Group Moderators", color: "#a855f7" },
		{ label: "MESSAGES", value: String(data.messageCount), sub: "Total Activity", color: "#34d399" },
		{ label: "APPROVAL MODE", value: data.approvalText, sub: `Emoji: ${data.emoji}`, color: data.approvalColor }
	];

	const boxW = 224;
	const boxH = 122;
	const gap = 21;
	const startX = 60;
	const boxY = 224;

	stats.forEach((item, idx) => {
		const bx = startX + idx * (boxW + gap);
		ctx.save();
		drawRoundedRect(ctx, bx, boxY, boxW, boxH, 18);
		ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
		ctx.fill();
		ctx.lineWidth = 1.5;
		ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
		ctx.stroke();

		ctx.textAlign = "left";
		ctx.font = "bold 15px Arial";
		ctx.fillStyle = "#94a3b8";
		ctx.fillText(item.label, bx + 18, boxY + 28);

		ctx.font = "bold 30px Arial";
		ctx.fillStyle = item.color;
		ctx.fillText(fitText(ctx, item.value, boxW - 36), bx + 18, boxY + 66);

		ctx.font = "15px Arial";
		ctx.fillStyle = "#cbd5e1";
		ctx.fillText(fitText(ctx, item.sub, boxW - 36), bx + 18, boxY + 98);
		ctx.restore();
	});

	// নিচের বাম বক্স: অ্যাডমিন লিস্ট
	ctx.save();
	drawRoundedRect(ctx, 60, 370, 565, 250, 20);
	ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
	ctx.fill();
	ctx.lineWidth = 1.5;
	ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
	ctx.stroke();

	ctx.textAlign = "left";
	ctx.font = "bold 20px Arial";
	ctx.fillStyle = "#f8fafc";
	ctx.fillText(`ADMIN LIST (${data.adminCount})`, 84, 404);

	const adminsToShow = data.adminNames.slice(0, 6);
	if (!adminsToShow.length) {
		ctx.font = "18px Arial";
		ctx.fillStyle = "#94a3b8";
		ctx.fillText("No admin details found", 84, 448);
	} else {
		adminsToShow.forEach((name, i) => {
			const rowY = 444 + i * 28;
			ctx.font = "bold 17px Arial";
			ctx.fillStyle = "#38bdf8";
			ctx.fillText(`${i + 1}.`, 84, rowY);

			ctx.font = "18px Arial";
			ctx.fillStyle = "#e2e8f0";
			ctx.fillText(fitText(ctx, name, 490), 114, rowY);
		});
		if (data.adminNames.length > 6) {
			ctx.font = "italic 16px Arial";
			ctx.fillStyle = "#94a3b8";
			ctx.fillText(`+ ${data.adminNames.length - 6} more admins...`, 84, 604);
		}
	}
	ctx.restore();

	// নিচের ডান বক্স: ইনভাইট লিংক ও সিকিউরিটি ইনফো
	ctx.save();
	drawRoundedRect(ctx, 646, 370, 374, 250, 20);
	ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
	ctx.fill();
	ctx.lineWidth = 1.5;
	ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
	ctx.stroke();

	ctx.textAlign = "left";
	ctx.font = "bold 20px Arial";
	ctx.fillStyle = "#f8fafc";
	ctx.fillText("SETTINGS & ACCESS", 670, 404);

	const rows = [
		{ k: "Invite Link", v: data.inviteStatus },
		{ k: "Approval", v: data.approvalText },
		{ k: "Chat Emoji", v: data.emoji },
		{ k: "Male / Female", v: data.genderRatio }
	];

	rows.forEach((r, idx) => {
		const ry = 448 + idx * 42;
		ctx.font = "17px Arial";
		ctx.fillStyle = "#94a3b8";
		ctx.fillText(r.k, 670, ry);

		ctx.textAlign = "right";
		ctx.font = "bold 17px Arial";
		ctx.fillStyle = "#f8fafc";
		ctx.fillText(fitText(ctx, r.v, 195), 996, ry);
		ctx.textAlign = "left";
	});
	ctx.restore();

	return canvas.toBuffer("image/png");
}

module.exports = {
	config: {
		name: "groupinfo",
		aliases: ["ginfo", "gcinfo", "boxinfo"],
		version: "2.0.0",
		author: "ZYNX",
		countDown: 5,
		role: 0,
		category: "utility",
		shortDescription: {
			en: "Generate a visual canvas card with group information"
		},
		longDescription: {
			en: "Display group name, thread ID, member count, admin list, message count, and settings as a canvas card."
		},
		guide: {
			en: "{pn}"
		}
	},

	onStart: async function ({ api, event, usersData }) {
		const { threadID, messageID, isGroup } = event;

		if (isGroup === false) {
			return api.sendMessage(
				"❌ এই কমান্ডটি শুধুমাত্র গ্রুপ চ্যাটে ব্যবহার করা যাবে।",
				threadID,
				messageID
			);
		}

		const cacheDir = path.join(__dirname, "cache");
		const imgPath = path.join(cacheDir, `groupinfo_${Date.now()}_${Math.floor(Math.random() * 1000)}.png`);

		try {
			await fs.ensureDir(cacheDir);

			const threadInfo = await api.getThreadInfo(threadID);
			if (!threadInfo) {
				return api.sendMessage("❌ গ্রুপের তথ্য পাওয়া যায়নি।", threadID, messageID);
			}

			const groupName = threadInfo.threadName || threadInfo.name || "Unnamed Group";
			const participantIDs = Array.isArray(threadInfo.participantIDs) ? threadInfo.participantIDs : [];
			const totalMembers = participantIDs.length;

			const adminIDs = Array.isArray(threadInfo.adminIDs)
				? threadInfo.adminIDs.map(item => (typeof item === "object" ? String(item.id) : String(item)))
				: [];

			let maleCount = 0;
			let femaleCount = 0;
			if (Array.isArray(threadInfo.userInfo)) {
				for (const u of threadInfo.userInfo) {
					const gender = String(u?.gender || "").toUpperCase();
					if (gender === "MALE" || gender === "2") maleCount++;
					else if (gender === "FEMALE" || gender === "1") femaleCount++;
				}
			}

			const adminNames = await Promise.all(
				adminIDs.slice(0, 12).map(async uid => {
					return await usersData.getName(uid).catch(() => uid);
				})
			);

			const approvalEnabled = Boolean(threadInfo.approvalMode);
			const messageCount = typeof threadInfo.messageCount === "number"
				? threadInfo.messageCount.toLocaleString()
				: "N/A";
			const emoji = threadInfo.emoji || "👍";
			const inviteStatus = threadInfo.inviteLink?.enable ? "Enabled" : "Disabled";

			const buffer = await buildGroupCard({
				imageSrc: threadInfo.imageSrc || null,
				groupName,
				threadID,
				totalMembers,
				genderSub: maleCount || femaleCount ? `M: ${maleCount} | F: ${femaleCount}` : "Active Members",
				genderRatio: maleCount || femaleCount ? `${maleCount} / ${femaleCount}` : "N/A",
				adminCount: adminIDs.length,
				adminNames,
				messageCount,
				approvalText: approvalEnabled ? "ON" : "OFF",
				approvalColor: approvalEnabled ? "#34d399" : "#f87171",
				emoji,
				inviteStatus
			});

			await fs.writeFile(imgPath, buffer);

			return api.sendMessage(
				{
					body: `📌 ${groupName} (${totalMembers} Members)`,
					attachment: fs.createReadStream(imgPath)
				},
				threadID,
				messageID
			);
		} catch (error) {
			console.error("[GROUPINFO CANVAS]", error.message);
			return api.sendMessage("❌ গ্রুপ ইনফো কার্ড তৈরি করতে সমস্যা হয়েছে।", threadID, messageID);
		} finally {
			try {
				if (await fs.pathExists(imgPath)) {
					await fs.unlink(imgPath);
				}
			} catch {}
		}
	}
};
