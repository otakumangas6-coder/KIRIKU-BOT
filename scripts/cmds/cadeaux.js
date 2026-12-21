/**
 * 🎁 La Chasse aux Cadeaux - jeu de plateau en images.
 * 36 cases sous la neige : trouvez les 9 cadeaux sans réveiller les Grinch.
 * Le joueur répond à l'image avec une case (B3) ou plusieurs (A1 C4).
 */
const games = require("../../func/noelGames.js");
const { Canvas, W, GOLD, GOLD_SOFT, roundRect } = games;

const SIZE = 6;
const GIFTS = 9;
const GRINCHES = 7;
const START_LIVES = 3;
const REWARD = { cadeau: 200, vie: 300, victoire: 1500 };
const LETTERS = "ABCDEF";

function neighbors(i) {
	const x = i % SIZE, y = Math.floor(i / SIZE), out = [];
	for (let dy = -1; dy <= 1; dy++)
		for (let dx = -1; dx <= 1; dx++) {
			if (!dx && !dy) continue;
			const nx = x + dx, ny = y + dy;
			if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) out.push(ny * SIZE + nx);
		}
	return out;
}

/** Crée le plateau ; la première case choisie n'est jamais un Grinch. */
function createBoard(safeIndex, random = Math.random) {
	const cells = Array.from({ length: SIZE * SIZE }, () => ({ type: "empty", open: false, n: 0 }));
	const free = cells.map((_, i) => i).filter(i => i !== safeIndex);
	for (let i = free.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[free[i], free[j]] = [free[j], free[i]];
	}
	free.slice(0, GRINCHES).forEach(i => cells[i].type = "grinch");
	free.slice(GRINCHES, GRINCHES + GIFTS).forEach(i => cells[i].type = "gift");
	cells[free[GRINCHES + GIFTS]].type = "star";
	cells.forEach((c, i) => c.n = neighbors(i).filter(n => cells[n].type === "grinch").length);
	return cells;
}

function newGame() {
	return { cells: null, vies: START_LIVES, found: 0, turns: 0, over: false, win: false };
}

/** Lit les cases dans un message : "b3", "A1 c4", "3b"... */
function parseCells(text) {
	const out = [];
	const re = /([a-f])\s*([1-6])|([1-6])\s*([a-f])/gi;
	let m;
	while ((m = re.exec(String(text || "")))) {
		const letter = (m[1] || m[4]).toUpperCase(), row = parseInt(m[2] || m[3], 10);
		const index = (row - 1) * SIZE + LETTERS.indexOf(letter);
		if (!out.includes(index)) out.push(index);
	}
	return out;
}

function cellName(i) { return LETTERS[i % SIZE] + (Math.floor(i / SIZE) + 1); }

/** Ouvre une case et renvoie une phrase qui raconte ce qui s'est passé. */
function reveal(state, index, random = Math.random) {
	if (state.over) return null;
	if (!state.cells) state.cells = createBoard(index, random);
	const cell = state.cells[index];
	if (cell.open) return `${cellName(index)} est déjà ouverte.`;
	cell.open = true;
	state.turns++;
	let text;
	if (cell.type === "gift") {
		state.found++;
		text = `${cellName(index)} : un cadeau ! (${state.found}/${GIFTS})`;
	}
	else if (cell.type === "grinch") {
		state.vies--;
		text = `${cellName(index)} : un Grinch ! Vous perdez une vie.`;
	}
	else if (cell.type === "star") {
		state.vies = Math.min(5, state.vies + 1);
		text = `${cellName(index)} : l'étoile de Noël ! Vous gagnez une vie.`;
	}
	else
		text = cell.n ? `${cellName(index)} : rien ici, mais ${cell.n} Grinch ${cell.n > 1 ? "se cachent" : "se cache"} juste à côté.` : `${cellName(index)} : rien ici, et aucun Grinch autour.`;
	if (state.found >= GIFTS) { state.over = true; state.win = true; }
	else if (state.vies <= 0) { state.over = true; state.win = false; }
	return text;
}

function computeReward(state) {
	return state.found * REWARD.cadeau + (state.win ? REWARD.victoire + state.vies * REWARD.vie : 0);
}

