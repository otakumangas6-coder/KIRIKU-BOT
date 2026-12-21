const { sendMenu, closeMenu, isOwner, readNumber, addMoney } = require("../../func/kirikuMenu");

const LEVELS = {
	1: { label: "Facile", max: 10, ops: ["+", "-"], reward: 50 },
	2: { label: "Moyen", max: 25, ops: ["+", "-", "×"], reward: 150 },
	3: { label: "Difficile", max: 60, ops: ["+", "-", "×"], reward: 400 }
};

function makeQuestion(level) {
	const { max, ops } = LEVELS[level];
	const op = ops[Math.floor(Math.random() * ops.length)];
	let a = 1 + Math.floor(Math.random() * max);
	let b = 1 + Math.floor(Math.random() * max);
	if (op === "-" && b > a)
		[a, b] = [b, a];
	const answer = op === "+" ? a + b : op === "-" ? a - b : a * b;
	return { text: `${a} ${op} ${b}`, answer };
}

module.exports = {
	config: {
		name: "calcul",
		aliases: ["math", "maths"],
		version: "3.0",
		author: "Célestin",
		countDown: 3,
		role: 0,
		description: { fr: "Calcul mental, réponds avec le résultat", en: "Mental math, reply with the answer" },
		category: "game",
		guide: { fr: "{pn} puis choisis 1, 2 ou 3", en: "{pn} then pick 1, 2 or 3" }
	},

	onStart: async function ({ api, event }) {
		const body = "Calcul mental\n\n1. Facile\n2. Moyen\n3. Difficile\n\nChoisis un niveau.";
		return sendMenu(api, event, body, "calcul", { stage: "level" });
	},

	onReply: async function ({ api, message, event, Reply, usersData }) {
		if (!isOwner(Reply, event))
			return;
		const value = readNumber(event);
		if (value === null)
			return message.reply("Réponds avec un nombre.");

		if (Reply.stage === "level") {
			if (!LEVELS[value])
				return message.reply("Choisis 1, 2 ou 3.");
			closeMenu(Reply);
			const question = makeQuestion(value);
			return sendMenu(api, event, `${LEVELS[value].label}\n\nCombien font ${question.text} ?\nTu as 30 secondes.`, "calcul", {
				stage: "answer",
				level: value,
				answer: question.answer,
				askedAt: Date.now()
			});
		}

		closeMenu(Reply);
		if (Date.now() - Reply.askedAt > 30 * 1000)
			return message.reply(`Trop tard. La réponse était ${Reply.answer}.`);
		if (value === Reply.answer) {
			const reward = LEVELS[Reply.level].reward;
			await addMoney(usersData, event.senderID, reward);
			return message.reply(`Exact ! +${reward}$`);
		}
		return message.reply(`Faux. La réponse était ${Reply.answer}.`);
	}
};
