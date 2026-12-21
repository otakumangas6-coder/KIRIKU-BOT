const { pick } = require("../../func/kirikuMenu");

const JOKES = [
	"Pourquoi les plongeurs plongent-ils toujours en arrière ?\nParce que sinon ils tombent dans le bateau.",
	"Que dit une imprimante dans l'eau ?\nJ'ai papier.",
	"Pourquoi le livre de maths est triste ?\nIl a trop de problèmes.",
	"Comment appelle-t-on un chat tombé dans un pot de peinture le jour de Noël ?\nUn chat-peint de Noël.",
	"Quel est le comble pour un électricien ?\nDe ne pas être au courant.",
	"Pourquoi les poissons détestent l'ordinateur ?\nÀ cause du net.",
	"Que fait un crocodile quand il rencontre une superbe femelle ?\nIl Lacoste.",
	"Quel est le sport préféré des insectes ?\nLe cricket.",
	"Pourquoi le téléphone porte des lunettes ?\nIl a perdu ses contacts.",
	"Que dit un oignon quand il se cogne ?\nAïe.",
	"Comment appelle-t-on un boomerang qui ne revient pas ?\nUn bâton.",
	"Pourquoi Kirikou ne joue jamais à cache-cache ?\nParce qu'on le trouve toujours trop petit pour être vu."
];

module.exports = {
	config: {
		name: "blague",
		aliases: ["joke", "rire"],
		version: "3.0",
		author: "Célestin",
		countDown: 3,
		role: 0,
		description: { fr: "Une blague au hasard", en: "A random joke" },
		category: "fun",
		guide: { fr: "{pn}", en: "{pn}" }
	},

	onStart: async function ({ message }) {
		return message.reply(pick(JOKES));
	}
};
