const SIGNATURE = "\n\n— KIRIKU BOT · Célestin";

async function sendMenu(api, event, body, commandName, data = {}) {
	const sent = await api.sendMessage(body, event.threadID, event.messageID);
	if (sent?.messageID) {
		global.GoatBot.onReply.set(sent.messageID, {
			commandName,
			messageID: sent.messageID,
			author: event.senderID,
			threadID: event.threadID,
			_createdAt: Date.now(),
			...data
		});
	}
	return sent;
}

function closeMenu(Reply) {
	global.GoatBot.onReply.delete(Reply.messageID);
}

function isOwner(Reply, event) {
	return String(Reply.author) === String(event.senderID);
}

function readNumber(event) {
	const value = parseInt(String(event.body || "").trim(), 10);
	return Number.isNaN(value) ? null : value;
}

async function addMoney(usersData, userID, amount) {
	const user = await usersData.get(userID);
	await usersData.set(userID, { money: (user.money || 0) + amount });
}

function pick(list) {
	return list[Math.floor(Math.random() * list.length)];
}

function shuffle(list) {
	const copy = [...list];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

module.exports = { SIGNATURE, sendMenu, closeMenu, isOwner, readNumber, addMoney, pick, shuffle };
