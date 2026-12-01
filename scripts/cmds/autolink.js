const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

const processed = new Map();

function extractLinks(text) {
	const matches = String(text || "").match(/https?:\/\/[^\s<>()]+/gi) || [];
	return [...new Set(matches.map(url => url.replace(/[.,!?'"\]]+$/, "")))];
}

function cleanProcessed() {
	const now = Date.now();
	for (const [key, time] of processed) {
		if (now - time > 60000) processed.delete(key);
	}
}

function setReaction(api, emoji, messageID) {
	return new Promise(resolve => {
		try {
			api.setMessageReaction(emoji, messageID, () => resolve(), true);
		} catch {
			resolve();
		}
	});
}

async function getVideoUrl(url) {
	if (/tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com/i.test(url)) {
		try {
			const res = await axios.post(
				"https://www.tikwm.com/api/",
				new URLSearchParams({ url, hd: "1" }).toString(),
				{
					headers: { "Content-Type": "application/x-www-form-urlencoded" },
					timeout: 15000
				}
			);
			const videoUrl = res.data?.data?.play || res.data?.data?.wmplay;
			if (videoUrl) {
				return { videoUrl, title: res.data?.data?.title || "" };
			}
		} catch {}
	}

	const endpoints = [
		async () => {
			const res = await axios.get(`https://api.ryzendesu.vip/api/downloader/all?url=${encodeURIComponent(url)}`, {
				timeout: 20000
			});
			const data = res.data?.data || res.data;
			const link =
				data?.url ||
				data?.hd ||
				data?.sd ||
				data?.video?.[0]?.url ||
				(Array.isArray(data) ? data[0]?.url : null);
			return link ? { videoUrl: link, title: data?.title || "" } : null;
		},
		async () => {
			const res = await axios.get(`https://api.vreden.my.id/api/download?url=${encodeURIComponent(url)}`, {
				timeout: 20000
			});
			const result = res.data?.result;
			const link =
				result?.url ||
				result?.hd ||
				result?.sd ||
				result?.video ||
				(Array.isArray(result) ? result[0]?.url : null);
			return link ? { videoUrl: link, title: result?.title || "" } : null;
		},
		async () => {
			const res = await axios.get(`https://bk9.fun/download/alldownload?url=${encodeURIComponent(url)}`, {
				timeout: 20000
			});
			const bk = res.data?.BK9;
			const link = bk?.high || bk?.low || bk?.url || (Array.isArray(bk) ? bk[0]?.url : null);
			return link ? { videoUrl: link, title: bk?.title || "" } : null;
		}
	];

	for (const fn of endpoints) {
		try {
			const out = await fn();
			if (out && typeof out.videoUrl === "string" && out.videoUrl.startsWith("http")) {
				return out;
			}
		} catch {}
	}

	// ডিরেক্ট .mp4 / .webm / .mov ভিডিও লিংক হলে
	try {
		const head = await axios.head(url, { timeout: 10000, headers: { "User-Agent": "Mozilla/5.0" } });
		const ct = String(head.headers["content-type"] || "").toLowerCase();
		if (ct.includes("video/") || /\.(mp4|webm|mov|mkv)(\?|$)/i.test(url)) {
			return { videoUrl: url, title: "" };
		}
	} catch {
		if (/\.(mp4|webm|mov|mkv)(\?|$)/i.test(url)) {
			return { videoUrl: url, title: "" };
		}
	}

	return null;
}

module.exports = {
	config: {
		name: "autolink",
		aliases: ["autodl", "vid"],
		version: "7.0.0",
		author: "ZYNX",
		countDown: 1,
		role: 0,
		shortDescription: {
			en: "Auto download videos only with reaction"
		},
		category: "media",
		guide: {
			en: "Send a video link in chat."
		}
	},

	onStart: async function ({ api, event }) {
		return api.sendMessage("✅ Just Video Downloader রেডি আছে।", event.threadID, event.messageID);
	},

	onChat: async function ({ api, event }) {
		if (!event.body || !event.messageID) return;
		if (String(event.senderID) === String(api.getCurrentUserID())) return;

		const links = extractLinks(event.body);
		if (!links.length) return;

		cleanProcessed();

		const targetUrl = links.find(url => {
			const key = `${event.threadID}:${url}`;
			if (processed.has(key)) return false;
			processed.set(key, Date.now());
			return true;
		});

		if (!targetUrl) return;

		const cacheDir = path.join(__dirname, "cache");
		const filePath = path.join(cacheDir, `vid_${Date.now()}_${Math.floor(Math.random() * 1000)}.mp4`);

		try {
			await fs.ensureDir(cacheDir);
			await setReaction(api, "⏳", event.messageID);

			const found = await getVideoUrl(targetUrl);
			if (!found || !found.videoUrl) {
				await setReaction(api, "❌", event.messageID);
				return;
			}

			const res = await axios.get(found.videoUrl, {
				responseType: "arraybuffer",
				timeout: 45000,
				maxContentLength: 26 * 1024 * 1024,
				headers: { "User-Agent": "Mozilla/5.0" }
			});

			const contentType = String(res.headers["content-type"] || "").toLowerCase();
			if (contentType.includes("text/html") || contentType.startsWith("image/")) {
				await setReaction(api, "❌", event.messageID);
				return;
			}

			const buffer = Buffer.from(res.data);
			if (buffer.byteLength > 25 * 1024 * 1024) {
				await setReaction(api, "⚠️", event.messageID);
				return api.sendMessage(`⚠️ ভিডিও ২৫ MB-এর বেশি।\n🔗 ${found.videoUrl}`, event.threadID, event.messageID);
			}

			await fs.writeFile(filePath, buffer);

			await api.sendMessage(
				{
					body: found.title ? `🎬 ${found.title.replace(/\n+/g, " ").trim().slice(0, 90)}` : "🎬 Video",
					attachment: fs.createReadStream(filePath)
				},
				event.threadID,
				event.messageID
			);

			await setReaction(api, "✅", event.messageID);
		} catch (error) {
			console.error("[JUST VIDEO]", error.message);
			await setReaction(api, "❌", event.messageID);
		} finally {
			try {
				if (await fs.pathExists(filePath)) {
					await fs.unlink(filePath);
				}
			} catch {}
		}
	}
};
