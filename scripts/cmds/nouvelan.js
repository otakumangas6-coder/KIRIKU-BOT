module.exports = {
	config: {
		name: "nouvelan",
		aliases: ["countdown", "bonneannee"],
		version: "3.0",
		author: "Célestin",
		countDown: 3,
		role: 0,
		description: { fr: "Compte à rebours jusqu'au Nouvel An", en: "Countdown to New Year" },
		category: "utility",
		guide: { fr: "{pn}", en: "{pn}" }
	},

	onStart: async function ({ message }) {
		const now = new Date();
		const target = new Date(now.getFullYear() + 1, 0, 1);
		const diff = target - now;
		const days = Math.floor(diff / 86400000);
		const hours = Math.floor((diff % 86400000) / 3600000);
		const minutes = Math.floor((diff % 3600000) / 60000);
		return message.reply(`Nouvel An ${target.getFullYear()}\n\nPlus que ${days} j ${hours} h ${minutes} min.`);
	}
};
