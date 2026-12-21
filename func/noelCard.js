/**
 * 🎄 KIRUKU BOT - Cartes de Noël
 * Transforme les réponses texte du bot en image (canvas) avec la photo
 * de profil de l'utilisateur. En cas de problème, le bot renvoie le texte normal.
 *
 * Réglages dans config.json :
 *   "noelCard": { "enable": true, "theme": "rouge-or", "botName": "KIRUKU BOT" }
 *   Thèmes : "rouge-or", "nuit-enneigee", "vert-sapin"
 */
const Canvas = require("canvas");
const fs = require("fs");
const os = require("os");
const path = require("path");
const axios = require("axios");

const FONT_DIR = path.join(__dirname, "..", "scripts", "cmds", "assets", "font");
try {
	Canvas.registerFont(path.join(FONT_DIR, "BeVietnamPro-Bold.ttf"), { family: "NoelBold" });
	Canvas.registerFont(path.join(FONT_DIR, "BeVietnamPro-SemiBold.ttf"), { family: "NoelSemi" });
	Canvas.registerFont(path.join(FONT_DIR, "BeVietnamPro-Regular.ttf"), { family: "NoelRegular" });
	Canvas.registerFont(path.join(FONT_DIR, "KirukuStyle.ttf"), { family: "KirukuStyle" });
}
catch (e) { /* polices système utilisées à la place */ }

const THEMES = {
	"rouge-or": {
		bg: ["#7A0A14", "#B3001B", "#5C0710"], panel: "rgba(255,250,240,0.96)", text: "#2B1A12",
		accent: "#D4AF37", accentSoft: "#F3DFA0", header: "#FFFFFF", sub: "#F6D9A8", line: "#D4AF37", ribbon: "#8E0F1C",
		glass: "rgba(38,6,12,0.62)", ink: "#FFFFFF", muted: "rgba(255,236,214,0.66)", row: "rgba(255,255,255,0.075)", badgeInk: "#4A0810"
	},
	"nuit-enneigee": {
		bg: ["#07142B", "#0B1D3A", "#16335F"], panel: "rgba(245,250,255,0.96)", text: "#10233F",
		accent: "#BFE3FF", accentSoft: "#E6F4FF", header: "#FFFFFF", sub: "#BFE3FF", line: "#7FB6E6", ribbon: "#0B1D3A",
		glass: "rgba(6,16,36,0.62)", ink: "#FFFFFF", muted: "rgba(214,234,255,0.66)", row: "rgba(255,255,255,0.075)", badgeInk: "#0B1D3A"
	},
	"vert-sapin": {
		bg: ["#0A2B20", "#0F3D2E", "#092219"], panel: "rgba(250,243,226,0.97)", text: "#22301F",
		accent: "#C0392B", accentSoft: "#F5E6C8", header: "#FFF8E7", sub: "#F5E6C8", line: "#C0392B", ribbon: "#0F3D2E",
		glass: "rgba(6,28,20,0.64)", ink: "#FFFFFF", muted: "rgba(245,230,200,0.68)", row: "rgba(255,255,255,0.075)", badgeInk: "#FFF8E7"
	}
};

const W = 1000;
const PAD = 44;
const FONT_SIZE = 30;
const LINE_H = 44;
const MAX_LINES_PER_CARD = 70;
const MAX_CARDS = 4;
const HEADER_H = 250;
const MAX_PANEL_H = 2600;
const FOOTER_H = 84;

