function scoreFor(a, b) {
	const key = [String(a), String(b)].sort().join(":");
	let hash = 0;
	for (const char of key)
		hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
	return hash % 101;
}

function verdict(score) {
	if (score >= 90) return "Âmes sœurs.";
	if (score >= 70) return "Très bonne entente.";
	if (score >= 50) return "Ça peut marcher.";
	if (score >= 30) return "Amis, peut-être plus un jour.";
	return "Mieux vaut rester amis.";
}

module.exports = {
	config: {
		name: "amour",
		aliases: ["love", "compat"],
		version: "3.0",
		author: "Célestin",
		countDown: 5,
		role: 0,
		description: { fr: "Compatibilité amoureuse entre deux personnes", en: "Love compatibility between two people" },
		category: "fun",
		guide: { fr: "{pn} @quelqu'un (ou réponds à son message)", en: "{pn} @someone" }
	},

	onStart: async function ({ message, event, usersData }) {
		const mentioned = Object.keys(event.mentions || {});
		const target = mentioned[0] || event.messageReply?.senderID;
		if (!target || String(target) === String(event.senderID))
			return message.reply("Mentionne quelqu'un ou réponds à son message.");

		const [nameA, nameB] = await Promise.all([usersData.getName(event.senderID), usersData.getName(target)]);
		const score = scoreFor(event.senderID, target);
		const bar = "■".repeat(Math.round(score / 10)) + "□".repeat(10 - Math.round(score / 10));
		return message.reply(`${nameA} + ${nameB}\n\n${bar} ${score}%\n${verdict(score)}`);
	}
};
