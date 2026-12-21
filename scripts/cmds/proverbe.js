const { pick } = require("../../func/kirikuMenu");

const PROVERBS = [
	"Seul on va plus vite, ensemble on va plus loin.",
	"Petit à petit, l'oiseau fait son nid.",
	"Le bâton dans l'eau ne se transforme pas en crocodile.",
	"Quand tu ne sais pas où tu vas, regarde d'où tu viens.",
	"La patience est un arbre aux racines amères, mais aux fruits très doux.",
	"L'arbre ne tombe pas au premier coup de hache.",
	"Celui qui pose des questions ne se perd pas.",
	"Même le plus long voyage commence par un pas.",
	"Si tu veux aller loin, ménage ta monture.",
	"La parole est comme l'eau : une fois versée, on ne la ramasse plus.",
	"Un seul doigt ne peut pas ramasser un caillou.",
	"Le soleil ne se cache pas parce qu'un enfant ferme les yeux."
];

module.exports = {
	config: {
		name: "proverbe",
		aliases: ["citation", "sagesse"],
		version: "3.0",
		author: "Célestin",
		countDown: 3,
		role: 0,
		description: { fr: "Un proverbe africain", en: "An African proverb" },
		category: "fun",
		guide: { fr: "{pn}", en: "{pn}" }
	},

	onStart: async function ({ message }) {
		return message.reply(`« ${pick(PROVERBS)} »`);
	}
};