function renderBoard(state, player, messages, hint) {
	const cell = 128, gap = 10, bx = 126, by = 300;
	const boardSize = SIZE * cell + (SIZE - 1) * gap;
	const msgLines = (messages || []).slice(-4);
	const msgH = msgLines.length ? msgLines.length * 40 + 36 : 0;
	const H = by + boardSize + 40 + msgH + 96;
	const canvas = Canvas.createCanvas(W, H);
	const ctx = canvas.getContext("2d");
	games.drawBackground(ctx, H, games.THEMES["rouge-or"]);

	// en-tête
	games.drawAvatar(ctx, player.avatar, player.name, 118, 150, 58);
	ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
	ctx.fillStyle = GOLD_SOFT; ctx.font = '24px "NoelSemi", sans-serif';
	ctx.fillText("LA CHASSE AUX CADEAUX", 204, 118);
	ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = 8;
	ctx.fillStyle = "#fff"; ctx.font = '44px "NoelBold", sans-serif';
	ctx.fillText(games.fitText(ctx, player.name || "Joueur", 440), 204, 168);
	ctx.restore();
	games.drawStats(ctx, { vies: state.vies, cadeaux: `${state.found}/${GIFTS}` }, W - 50, 126);

	// repères A-F et 1-6
	ctx.fillStyle = GOLD_SOFT; ctx.font = '30px "NoelBold", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
	for (let i = 0; i < SIZE; i++) {
		ctx.fillText(LETTERS[i], bx + i * (cell + gap) + cell / 2, by - 30);
		ctx.fillText(String(i + 1), bx - 44, by + i * (cell + gap) + cell / 2);
	}

	// cases
	for (let i = 0; i < SIZE * SIZE; i++) {
		const x = bx + (i % SIZE) * (cell + gap), y = by + Math.floor(i / SIZE) * (cell + gap);
		const c = state.cells ? state.cells[i] : { open: false, type: "empty", n: 0 };
		const shown = c.open || state.over;
		ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
		if (!shown) {
			const g = ctx.createLinearGradient(x, y, x, y + cell);
			g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#bcd6f2");
			ctx.fillStyle = g;
		}
		else ctx.fillStyle = c.open ? "#FFF6E6" : "rgba(255,246,230,0.45)";
		roundRect(ctx, x, y, cell, cell, 20); ctx.fill(); ctx.restore();
		if (!shown) {
			ctx.fillStyle = "rgba(60,100,150,0.55)"; ctx.font = '30px "NoelBold", sans-serif';
			ctx.fillText(cellName(i), x + cell / 2, y + cell / 2 + 2);
			continue;
		}
		ctx.strokeStyle = c.open ? GOLD : "rgba(212,175,55,0.4)"; ctx.lineWidth = 3;
		roundRect(ctx, x + 2, y + 2, cell - 4, cell - 4, 18); ctx.stroke();
		ctx.save();
		if (!c.open) ctx.globalAlpha = 0.6;
		if (c.type === "gift") games.gift(ctx, x + cell / 2, y + cell / 2 + 12, 70);
		else if (c.type === "grinch") games.grinch(ctx, x + cell / 2, y + cell / 2 + 6, 92);
		else if (c.type === "star") games.star(ctx, x + cell / 2, y + cell / 2, 84);
		else if (c.n) {
			ctx.fillStyle = ["#1f7a4d", "#c77700", "#C8102E", "#7A0A14"][Math.min(c.n, 4) - 1];
			ctx.font = '60px "NoelBold", sans-serif';
			ctx.fillText(String(c.n), x + cell / 2, y + cell / 2 + 4);
		}
		else {
			// case vide : petit flocon
			ctx.strokeStyle = "rgba(120,160,210,0.7)"; ctx.lineWidth = 4; ctx.lineCap = "round";
			for (let k = 0; k < 3; k++) {
				const ang = k * Math.PI / 3;
				ctx.beginPath();
				ctx.moveTo(x + cell / 2 - Math.cos(ang) * 22, y + cell / 2 - Math.sin(ang) * 22);
				ctx.lineTo(x + cell / 2 + Math.cos(ang) * 22, y + cell / 2 + Math.sin(ang) * 22);
				ctx.stroke();
			}
		}
		ctx.restore();
	}

	// ce qui vient de se passer
	let y = by + boardSize + 30;
	if (msgLines.length) {
		ctx.fillStyle = "rgba(255,250,240,0.96)"; roundRect(ctx, 50, y, W - 100, msgH, 22); ctx.fill();
		ctx.strokeStyle = GOLD; ctx.lineWidth = 3; roundRect(ctx, 56, y + 6, W - 112, msgH - 12, 17); ctx.stroke();
		ctx.fillStyle = "#2B1A12"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		msgLines.forEach((line, i) => {
			ctx.font = `28px "${i === msgLines.length - 1 ? "NoelBold" : "NoelRegular"}", sans-serif`;
			ctx.fillText(games.fitText(ctx, line, W - 170), 82, y + 50 + i * 40);
		});
	}
	games.drawFooter(ctx, H, hint);
	return canvas.toBuffer("image/png");
}

