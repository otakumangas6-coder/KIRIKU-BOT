const { pick } = require("../../func/kirikuMenu");

module.exports = {
	config: {
		name: "choisir",
		aliases: ["choose", "hasard"],
		version: "3.0",
		author: "Célestin",
		countDown: 2,
		role: 0,
		description: { fr: "Le bot choisit pour toi", en: "The bot picks for you" },
		category: "fun",
		guide: { fr: "{pn} option 1 | option 2 | ...\nEx : {pn} riz | attiéké | alloco", en: "{pn} a | b | c" }
	},

	onStart: async function ({ message, args }) {
		const options = args.join(" ").split("|").map(o => o.trim()).filter(Boolean);
		if (options.length < 2)
			return message.reply("Donne au moins 2 choix séparés par |");
		return message.reply(`KIRIKU choisit : ${pick(options)}`);
	}
};
