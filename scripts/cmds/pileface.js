const { sendMenu, closeMenu, isOwner, readNumber } = require("../../func/kirikuMenu");

const SIDES = ["Pile", "Face"];

module.exports = {
	config: {
		name: "pileface",
		aliases: ["coinflip", "piece"],
		version: "3.0",
		author: "Célestin",
		countDown: 3,
		role: 0,
		description: { fr: "Pile ou face avec mise", en: "Coin flip with a bet" },
		category: "game",
		guide: { fr: "{pn} [mise]\nPuis réponds 1 (Pile) ou 2 (Face)", en: "{pn} [bet] then reply 1 or 2" }
	},

	onStart: async function ({ api, event, args, message, usersData }) {
		const bet = parseInt(args[0], 10) || 0;
		if (bet < 0)
			return message.reply("La mise doit être positive.");
		if (bet > 0) {
			const user = await usersData.get(event.senderID);
			if ((user.money || 0) < bet)
				return message.reply(`Solde insuffisant. Tu as ${user.money || 0}$.`);
		}
		const body = `Pile ou face${bet ? ` (mise : ${bet}$)` : ""}\n\n1. Pile\n2. Face\n\nRéponds avec un chiffre.`;
		return sendMenu(api, event, body, "pileface", { bet });
	},

	onReply: async function ({ message, event, Reply, usersData }) {
		if (!isOwner(Reply, event))
			return;
		const choice = readNumber(event);
		if (![1, 2].includes(choice))
			return message.reply("Réponds avec 1 ou 2.");
		closeMenu(Reply);

		const result = Math.floor(Math.random() * 2);
		const won = result === choice - 1;
		let line = `La pièce tombe sur : ${SIDES[result]}.\n`;

		if (Reply.bet) {
			const user = await usersData.get(event.senderID);
			const money = user.money || 0;
			if (money < Reply.bet)
				return message.reply(line + "Ton solde a changé, mise annulée.");
			await usersData.set(event.senderID, { money: won ? money + Reply.bet : money - Reply.bet });
			line += won ? `Gagné ! +${Reply.bet}$` : `Perdu. -${Reply.bet}$`;
		}
		else
			line += won ? "Bien vu !" : "Raté.";
		return message.reply(line);
	}
};
