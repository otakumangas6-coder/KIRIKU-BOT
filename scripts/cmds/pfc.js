const { sendMenu, closeMenu, isOwner, readNumber, addMoney } = require("../../func/kirikuMenu");

const MOVES = ["Pierre", "Feuille", "Ciseaux"];
const REWARD = 100;

module.exports = {
	config: {
		name: "pfc",
		aliases: ["chifoumi", "rps"],
		version: "3.0",
		author: "Célestin",
		countDown: 3,
		role: 0,
		description: { fr: "Pierre, feuille, ciseaux contre le bot", en: "Rock paper scissors against the bot" },
		category: "game",
		guide: { fr: "{pn} puis réponds 1, 2 ou 3", en: "{pn} then reply 1, 2 or 3" }
	},

	onStart: async function ({ api, event }) {
		const body = "Pierre, feuille, ciseaux\n\n1. Pierre\n2. Feuille\n3. Ciseaux\n\nRéponds avec un chiffre.";
		return sendMenu(api, event, body, "pfc");
	},

	onReply: async function ({ message, event, Reply, usersData }) {
		if (!isOwner(Reply, event))
			return;
		const choice = readNumber(event);
		if (![1, 2, 3].includes(choice))
			return message.reply("Réponds avec 1, 2 ou 3.");
		closeMenu(Reply);

		const player = choice - 1;
		const bot = Math.floor(Math.random() * 3);
		const line = `Toi : ${MOVES[player]}\nKIRIKU : ${MOVES[bot]}\n\n`;

		if (player === bot)
			return message.reply(line + "Égalité. Tape pfc pour rejouer.");
		if ((player + 2) % 3 === bot) {
			await addMoney(usersData, event.senderID, REWARD);
			return message.reply(line + `Tu gagnes ! +${REWARD}$`);
		}
		return message.reply(line + "KIRIKU gagne cette fois.");
	}
};
