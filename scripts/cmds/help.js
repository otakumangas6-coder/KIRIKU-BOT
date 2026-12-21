module.exports = {
	config: {
		name: "help",
		aliases: ["menu", "aide"],
		version: "3.0.0",
		role: 0,
		countDown: 0,
		author: "Célestin",
		description: "Menu des commandes. Répondez avec un chiffre pour naviguer.",
		category: "help",
		guide: "{pn} : affiche les catégories\n{pn} <numéro> : ouvre une catégorie\n{pn} <commande> : détails d'une commande"
	},

	ST: async ({ api, event, args }) => {
		const categories = groupByCategory();
		const names = Object.keys(categories).sort();
		const prefix = getPrefix(event.threadID);

		if (args[0] && !/^\d+$/.test(args[0])) {
			const command = findCommand(args[0]);
			return api.sendMessage(command ? renderDetails(command.config, prefix) : `Commande introuvable : ${args[0]}`, event.threadID, event.messageID);
		}

		if (args[0]) {
			const index = parseInt(args[0], 10);
			if (index >= 1 && index <= names.length)
				return showCategory(api, event, names, categories, index - 1, prefix);
		}

		return showCategories(api, event, names, categories, prefix);
	},

	onReply: async ({ api, event, Reply }) => {
		if (String(Reply.author) !== String(event.senderID))
			return api.sendMessage("Ce menu ne t'appartient pas. Tape help pour ouvrir le tien.", event.threadID, event.messageID);

		const choice = parseInt(String(event.body || "").trim(), 10);
		const prefix = getPrefix(event.threadID);
		const categories = groupByCategory();
		const names = Object.keys(categories).sort();

		if (Number.isNaN(choice))
			return api.sendMessage("Réponds avec un chiffre.", event.threadID, event.messageID);

		global.GoatBot.onReply.delete(Reply.messageID);
		try {
			Promise.resolve(api.unsendMessage(Reply.messageID)).catch(() => {});
		}
		catch {}

		if (Reply.stage === 1) {
			if (choice < 1 || choice > names.length)
				return reopen(api, event, Reply, `Choix invalide. Réponds entre 1 et ${names.length}.`);
			return showCategory(api, event, names, categories, choice - 1, prefix);
		}

		if (Reply.stage === 2) {
			if (choice === 0)
				return showCategories(api, event, names, categories, prefix);
			const commands = Reply.commands || [];
			if (choice < 1 || choice > commands.length)
				return reopen(api, event, Reply, `Choix invalide. Réponds entre 1 et ${commands.length}, ou 0 pour revenir.`);
			const command = findCommand(commands[choice - 1]);
			return api.sendMessage(command ? renderDetails(command.config, prefix) : "Commande introuvable.", event.threadID);
		}
	}
};

const FOOTER = "KIRIKU BOT · by Célestin";

function getPrefix(threadID) {
	try {
		return global.utils.getPrefix(threadID);
	}
	catch {
		return global.GoatBot.config.prefix || "/";
	}
}

function groupByCategory() {
	const categories = {};
	for (const command of global.GoatBot.commands.values()) {
		const name = (command.config.category || "autres").toLowerCase();
		if (!categories[name])
			categories[name] = [];
		if (!categories[name].includes(command.config.name))
			categories[name].push(command.config.name);
	}
	for (const name of Object.keys(categories))
		categories[name].sort((a, b) => a.localeCompare(b));
	return categories;
}

function findCommand(name) {
	const key = String(name).toLowerCase();
	const { commands, aliases } = global.GoatBot;
	return commands.get(key) || commands.get(aliases.get(key));
}

function capitalize(text) {
	return text.charAt(0).toUpperCase() + text.slice(1);
}

function localized(value) {
	if (!value)
		return "";
	return typeof value === "string" ? value : value.fr || value.en || Object.values(value)[0] || "";
}

async function sendMenu(api, event, text, data) {
	const sent = await api.sendMessage(text, event.threadID);
	if (sent?.messageID) {
		global.GoatBot.onReply.set(sent.messageID, {
			commandName: "help",
			messageID: sent.messageID,
			author: event.senderID,
			threadID: event.threadID,
			...data
		});
	}
	return sent;
}

function showCategories(api, event, names, categories, prefix) {
	const total = names.reduce((sum, name) => sum + categories[name].length, 0);
	const lines = names.map((name, i) => `${i + 1}. ${capitalize(name)} (${categories[name].length})`);
	const text = [
		"KIRIKU BOT · MENU",
		"",
		...lines,
		"",
		`Réponds avec un chiffre (1-${names.length}).`,
		`${prefix}help <commande> pour les détails.`,
		`${total} commandes · ${FOOTER}`
	].join("\n");
	return sendMenu(api, event, text, { stage: 1 });
}

function showCategory(api, event, names, categories, index, prefix) {
	const name = names[index];
	const commands = categories[name];
	const text = [
		`${capitalize(name).toUpperCase()}`,
		"",
		...commands.map((cmd, i) => `${i + 1}. ${prefix}${cmd}`),
		"",
		"Réponds avec un chiffre pour les détails, 0 pour revenir.",
		FOOTER
	].join("\n");
	return sendMenu(api, event, text, { stage: 2, commands, category: name });
}

async function reopen(api, event, Reply, warning) {
	const sent = await api.sendMessage(warning, event.threadID, event.messageID);
	if (sent?.messageID)
		global.GoatBot.onReply.set(sent.messageID, { ...Reply, messageID: sent.messageID, _createdAt: Date.now() });
}

function renderDetails(config, prefix) {
	const guide = localized(config.guide) || "Aucun guide.";
	const lines = [
		`${prefix}${config.name}`,
		localized(config.description) || "Aucune description.",
		"",
		`Catégorie : ${config.category || "autres"}`,
		`Rôle requis : ${config.role ?? 0}`,
		`Délai : ${config.countDown ?? 0}s`
	];
	if (config.aliases?.length)
		lines.push(`Alias : ${config.aliases.join(", ")}`);
	lines.push("", "Utilisation :", guide.replace(/\{pn\}/g, `${prefix}${config.name}`).replace(/\{p\}/g, prefix), "", FOOTER);
	return lines.join("\n");
}