async function sendBoard({ message, event, commandName, state, player, messages }) {
	const prefix = (global.GoatBot && global.GoatBot.config && global.GoatBot.config.prefix) || "";
	const hint = state.over ? `Écrivez ${prefix}cadeaux pour rejouer` : "Répondez avec une case, par exemple B3";
	const info = await games.replyImage(message, renderBoard(state, player, messages, hint));
	if (!state.over && info && info.messageID)
		global.GoatBot.onReply.set(info.messageID, { commandName, messageID: info.messageID, author: event.senderID, state, player });
}

module.exports = {
	config: {
		name: "cadeaux",
		aliases: ["chasse", "chassecadeaux", "gifthunt"],
		version: "1.0",
		author: "Célestin",
		countDown: 10,
		role: 0,
		description: {
			en: "La Chasse aux Cadeaux : trouvez les 9 cadeaux cachés sous la neige sans réveiller les Grinch",
			vi: "La Chasse aux Cadeaux : trouvez les 9 cadeaux cachés sous la neige"
		},
		category: "game",
		guide: {
			en: "   {pn} : commencer une partie\n   Répondez à l'image avec une case (B3) ou plusieurs (A1 C4).\n   Un chiffre indique combien de Grinch touchent la case.",
			vi: "   {pn} : commencer une partie"
		}
	},

	onStart: async function ({ message, event, commandName }) {
		const [avatar, name] = await Promise.all([games.loadAvatar(event.senderID), games.loadName(event.senderID)]);
		await sendBoard({
			message, event, commandName, state: newGame(), player: { avatar, name },
			messages: [`9 cadeaux, ${GRINCHES} Grinch et 1 étoile sont cachés sous la neige.`, "Un chiffre indique combien de Grinch touchent la case.", "Choisissez votre première case !"]
		});
	},

	onReply: async function ({ message, event, Reply, usersData, commandName }) {
		if (event.senderID != Reply.author) return;
		const { state, player } = Reply;
		const picks = parseCells(event.body);
		if (!picks.length)
			return message.reply("Répondez à l'image avec une case, par exemple B3 (lettre de A à F, chiffre de 1 à 6).");

		const messages = [];
		for (const index of picks.slice(0, 4)) {
			const text = reveal(state, index);
			if (text) messages.push(text);
			if (state.over) break;
		}
		global.GoatBot.onReply.delete(Reply.messageID);

		if (state.over) {
			const reward = computeReward(state);
			try {
				const userData = await usersData.get(event.senderID);
				await usersData.set(event.senderID, { money: (userData.money || 0) + reward });
			}
			catch (e) { /* la récompense n'a pas pu être enregistrée */ }
			messages.push(state.win
				? `Gagné en ${state.turns} coups ! Récompense : ${reward.toLocaleString("fr-FR")} $`
				: `Les Grinch ont gagné... Lot de consolation : ${reward.toLocaleString("fr-FR")} $`);
		}
		await sendBoard({ message, event, commandName, state, player, messages });
	},

	// exposé pour les essais (func/noelGames.test.js)
	_test: { newGame, createBoard, parseCells, reveal, computeReward, renderBoard, SIZE, GIFTS, GRINCHES, REWARD }
};
