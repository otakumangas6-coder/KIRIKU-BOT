const { readNumber } = require("../../func/kirikuMenu");

function render(poll) {
	const total = Object.keys(poll.votes).length;
	const lines = poll.options.map((option, i) => {
		const count = Object.values(poll.votes).filter(v => v === i).length;
		const percent = total ? Math.round((count / total) * 100) : 0;
		return `${i + 1}. ${option} — ${count} vote(s), ${percent}%`;
	});
	return `Sondage : ${poll.question}\n\n${lines.join("\n")}\n\nVotants : ${total}`;
}

module.exports = {
	config: {
		name: "sondage",
		aliases: ["poll", "vote"],
		version: "3.0",
		author: "Célestin",
		countDown: 10,
		role: 0,
		description: { fr: "Crée un sondage, on vote en répondant avec un chiffre", en: "Create a poll, vote by replying with a number" },
		category: "box chat",
		guide: { fr: "{pn} Question | Option 1 | Option 2 | ...\nRéponds au message du sondage avec le numéro de ton choix.", en: "{pn} Question | Option 1 | Option 2" }
	},

	onStart: async function ({ api, event, args, message }) {
		const parts = args.join(" ").split("|").map(p => p.trim()).filter(Boolean);
		if (parts.length < 3)
			return message.reply("Format : sondage Question | Option 1 | Option 2");
		if (parts.length > 11)
			return message.reply("10 options maximum.");

		const poll = { question: parts[0], options: parts.slice(1), votes: {} };
		const sent = await api.sendMessage(`${render(poll)}\n\nRéponds à ce message avec un chiffre pour voter.`, event.threadID);
		if (sent?.messageID) {
			global.GoatBot.onReply.set(sent.messageID, {
				commandName: "sondage",
				messageID: sent.messageID,
				threadID: event.threadID,
				poll
			});
		}
	},

	onReply: async function ({ message, event, Reply }) {
		const choice = readNumber(event);
		const { poll } = Reply;
		if (!choice || choice < 1 || choice > poll.options.length)
			return message.reply(`Vote entre 1 et ${poll.options.length}.`);
		const changed = poll.votes[event.senderID] !== undefined;
		poll.votes[event.senderID] = choice - 1;
		return message.reply(`${changed ? "Vote modifié" : "Vote enregistré"} : ${poll.options[choice - 1]}\n\n${render(poll)}`);
	}
};
