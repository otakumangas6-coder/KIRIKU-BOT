const MAX_MINUTES = 24 * 60;

module.exports = {
	config: {
		name: "rappel",
		aliases: ["remind", "reminder"],
		version: "3.0",
		author: "Célestin",
		countDown: 5,
		role: 0,
		description: { fr: "Le bot te rappelle quelque chose plus tard", en: "The bot reminds you later" },
		category: "utility",
		guide: { fr: "{pn} <minutes> <message>\nEx : {pn} 15 sortir le riz du feu", en: "{pn} <minutes> <message>" }
	},

	onStart: async function ({ api, event, args, message, usersData }) {
		const minutes = parseInt(args[0], 10);
		const text = args.slice(1).join(" ").trim();
		if (!minutes || minutes < 1 || minutes > MAX_MINUTES || !text)
			return message.reply(`Format : rappel <minutes 1-${MAX_MINUTES}> <message>`);

		const name = await usersData.getName(event.senderID);
		setTimeout(() => {
			api.sendMessage({
				body: `Rappel pour ${name} : ${text}`,
				mentions: [{ tag: name, id: event.senderID }]
			}, event.threadID);
		}, minutes * 60 * 1000);

		return message.reply(`C'est noté. Je te le rappelle dans ${minutes} min.`);
	}
};
