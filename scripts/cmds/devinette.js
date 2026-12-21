const { sendMenu, closeMenu, isOwner, readNumber, addMoney, pick, shuffle } = require("../../func/kirikuMenu");

const RIDDLES = [
	{ q: "Plus j'ai de gardiens, moins je suis gardé. Qui suis-je ?", a: "Un secret", w: ["Un trésor", "Une prison"] },
	{ q: "J'ai des villes sans maisons et des fleuves sans eau. Qui suis-je ?", a: "Une carte", w: ["Un rêve", "Un désert"] },
	{ q: "Je monte et je descends sans jamais bouger. Qui suis-je ?", a: "Un escalier", w: ["Un ascenseur", "La marée"] },
	{ q: "Plus on m'enlève, plus je deviens grand. Qui suis-je ?", a: "Un trou", w: ["Un arbre", "Une montagne"] },
	{ q: "J'ai un cou mais pas de tête. Qui suis-je ?", a: "Une bouteille", w: ["Un serpent", "Une girafe"] },
	{ q: "Je parle sans bouche et j'entends sans oreilles. Qui suis-je ?", a: "L'écho", w: ["Le vent", "Le tam-tam"] },
	{ q: "On me casse avant de m'utiliser. Qui suis-je ?", a: "Un œuf", w: ["Une noix", "Un verre"] },
	{ q: "Je suis plein de trous mais je retiens l'eau. Qui suis-je ?", a: "Une éponge", w: ["Un filet", "Une passoire"] },
	{ q: "Je cours sans jambes et j'ai un lit sans dormir. Qui suis-je ?", a: "Une rivière", w: ["Le vent", "Une route"] },
	{ q: "Je suis à toi, mais les autres m'utilisent plus que toi. Qui suis-je ?", a: "Ton prénom", w: ["Ton téléphone", "Ta maison"] }
];
const REWARD = 200;

module.exports = {
	config: {
		name: "devinette",
		aliases: ["enigme", "riddle"],
		version: "3.0",
		author: "Célestin",
		countDown: 5,
		role: 0,
		description: { fr: "Une devinette, réponds avec 1, 2 ou 3", en: "A riddle, answer 1, 2 or 3" },
		category: "game",
		guide: { fr: "{pn}", en: "{pn}" }
	},

	onStart: async function ({ api, event }) {
		const riddle = pick(RIDDLES);
		const options = shuffle([riddle.a, ...riddle.w]);
		const body = `Devinette\n\n${riddle.q}\n\n`
			+ options.map((o, i) => `${i + 1}. ${o}`).join("\n")
			+ "\n\nRéponds avec 1, 2 ou 3.";
		return sendMenu(api, event, body, "devinette", { answer: options.indexOf(riddle.a) + 1, label: riddle.a });
	},

	onReply: async function ({ message, event, Reply, usersData }) {
		if (!isOwner(Reply, event))
			return;
		const choice = readNumber(event);
		if (![1, 2, 3].includes(choice))
			return message.reply("Réponds avec 1, 2 ou 3.");
		closeMenu(Reply);
		if (choice === Reply.answer) {
			await addMoney(usersData, event.senderID, REWARD);
			return message.reply(`Bravo ! C'était bien : ${Reply.label}.\n+${REWARD}$`);
		}
		return message.reply(`Raté. La réponse était ${Reply.answer} : ${Reply.label}.`);
	}
};
