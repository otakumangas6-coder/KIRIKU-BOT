const { sendMenu, closeMenu, isOwner, readNumber, addMoney, pick, shuffle } = require("../../func/kirikuMenu");

const WORDS = ["BAOBAB", "SAVANE", "VILLAGE", "SORCIERE", "GRIOT", "CALEBASSE", "MARIGOT", "TAMBOUR", "LIONCEAU", "PIROGUE", "MANGUE", "SOLEIL"];
const REWARD = 250;

function scramble(word) {
	let mixed = word;
	while (mixed === word)
		mixed = shuffle(word.split("")).join("");
	return mixed;
}

module.exports = {
	config: {
		name: "anagramme",
		aliases: ["motmele", "scramble"],
		version: "3.0",
		author: "Célestin",
		countDown: 5,
		role: 0,
		description: { fr: "Retrouve le mot caché parmi 4 choix", en: "Find the hidden word among 4 options" },
		category: "game",
		guide: { fr: "{pn} puis réponds 1 à 4", en: "{pn} then reply 1 to 4" }
	},

	onStart: async function ({ api, event }) {
		const word = pick(WORDS);
		const others = shuffle(WORDS.filter(w => w !== word && w.length === word.length));
		const fillers = shuffle(WORDS.filter(w => w !== word && !others.includes(w)));
		const options = shuffle([word, ...[...others, ...fillers].slice(0, 3)]);
		const body = `Anagramme\n\nLettres : ${scramble(word).split("").join(" ")}\n\n`
			+ options.map((o, i) => `${i + 1}. ${o}`).join("\n")
			+ "\n\nQuel est le bon mot ?";
		return sendMenu(api, event, body, "anagramme", { answer: options.indexOf(word) + 1, word });
	},

	onReply: async function ({ message, event, Reply, usersData }) {
		if (!isOwner(Reply, event))
			return;
		const choice = readNumber(event);
		if (![1, 2, 3, 4].includes(choice))
			return message.reply("Réponds avec un chiffre de 1 à 4.");
		closeMenu(Reply);
		if (choice === Reply.answer) {
			await addMoney(usersData, event.senderID, REWARD);
			return message.reply(`Trouvé : ${Reply.word} ! +${REWARD}$`);
		}
		return message.reply(`Non, c'était ${Reply.word}.`);
	}
};
