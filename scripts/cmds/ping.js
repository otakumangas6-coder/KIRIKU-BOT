function formatUptime(seconds) {
	const d = Math.floor(seconds / 86400);
	const h = Math.floor((seconds % 86400) / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	const s = Math.floor(seconds % 60);
	return [d && `${d}j`, h && `${h}h`, m && `${m}min`, `${s}s`].filter(Boolean).join(" ");
}

module.exports = {
	config: {
		name: "ping",
		aliases: ["latence", "uptime"],
		version: "3.0",
		author: "Célestin",
		countDown: 3,
		role: 0,
		description: { fr: "Vitesse et temps de marche du bot", en: "Bot latency and uptime" },
		category: "system",
		guide: { fr: "{pn}", en: "{pn}" }
	},

	onStart: async function ({ api, event }) {
		const start = Date.now();
		const sent = await api.sendMessage("Ping...", event.threadID);
		const latency = Date.now() - start;
		const memory = Math.round(process.memoryUsage().rss / 1024 / 1024);
		const body = `Pong\nLatence : ${latency} ms\nEn ligne depuis : ${formatUptime(process.uptime())}\nMémoire : ${memory} Mo`;
		if (sent?.messageID && api.editMessage) {
			try {
				return await api.editMessage(body, sent.messageID);
			}
			catch {}
		}
		return api.sendMessage(body, event.threadID);
	}
};