const EMOJI_RE = /((?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[#*0-9]\uFE0F?\u20E3)|(?:\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic}\uFE0F?)*))/gu;
const SEPARATOR_RE = /^[\s━─═▬—–\-_=~•·*┄┈╌]{3,}$/u;
const SMALL_CAPS = { "ᴀ": "A", "ʙ": "B", "ᴄ": "C", "ᴅ": "D", "ᴇ": "E", "ꜰ": "F", "ɢ": "G", "ʜ": "H", "ɪ": "I", "ᴊ": "J", "ᴋ": "K", "ʟ": "L", "ᴍ": "M", "ɴ": "N", "ᴏ": "O", "ᴘ": "P", "ǫ": "Q", "ʀ": "R", "ꜱ": "S", "ᴛ": "T", "ᴜ": "U", "ᴠ": "V", "ᴡ": "W", "ʏ": "Y", "ᴢ": "Z" };

const emojiCache = new Map();
const avatarCache = new Map();

function getSettings() {
	const cfg = (global.GoatBot && global.GoatBot.config && global.GoatBot.config.noelCard) || {};
	return {
		enable: cfg.enable !== false,
		theme: THEMES[cfg.theme] ? cfg.theme : "rouge-or",
		botName: cfg.botName || "KIRUKU BOT",
		style: cfg.style === "normal" ? "normal" : "kiruku"
	};
}

// Écriture Kiruku : 𝗠𝗔𝗝𝗨𝗦𝗖𝗨𝗟𝗘𝗦 en gras, minuscules stylées (ᥲᑲᥴძᥱ…). Réglage : noelCard.style = "kiruku" ou "normal".
const KIRUKU_LOWER = Array.from("ᥲᑲᥴძᥱ𝖿gһіȷkᥣmᥒ᥆⍴𝗊rs𝗍ᥙ᥎ᥕ᥊ᥡz");
function kirukuStyle(text) {
	if (typeof text !== "string" || getSettings().style !== "kiruku") return text;
	// les liens restent intacts pour rester cliquables
	return text.split(/((?:https?:\/\/|www\.)\S+)/).map((part, i) => i % 2 ? part : part.replace(/[A-Za-z]/g, c => {
		const n = c.charCodeAt(0);
		return n < 91 ? String.fromCodePoint(0x1D5D4 + n - 65) : KIRUKU_LOWER[n - 97];
	})).join("");
}

/** Applique l'écriture Kiruku à un message qui part en texte (les @mentions restent valides). */
function styleForm(form) {
	if (getSettings().style !== "kiruku") return form;
	if (typeof form === "string") return kirukuStyle(form);
	if (!form || typeof form !== "object" || typeof form.body !== "string") return form;
	const out = Object.assign({}, form, { body: kirukuStyle(form.body) });
	if (Array.isArray(form.mentions))
		out.mentions = form.mentions.map(m => m && typeof m.tag === "string" ? Object.assign({}, m, { tag: kirukuStyle(m.tag) }) : m);
	return out;
}

/** Fait dessiner tout le texte d'une image avec l'écriture Kiruku. */
function styleCtx(ctx) {
	if (!ctx || ctx.__kiruku || getSettings().style !== "kiruku") return ctx;
	const proto = Object.getPrototypeOf(ctx);
	const desc = Object.getOwnPropertyDescriptor(proto, "font");
	ctx.__kiruku = true;
	for (const fn of ["fillText", "strokeText", "measureText"])
		ctx[fn] = (t, ...args) => proto[fn].call(ctx, kirukuStyle(String(t)), ...args);
	if (desc && desc.set)
		Object.defineProperty(ctx, "font", {
			get: () => desc.get.call(ctx),
			set: v => desc.set.call(ctx, String(v).replace(/px\s.+$/, 'px "NoelRegular", "KirukuStyle", sans-serif'))
		});
	return ctx;
}

/** Rend lisibles les polices "fantaisie" (𝗴𝗿𝗮𝘀, ᴘᴇᴛɪᴛᴇꜱ ᴄᴀᴘꜱ, pleine largeur) et retire les cadres. */
function cleanText(text) {
	return String(text)
		.replace(/\r/g, "")
		.replace(/\t/g, "    ")
		.replace(/[\u{1D400}-\u{1D7FF}\uFF01-\uFF5E\u2460-\u24FF]/gu, c => c.normalize("NFKC"))
		.replace(/[ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡʏᴢ]/g, c => SMALL_CAPS[c] || c)
		.replace(/[╭╮╰╯┌┐└┘├┤┬┴┼│┃║╔╗╚╝╠╣╦╩╬◊◆◇❖]/g, "")
		.replace(/\bST[ _\-]?BOT\b/gi, () => getSettings().botName)
		.replace(/[\u200B\u200C\u2060]/g, "");
}

function tokenize(line) {
	const tokens = [];
	for (const part of line.split(EMOJI_RE)) {
		if (!part) continue;
		EMOJI_RE.lastIndex = 0;
		if (EMOJI_RE.test(part) && !/^[#*0-9]$/.test(part)) {
			tokens.push({ type: "emoji", value: part });
			continue;
		}
		for (const piece of part.split(/(\s+)/)) {
			if (!piece) continue;
			tokens.push({ type: /^\s+$/.test(piece) ? "space" : "text", value: piece });
		}
	}
	EMOJI_RE.lastIndex = 0;
	return tokens;
}

function tokenWidth(ctx, t, size = FONT_SIZE) {
	return t.type === "emoji" ? size * 1.15 : ctx.measureText(t.value).width;
}

function wrapText(ctx, text, maxWidth, size = FONT_SIZE) {
	const out = [];
	for (const raw of text.split("\n")) {
		if (SEPARATOR_RE.test(raw)) { out.push({ separator: true }); continue; }
		if (!raw.trim()) { out.push({ tokens: [] }); continue; }
		let current = [], width = 0;
		const push = () => { out.push({ tokens: current }); current = []; width = 0; };
		for (let t of tokenize(raw)) {
			let w = tokenWidth(ctx, t, size);
			if (t.type === "text" && w > maxWidth) {
				// mot trop long : on le coupe caractère par caractère
				for (const ch of Array.from(t.value)) {
					const cw = ctx.measureText(ch).width;
					if (width + cw > maxWidth) push();
					const last = current[current.length - 1];
					if (last && last.type === "text" && last.glued) last.value += ch;
					else current.push({ type: "text", value: ch, glued: true });
					width += cw;
				}
				continue;
			}
			if (width + w > maxWidth && current.length) {
				push();
				if (t.type === "space") continue;
			}
			current.push(t);
			width += w;
		}
		push();
	}
	while (out.length && !out[out.length - 1].separator && !out[out.length - 1].tokens.length) out.pop();
	return out;
}

function emojiUrl(emoji) {
	let cps = Array.from(emoji).map(c => c.codePointAt(0).toString(16));
	if (!cps.includes("200d")) cps = cps.filter(c => c !== "fe0f");
	return `https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/72x72/${cps.join("-")}.png`;
}

async function loadEmoji(emoji) {
	if (emojiCache.has(emoji)) return emojiCache.get(emoji);
	const p = (async () => {
		try {
			const res = await axios.get(emojiUrl(emoji), { responseType: "arraybuffer", timeout: 5000 });
			return await Canvas.loadImage(Buffer.from(res.data));
		}
		catch (e) { return null; }
	})();
	emojiCache.set(emoji, p);
	return p;
}

async function loadAvatar(userID) {
	if (!userID) return null;
	const cached = avatarCache.get(userID);
	if (cached && Date.now() - cached.time < 10 * 60 * 1000) return cached.img;
	let img = null;
	try {
		const usersData = global.db && global.db.usersData;
		const url = usersData && await usersData.getAvatarUrl(userID);
		if (url) {
			const res = await axios.get(url, { responseType: "arraybuffer", timeout: 8000 });
			img = await Canvas.loadImage(Buffer.from(res.data));
		}
	}
	catch (e) { img = null; }
	avatarCache.set(userID, { img, time: Date.now() });
	if (avatarCache.size > 500) avatarCache.delete(avatarCache.keys().next().value);
	return img;
}

async function loadName(userID) {
	try {
		const usersData = global.db && global.db.usersData;
		const name = usersData && await usersData.getName(userID);
		return name || "Utilisateur";
	}
	catch (e) { return "Utilisateur"; }
}

// petit générateur aléatoire stable (même neige à chaque image)
function rng(seed) {
	return () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

function roundRect(ctx, x, y, w, h, r) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.arcTo(x + w, y, x + w, y + h, r);
	ctx.arcTo(x + w, y + h, x, y + h, r);
	ctx.arcTo(x, y + h, x, y, r);
	ctx.arcTo(x, y, x + w, y, r);
	ctx.closePath();
}

function drawBackground(ctx, H, theme) {
	const g = ctx.createLinearGradient(0, 0, W, H);
	g.addColorStop(0, theme.bg[0]); g.addColorStop(0.5, theme.bg[1]); g.addColorStop(1, theme.bg[2]);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, W, H);

	// halo lumineux derrière l'en-tête
	const halo = ctx.createRadialGradient(170, 150, 10, 170, 150, 420);
	halo.addColorStop(0, "rgba(255,255,255,0.20)"); halo.addColorStop(1, "rgba(255,255,255,0)");
	ctx.fillStyle = halo;
	ctx.fillRect(0, 0, W, Math.min(H, 520));

	// halos de lumière flous (effet bokeh)
	const rb = rng(77);
	for (let i = 0; i < Math.max(6, Math.round(H / 170)); i++) {
		const x = rb() * W, y = rb() * H, r = 70 + rb() * 150;
		const b = ctx.createRadialGradient(x, y, 0, x, y, r);
		b.addColorStop(0, `rgba(255,214,140,${0.05 + rb() * 0.08})`); b.addColorStop(1, "rgba(255,214,140,0)");
		ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
	}
	// reflet diagonal
	const sweep = ctx.createLinearGradient(0, 0, W, H * 0.6);
	sweep.addColorStop(0, "rgba(255,255,255,0.10)"); sweep.addColorStop(0.35, "rgba(255,255,255,0)");
	ctx.fillStyle = sweep; ctx.fillRect(0, 0, W, H);

	// neige
	const rand = rng(2512);
	for (let i = 0; i < Math.round(H / 5); i++) {
		const x = rand() * W, y = rand() * H, r = 1 + rand() * 3.2;
		ctx.fillStyle = `rgba(255,255,255,${0.18 + rand() * 0.5})`;
		ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
	}

	// guirlande lumineuse
	ctx.strokeStyle = "rgba(20,20,20,0.55)";
	ctx.lineWidth = 3;
	ctx.beginPath();
	const bulbs = [];
	const span = 125;
	for (let x = -20; x < W + 20; x += span) {
		ctx.moveTo(x, 0);
		ctx.quadraticCurveTo(x + span / 2, 46, x + span, 0);
		bulbs.push([x + span * 0.25, 18], [x + span * 0.5, 24], [x + span * 0.75, 18]);
	}
	ctx.stroke();
	const colors = ["#FFD24A", "#FF4D4D", "#4DD17A", "#5AB8FF"];
	bulbs.forEach(([x, y], i) => {
		const c = colors[i % colors.length];
		ctx.save();
		ctx.shadowColor = c; ctx.shadowBlur = 18;
		ctx.fillStyle = c;
		ctx.beginPath(); ctx.ellipse(x, y + 9, 7, 10, 0, 0, Math.PI * 2); ctx.fill();
		ctx.restore();
		ctx.fillStyle = "rgba(255,255,255,0.7)";
		ctx.beginPath(); ctx.arc(x - 2, y + 6, 2, 0, Math.PI * 2); ctx.fill();
	});
}

function drawSantaHat(ctx, cx, cy, r) {
	ctx.save();
	ctx.translate(cx - r * 0.42, cy - r * 0.82);
	ctx.rotate(-0.42);
	const s = r / 80;
	ctx.scale(s, s);
	ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
	const g = ctx.createLinearGradient(-50, -90, 60, 10);
	g.addColorStop(0, "#E8232F"); g.addColorStop(1, "#9E0B18");
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.moveTo(-58, 8);
	ctx.quadraticCurveTo(-30, -95, 40, -88);
	ctx.quadraticCurveTo(78, -80, 86, -30);
	ctx.quadraticCurveTo(60, -52, 44, -40);
	ctx.quadraticCurveTo(58, -10, 58, 8);
	ctx.closePath(); ctx.fill();
	ctx.shadowColor = "rgba(0,0,0,0.25)";
	ctx.fillStyle = "#FFFFFF";
	roundRect(ctx, -68, -4, 136, 30, 15); ctx.fill();
	ctx.beginPath(); ctx.arc(88, -24, 17, 0, Math.PI * 2); ctx.fill();
	ctx.restore();
}

function fitText(ctx, text, maxWidth) {
	if (ctx.measureText(text).width <= maxWidth) return text;
	let t = text;
	while (t.length > 1 && ctx.measureText(t + "…").width > maxWidth) t = t.slice(0, -1);
	return t + "…";
}

function drawHeader(ctx, theme, settings, info) {
	const cx = 150, cy = 150, r = 78;
	// anneau
	ctx.save();
	ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
	const ring = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
	ring.addColorStop(0, theme.accentSoft); ring.addColorStop(0.5, theme.accent); ring.addColorStop(1, theme.accentSoft);
	ctx.fillStyle = ring;
	ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.fill();
	ctx.restore();
	// photo de profil
	ctx.save();
	ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
	if (info.avatar) {
		const iw = info.avatar.width, ih = info.avatar.height, side = Math.min(iw, ih);
		ctx.drawImage(info.avatar, (iw - side) / 2, (ih - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
	}
	else {
		ctx.fillStyle = theme.ribbon; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
		ctx.fillStyle = theme.accentSoft;
		ctx.font = '72px "NoelBold", sans-serif';
		ctx.textAlign = "center"; ctx.textBaseline = "middle";
		ctx.fillText((info.name || "?").trim().charAt(0).toUpperCase() || "?", cx, cy + 4);
	}
	ctx.restore();
	drawSantaHat(ctx, cx, cy, r);

	const tx = 270, tw = W - tx - PAD;
	ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
	ctx.fillStyle = theme.sub;
	ctx.font = '24px "NoelSemi", sans-serif';
	ctx.fillText(`${settings.botName}  •  ÉDITION NOËL`, tx, 112);
	ctx.save();
	ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 2;
	ctx.fillStyle = theme.header;
	ctx.font = '48px "NoelBold", sans-serif';
	ctx.fillText(fitText(ctx, cleanText(info.name || "Utilisateur"), tw), tx, 166);
	ctx.restore();
	if (info.command) {
		ctx.font = '24px "NoelRegular", sans-serif';
		const label = fitText(ctx, cleanText(info.command).replace(/\n/g, " "), tw - 36);
		const lw = ctx.measureText(label).width + 36;
		ctx.fillStyle = "rgba(0,0,0,0.28)";
		roundRect(ctx, tx, 186, lw, 42, 21); ctx.fill();
		ctx.fillStyle = theme.accentSoft;
		ctx.fillText(label, tx + 18, 215);
	}
}

/* ------------------------- mise en page "intelligente" ------------------------- */

const KV_RE = /^(.{1,32}?)\s*[:：]\s+(\S.*)$/u;
const NUM_RE = /^(\d{1,3})\s*[.)\]]\s+(\S.*)$/u;
const BULLET_RE = /^(?:[•\-–◦➤»→▸▪●○*✦❯›➜➥⭔]|[-=]>)\s+(\S.*)$/u;

/** Découpe le texte d'une commande en blocs : titre, lignes "nom : valeur", listes, séparateurs... */
function parseBlocks(text) {
	const blocks = [];
	let hasHeading = false;
	for (const rawLine of String(text).replace(/\r/g, "").split("\n")) {
		const isSub = /^[\s│┃|]*[└╰]/.test(rawLine);
		const line = cleanText(rawLine).replace(/^[\s|]+/, "").replace(/\s+$/, "");
		const last = blocks[blocks.length - 1];
		if (!line) { if (last && last.type !== "blank") blocks.push({ type: "blank" }); continue; }
		if (SEPARATOR_RE.test(line)) {
			if (last && last.type !== "separator" && last.type !== "heading") blocks.push({ type: "separator" });
			continue;
		}
		const content = line.replace(/^[─━═\-\s]+/, "").replace(/[─━═\s]+$/, "") || line;
		const letters = content.replace(/[^\p{L}]/gu, "");
		let m;
		if (isSub) blocks.push({ type: "sub", text: content });
		else if (!hasHeading) { blocks.push({ type: "heading", text: content }); hasHeading = true; }
		else if ((m = content.match(NUM_RE))) blocks.push({ type: "list", badge: m[1], text: m[2] });
		else if ((m = content.match(BULLET_RE))) blocks.push({ type: "list", text: m[1] });
		else if ((m = content.match(KV_RE)) && !/https?$/i.test(m[1])) blocks.push({ type: "kv", label: m[1], value: m[2] });
		else if (/[:：]$/.test(content) && content.length <= 44) blocks.push({ type: "section", text: content.replace(/\s*[:：]$/, "") });
		else if (letters.length >= 4 && content.length <= 44 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) blocks.push({ type: "section", text: content });
		else blocks.push({ type: "text", text: content });
	}
	while (blocks.length && ["blank", "separator"].includes(blocks[blocks.length - 1].type)) blocks.pop();
	return blocks;
}

const FONTS = {
	heading: { size: 40, font: "NoelBold", lh: 52 },
	section: { size: 25, font: "NoelBold", lh: 36 },
	label: { size: 26, font: "NoelSemi", lh: 38 },
	value: { size: 27, font: "NoelBold", lh: 38 },
	text: { size: 28, font: "NoelRegular", lh: 41 },
	sub: { size: 24, font: "NoelRegular", lh: 34 }
};
const setFont = (ctx, f) => { ctx.font = `${f.size}px "${f.font}", sans-serif`; };
const lineWidth = (ctx, tokens, size) => tokens.reduce((a, t) => a + tokenWidth(ctx, t, size), 0);
function wrapOne(ctx, text, width, f) {
	setFont(ctx, f);
	return wrapText(ctx, text, width, f.size).filter(l => l.tokens).map(l => l.tokens);
}

/** Calcule la hauteur et les lignes de chaque bloc. */
function measureBlocks(ctx, blocks, width) {
	for (const b of blocks) {
		if (b.type === "blank") b.h = 16;
		else if (b.type === "separator") b.h = 34;
		else if (b.type === "heading") { b.lines = wrapOne(ctx, b.text, width, FONTS.heading); b.h = b.lines.length * FONTS.heading.lh + 30; }
		else if (b.type === "section") { b.lines = wrapOne(ctx, b.text.toUpperCase(), width - 24, FONTS.section); b.h = b.lines.length * FONTS.section.lh + 16; }
		else if (b.type === "sub") { b.lines = wrapOne(ctx, b.text, width - 64, FONTS.sub); b.h = b.lines.length * FONTS.sub.lh + 6; }
		else if (b.type === "list") { b.lines = wrapOne(ctx, b.text, width - 66, FONTS.text); b.h = Math.max(50, b.lines.length * FONTS.text.lh + 8) + 6; }
		else if (b.type === "kv") {
			const inner = width - 48;
			b.labelLines = wrapOne(ctx, b.label, inner, FONTS.label);
			const lw = lineWidth(ctx, b.labelLines[0] || [], FONTS.label.size);
			setFont(ctx, FONTS.value);
			const one = tokenize(b.value);
			const vw = lineWidth(ctx, one, FONTS.value.size);
			if (b.labelLines.length === 1 && lw + vw + 40 <= inner) { b.single = true; b.valueLines = [one]; b.valueW = vw; b.h = 60 + 8; }
			else { b.valueLines = wrapOne(ctx, b.value, inner, FONTS.value); b.h = 16 + b.labelLines.length * FONTS.label.lh + b.valueLines.length * FONTS.value.lh + 14 + 8; }
		}
		else { b.lines = wrapOne(ctx, b.text, width, FONTS.text); b.h = b.lines.length * FONTS.text.lh + 4; }
	}
	return blocks;
}

async function drawTokens(ctx, tokens, x, baseline, f, color) {
	setFont(ctx, f);
	ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
	let cx = x;
	for (const t of tokens) {
		if (t.type === "emoji") {
			const img = await loadEmoji(t.value);
			if (img) ctx.drawImage(img, cx + f.size * 0.05, baseline - f.size * 0.9, f.size * 1.05, f.size * 1.05);
			cx += f.size * 1.15;
		}
		else {
			ctx.fillStyle = color;
			ctx.fillText(t.value, cx, baseline);
			cx += ctx.measureText(t.value).width;
		}
	}
}

async function drawBlocks(ctx, blocks, x, y, width, theme) {
	let n = 0;
	for (const b of blocks) {
		if (b.type === "separator") {
			const g = ctx.createLinearGradient(x, 0, x + width, 0);
			g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, theme.accent); g.addColorStop(1, "rgba(255,255,255,0)");
			ctx.fillStyle = g; ctx.fillRect(x, y + b.h / 2 - 1, width, 2);
		}
		else if (b.type === "heading") {
			let by = y;
			for (const line of b.lines) { await drawTokens(ctx, line, x, by + FONTS.heading.lh - 14, FONTS.heading, theme.ink); by += FONTS.heading.lh; }
			const g = ctx.createLinearGradient(x, 0, x + 110, 0);
			g.addColorStop(0, theme.accent); g.addColorStop(1, theme.accentSoft);
			ctx.fillStyle = g; roundRect(ctx, x, by + 4, 110, 6, 3); ctx.fill();
		}
		else if (b.type === "section") {
			ctx.fillStyle = theme.accent; roundRect(ctx, x, y + 14, 6, b.h - 22, 3); ctx.fill();
			let by = y + 8;
			for (const line of b.lines) { await drawTokens(ctx, line, x + 20, by + FONTS.section.lh - 10, FONTS.section, theme.accentSoft); by += FONTS.section.lh; }
		}
		else if (b.type === "sub") {
			let by = y;
			for (const line of b.lines) { await drawTokens(ctx, line, x + 64, by + FONTS.sub.lh - 9, FONTS.sub, theme.muted); by += FONTS.sub.lh; }
		}
		else if (b.type === "list") {
			const cy = y + 25;
			if (b.badge) {
				const g = ctx.createLinearGradient(x, cy - 21, x + 42, cy + 21);
				g.addColorStop(0, theme.accentSoft); g.addColorStop(1, theme.accent);
				ctx.fillStyle = g; roundRect(ctx, x, cy - 21, 46, 42, 14); ctx.fill();
				ctx.fillStyle = theme.badgeInk; ctx.font = `${b.badge.length > 2 ? 19 : 23}px "NoelBold", sans-serif`;
				ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b.badge, x + 23, cy + 1);
			}
			else {
				ctx.save(); ctx.shadowColor = theme.accent; ctx.shadowBlur = 10; ctx.fillStyle = theme.accent;
				ctx.beginPath(); ctx.arc(x + 23, cy, 6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
			}
			let by = y + 4;
			for (const line of b.lines) { await drawTokens(ctx, line, x + 66, by + FONTS.text.lh - 12, FONTS.text, theme.ink); by += FONTS.text.lh; }
		}
		else if (b.type === "kv") {
			const rh = b.h - 8;
			ctx.fillStyle = n++ % 2 ? "rgba(255,255,255,0.045)" : theme.row;
			roundRect(ctx, x, y, width, rh, 18); ctx.fill();
			ctx.strokeStyle = "rgba(255,255,255,0.09)"; ctx.lineWidth = 1.5; roundRect(ctx, x, y, width, rh, 18); ctx.stroke();
			if (b.single) {
				await drawTokens(ctx, b.labelLines[0], x + 24, y + 40, FONTS.label, theme.accentSoft);
				await drawTokens(ctx, b.valueLines[0], x + width - 24 - b.valueW, y + 40, FONTS.value, theme.ink);
			}
			else {
				let by = y + 12;
				for (const line of b.labelLines) { await drawTokens(ctx, line, x + 24, by + FONTS.label.lh - 11, FONTS.label, theme.accentSoft); by += FONTS.label.lh; }
				for (const line of b.valueLines) { await drawTokens(ctx, line, x + 24, by + FONTS.value.lh - 11, FONTS.value, theme.ink); by += FONTS.value.lh; }
			}
		}
		else if (b.type === "text") {
			let by = y;
			for (const line of b.lines) { await drawTokens(ctx, line, x, by + FONTS.text.lh - 12, FONTS.text, theme.ink); by += FONTS.text.lh; }
		}
		if (b.type !== "kv") n = 0;
		y += b.h;
	}
}

async function renderCard(blocks, info, settings, page, totalPages) {
	const theme = THEMES[settings.theme];
	const bodyH = blocks.reduce((a, b) => a + b.h, 0) + 76;
	const H = HEADER_H + bodyH + FOOTER_H + 20;
	const canvas = Canvas.createCanvas(W, H);
	const ctx = styleCtx(canvas.getContext("2d"));

	drawBackground(ctx, H, theme);
	drawHeader(ctx, theme, settings, info);

	// panneau en verre sombre
	const px = PAD, py = HEADER_H + 10, pw = W - PAD * 2;
	ctx.save();
	ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
	ctx.fillStyle = theme.glass;
	roundRect(ctx, px, py, pw, bodyH, 34); ctx.fill();
	ctx.restore();
	ctx.save();
	roundRect(ctx, px, py, pw, bodyH, 34); ctx.clip();
	const shine = ctx.createLinearGradient(0, py, 0, py + Math.min(bodyH, 260));
	shine.addColorStop(0, "rgba(255,255,255,0.13)"); shine.addColorStop(1, "rgba(255,255,255,0)");
	ctx.fillStyle = shine; ctx.fillRect(px, py, pw, Math.min(bodyH, 260));
	ctx.restore();
	const border = ctx.createLinearGradient(px, py, px + pw, py + bodyH);
	border.addColorStop(0, theme.accentSoft); border.addColorStop(0.35, "rgba(255,255,255,0.18)"); border.addColorStop(1, theme.accent);
	ctx.strokeStyle = border; ctx.lineWidth = 2.5;
	roundRect(ctx, px + 1.5, py + 1.5, pw - 3, bodyH - 3, 33); ctx.stroke();

	await drawBlocks(ctx, blocks, px + 38, py + 38, pw - 76, theme);

	// pied de carte
	const fy = py + bodyH + 54;
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = theme.sub;
	ctx.font = '24px "NoelSemi", sans-serif';
	ctx.textAlign = "left";
	ctx.fillText("Joyeux Noël  ✦  " + settings.botName, PAD + 6, fy);
	ctx.textAlign = "right";
	ctx.font = '22px "NoelRegular", sans-serif';
	ctx.fillText(totalPages > 1 ? `${info.date}   •   ${page}/${totalPages}` : info.date, W - PAD - 6, fy);

	return canvas.toBuffer("image/png");
}

/** Crée une ou plusieurs images à partir d'un texte. Renvoie null si le texte est trop long. */
async function createCards(text, info = {}) {
	const settings = Object.assign(getSettings(), info.settings || {});
	const measure = styleCtx(Canvas.createCanvas(10, 10).getContext("2d"));
	const blocks = measureBlocks(measure, parseBlocks(text), W - PAD * 2 - 76);
	if (!blocks.length) return null;
	const pages = [[]];
	let h = 0;
	for (const b of blocks) {
		if (h + b.h > MAX_PANEL_H && pages[pages.length - 1].length) { pages.push([]); h = 0; }
		if (!pages[pages.length - 1].length && (b.type === "blank" || b.type === "separator")) continue;
		pages[pages.length - 1].push(b); h += b.h;
	}
	if (pages.length > MAX_CARDS) return null;
	const date = info.date || new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
	const buffers = [];
	for (let i = 0; i < pages.length; i++)
		buffers.push(await renderCard(pages[i], Object.assign({}, info, { date }), settings, i + 1, pages.length));
	return buffers;
}

/**
 * Transforme un message à envoyer ("form") en carte de Noël.
 * - les messages qui ont déjà une image, une vidéo, un sticker, etc. ne sont pas touchés
 * - les liens restent en texte sous l'image pour rester cliquables
 * - les mentions (@tag) continuent de notifier les personnes
 * Renvoie { form, cleanup } ; en cas d'erreur, le message d'origine est renvoyé tel quel.
 */
async function toNoelForm(form, event) {
	const untouched = { form, cleanup: () => { } };
	try {
		if (!getSettings().enable || !event) return untouched;
		let text, extra = {};
		if (typeof form === "string") text = form;
		else if (form && typeof form === "object" && typeof form.body === "string") {
			if (form.attachment || form.sticker || form.emoji || form.url || form.location) return untouched;
			text = form.body;
			extra = Object.assign({}, form);
		}
		else return untouched;
		if (!text || text.trim().length < 2) return untouched;

		const userID = event.senderID || event.userID || event.author;
		let [avatar, name] = await Promise.all([loadAvatar(userID), loadName(userID)]);
		if (name === "Utilisateur" && event.noelName) name = event.noelName;
		const buffers = await createCards(text, { avatar, name, command: typeof event.body === "string" ? event.body : "" });
		if (!buffers) return untouched;

		const files = buffers.map((buf, i) => {
			const file = path.join(os.tmpdir(), `kiruku_noel_${Date.now()}_${Math.random().toString(36).slice(2)}_${i}.png`);
			fs.writeFileSync(file, buf);
			return file;
		});
		const bodyParts = [];
		if (Array.isArray(extra.mentions) && extra.mentions.length)
			bodyParts.push(extra.mentions.map(m => m.tag).filter(Boolean).join(" "));
		const links = text.match(/https?:\/\/[^\s]+/g);
		if (links) bodyParts.push([...new Set(links)].join("\n"));

		return {
			form: Object.assign({}, extra, { body: bodyParts.join("\n"), attachment: files.map(f => fs.createReadStream(f)) }),
			cleanup: () => files.forEach(f => fs.unlink(f, () => { }))
		};
	}
	catch (err) {
		return untouched;
	}
}

// dernier message reçu dans chaque discussion : sert à savoir quelle photo afficher
const lastEvents = new Map();
const eventsByMessageID = new Map();

function rememberEvent(event) {
	if (!event || !event.threadID) return;
	let stored = null;
	if ((event.type === "message" || event.type === "message_reply") && event.senderID)
		stored = event;
	else if (event.type === "event") {
		// événements du groupe : la carte montre la personne concernée
		const data = event.logMessageData || {};
		const added = Array.isArray(data.addedParticipants) ? data.addedParticipants[0] : null;
		let userID = event.author, label = "Événement du groupe", name;
		if (event.logMessageType === "log:subscribe" && added) {
			userID = added.userFbId; name = added.fullName; label = "Bienvenue";
		}
		else if (event.logMessageType === "log:unsubscribe" && data.leftParticipantFbId) {
			userID = data.leftParticipantFbId; label = "Au revoir";
		}
		else if (event.logMessageType === "log:thread-name") label = "Nouveau nom du groupe";
		else if (event.logMessageType === "log:user-nickname") { userID = data.participant_id || userID; label = "Nouveau surnom"; }
		else if (event.logMessageType === "log:thread-admins") { userID = data.TARGET_ID || userID; label = "Administrateurs du groupe"; }
		else if (event.logMessageType === "log:thread-icon" || event.logMessageType === "log:thread-color") label = "Nouveau thème du groupe";
		if (!userID) return;
		stored = { threadID: event.threadID, senderID: String(userID), body: label, noelName: name };
	}
	if (!stored) return;
	lastEvents.set(String(event.threadID), stored);
	if (event.messageID) eventsByMessageID.set(event.messageID, stored);
	if (lastEvents.size > 2000) lastEvents.delete(lastEvents.keys().next().value);
	if (eventsByMessageID.size > 2000) eventsByMessageID.delete(eventsByMessageID.keys().next().value);
}

/**
 * Branche les cartes de Noël sur api.sendMessage : toutes les commandes
 * (message.reply, message.send et api.sendMessage) répondent alors en image.
 */
function patchApi(api) {
	if (!api || typeof api.sendMessage !== "function" || api.__noelPatched) return api;
	const send = api.sendMessage.bind(api);
	// tout ce qui part en texte (sans carte, ou si l'image échoue) utilise l'écriture Kiruku
	const original = (form, ...args) => send(styleForm(form), ...args);
	api.__noelPatched = true;
	api.sendMessage = async function (form, threadID, callback, replyTo, ...rest) {
		const replyID = typeof callback === "string" ? callback : replyTo;
		const event = (replyID && eventsByMessageID.get(replyID)) || lastEvents.get(String(threadID));
		const noel = await toNoelForm(form, event);
		if (noel.form === form) return original(form, threadID, callback, replyTo, ...rest);

		const done = () => setTimeout(noel.cleanup, 15000);
		const isSpam = err => { try { return JSON.stringify(err).includes("spam"); } catch (e) { return false; } };
		try {
			if (typeof callback === "function") {
				// si l'image ne part pas, on renvoie le texte normal
				return await original(noel.form, threadID, (err, info) => {
					if (err && !isSpam(err)) return original(form, threadID, callback, replyTo, ...rest);
					callback(err, info);
				}, replyTo, ...rest);
			}
			return await original(noel.form, threadID, callback, replyTo, ...rest);
		}
		catch (err) {
			if (isSpam(err)) throw err;
			return original(form, threadID, callback, replyTo, ...rest);
		}
		finally { done(); }
	};
	return api;
}

module.exports = {
	toNoelForm, createCards, parseBlocks, cleanText, rememberEvent, patchApi, THEMES, kirukuStyle, styleForm, styleCtx,
	// outils partagés avec les jeux (func/noelGames.js)
	Canvas, getSettings, loadAvatar, loadName, wrapText, roundRect, drawBackground, drawSantaHat, fitText, rng
};
