const { SIGNATURE } = require("../../func/kirikuMenu");

module.exports = {
	config: {
		name: "createur",
		aliases: ["owner", "célestin", "celestin"],
		version: "3.0",
		author: "Célestin",
		countDown: 5,
		role: 0,
		description: { fr: "Affiche le créateur du bot", en: "Shows the bot creator" },
		category: "info",
		guide: { fr: "{pn}", en: "{pn}" }
	},

	onStart: async function ({ message }) {
		const admins = global.GoatBot.config.adminBot || [];
		return message.reply(
			"Créateur : Célestin\n"
			+ "Bot : KIRIKU BOT v3 (base GoatBot)\n"
			+ `Admins : ${admins.length}\n\n`
			+ "Un souci ? Tape callad suivi de ton message."
			+ SIGNATURE
		);
	}
};
