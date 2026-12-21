const fs = require("fs-extra");
const path = require("path");
const { SIGNATURE } = require("../../func/kirikuMenu");

const IMAGE = path.join(__dirname, "assets", "image", "kirikou.png");

module.exports = {
	config: {
		name: "kirikou",
		aliases: ["kiriku", "bot"],
		version: "3.0",
		author: "Célestin",
		countDown: 5,
		role: 0,
		description: { fr: "Présente KIRIKU BOT avec son image", en: "Shows KIRIKU BOT with its picture" },
		category: "info",
		guide: { fr: "{pn}", en: "{pn}" }
	},

	onStart: async function ({ message, threadsData, event }) {
		const prefix = global.utils.getPrefix(event.threadID);
		const total = global.GoatBot.commands.size;
		const body = "KIRIKU BOT v3\n"
			+ "Petit, mais il répond à tout.\n\n"
			+ `Préfixe : ${prefix}\n`
			+ `Commandes : ${total}\n`
			+ `Menu : ${prefix}help puis réponds avec un chiffre`
			+ SIGNATURE;

		if (fs.existsSync(IMAGE))
			return message.reply({ body, attachment: fs.createReadStream(IMAGE) });
		return message.reply(body);
	}
};
