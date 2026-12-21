module.exports = {
	config: {
		name: "de",
		aliases: ["dice", "dé"],
		version: "3.0",
		author: "Célestin",
		countDown: 2,
		role: 0,
		description: { fr: "Lance un ou plusieurs dés", en: "Roll one or more dice" },
		category: "fun",
		guide: { fr: "{pn} [nombre de dés 1-10] [faces 2-100]\nEx : {pn} 2 6", en: "{pn} [dice 1-10] [sides 2-100]" }
	},

	onStart: async function ({ message, args }) {
		const count = Math.min(Math.max(parseInt(args[0], 10) || 1, 1), 10);
		const sides = Math.min(Math.max(parseInt(args[1], 10) || 6, 2), 100);
		const rolls = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * sides));
		const total = rolls.reduce((sum, n) => sum + n, 0);
		const detail = count > 1 ? `\nTotal : ${total}` : "";
		return message.reply(`${count} dé(s) à ${sides} faces\nRésultat : ${rolls.join(" · ")}${detail}`);
	}
};
