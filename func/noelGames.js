/**
 * 🎄 KIRUKU BOT - Outils d'image pour les jeux de Noël
 * Décors dessinés (forêt, village, atelier, grotte, ciel, lac, repaire du Grinch)
 * et cartes de jeu avec la photo de profil du joueur.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const noel = require("./noelCard.js");
const { Canvas, roundRect, drawBackground, drawSantaHat, fitText, wrapText, rng, THEMES } = noel;

const W = 1000;
const GOLD = "#D4AF37";
const GOLD_SOFT = "#F3DFA0";

/* ------------------------------ petits dessins ------------------------------ */

function pine(ctx, x, base, h, tone = 0) {
	const w = h * 0.52;
	ctx.fillStyle = "#4a2f1c";
	ctx.fillRect(x - h * 0.035, base - h * 0.12, h * 0.07, h * 0.14);
	const greens = ["#0f3d2e", "#14503a", "#0b3024"];
	for (let i = 0; i < 3; i++) {
		const top = base - h + i * h * 0.24;
		const bottom = base - h * 0.1 - (2 - i) * h * 0.22;
		const half = w * (0.36 + i * 0.16);
		ctx.fillStyle = greens[(i + tone) % 3];
		ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + half, bottom); ctx.lineTo(x - half, bottom); ctx.closePath(); ctx.fill();
		// neige sur les branches
		ctx.fillStyle = "rgba(255,255,255,0.88)";
		ctx.beginPath(); ctx.moveTo(x, top);
		ctx.lineTo(x + half * 0.42, top + (bottom - top) * 0.42);
		ctx.lineTo(x + half * 0.16, top + (bottom - top) * 0.34);
		ctx.lineTo(x, top + (bottom - top) * 0.5);
		ctx.lineTo(x - half * 0.2, top + (bottom - top) * 0.34);
		ctx.lineTo(x - half * 0.42, top + (bottom - top) * 0.42);
		ctx.closePath(); ctx.fill();
	}
}

function gift(ctx, x, y, s, color = "#C8102E", ribbon = GOLD) {
	ctx.save();
	ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = s * 0.12; ctx.shadowOffsetY = s * 0.05;
	ctx.fillStyle = color;
	roundRect(ctx, x - s / 2, y - s * 0.32, s, s * 0.74, s * 0.06); ctx.fill();
	roundRect(ctx, x - s * 0.56, y - s * 0.5, s * 1.12, s * 0.24, s * 0.05); ctx.fill();
	ctx.restore();
	ctx.fillStyle = "rgba(255,255,255,0.12)";
	ctx.fillRect(x - s / 2, y - s * 0.26, s * 0.22, s * 0.68);
	ctx.fillStyle = ribbon;
	ctx.fillRect(x - s * 0.08, y - s * 0.5, s * 0.16, s * 0.92);
	ctx.beginPath(); ctx.ellipse(x - s * 0.17, y - s * 0.58, s * 0.17, s * 0.1, -0.5, 0, Math.PI * 2); ctx.fill();
	ctx.beginPath(); ctx.ellipse(x + s * 0.17, y - s * 0.58, s * 0.17, s * 0.1, 0.5, 0, Math.PI * 2); ctx.fill();
}

function heart(ctx, x, y, s, color = "#E8232F") {
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.moveTo(x, y + s * 0.42);
	ctx.bezierCurveTo(x - s * 0.75, y - s * 0.05, x - s * 0.42, y - s * 0.62, x, y - s * 0.22);
	ctx.bezierCurveTo(x + s * 0.42, y - s * 0.62, x + s * 0.75, y - s * 0.05, x, y + s * 0.42);
	ctx.fill();
}

function star(ctx, x, y, s, color = "#FFD24A") {
	ctx.save();
	ctx.shadowColor = color; ctx.shadowBlur = s * 0.5;
	ctx.fillStyle = color;
	ctx.beginPath();
	for (let i = 0; i < 10; i++) {
		const r = i % 2 ? s * 0.22 : s * 0.5;
		const a = -Math.PI / 2 + i * Math.PI / 5;
		ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
	}
	ctx.closePath(); ctx.fill();
	ctx.restore();
}

function grinch(ctx, x, y, s) {
	ctx.save();
	ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = s * 0.12;
	ctx.fillStyle = "#6BBF3A";
	ctx.beginPath(); ctx.ellipse(x, y + s * 0.04, s * 0.4, s * 0.44, 0, 0, Math.PI * 2); ctx.fill();
	ctx.restore();
	// bonnet
	ctx.fillStyle = "#C8102E";
	ctx.beginPath(); ctx.moveTo(x - s * 0.36, y - s * 0.2); ctx.quadraticCurveTo(x, y - s * 0.78, x + s * 0.42, y - s * 0.36); ctx.quadraticCurveTo(x + s * 0.2, y - s * 0.34, x + s * 0.36, y - s * 0.2); ctx.closePath(); ctx.fill();
	ctx.fillStyle = "#fff";
	roundRect(ctx, x - s * 0.42, y - s * 0.27, s * 0.84, s * 0.14, s * 0.07); ctx.fill();
	ctx.beginPath(); ctx.arc(x + s * 0.43, y - s * 0.36, s * 0.08, 0, Math.PI * 2); ctx.fill();
	// yeux méchants
	ctx.fillStyle = "#FFE14D";
	ctx.beginPath(); ctx.ellipse(x - s * 0.15, y + s * 0.02, s * 0.1, s * 0.065, 0.35, 0, Math.PI * 2); ctx.fill();
	ctx.beginPath(); ctx.ellipse(x + s * 0.15, y + s * 0.02, s * 0.1, s * 0.065, -0.35, 0, Math.PI * 2); ctx.fill();
	ctx.fillStyle = "#7A0A14";
	ctx.beginPath(); ctx.arc(x - s * 0.14, y + s * 0.03, s * 0.03, 0, Math.PI * 2); ctx.fill();
	ctx.beginPath(); ctx.arc(x + s * 0.14, y + s * 0.03, s * 0.03, 0, Math.PI * 2); ctx.fill();
	// sourire
	ctx.strokeStyle = "#1f4d12"; ctx.lineWidth = s * 0.04; ctx.lineCap = "round";
	ctx.beginPath(); ctx.moveTo(x - s * 0.22, y + s * 0.2); ctx.quadraticCurveTo(x, y + s * 0.36, x + s * 0.24, y + s * 0.16); ctx.stroke();
}

function house(ctx, x, base, w, h, color, rand) {
	ctx.fillStyle = color;
	ctx.fillRect(x, base - h, w, h);
	ctx.fillStyle = "#3b2418";
	ctx.beginPath(); ctx.moveTo(x - w * 0.1, base - h); ctx.lineTo(x + w / 2, base - h - w * 0.5); ctx.lineTo(x + w * 1.1, base - h); ctx.closePath(); ctx.fill();
	ctx.fillStyle = "#fff";
	ctx.beginPath(); ctx.moveTo(x - w * 0.12, base - h + 3); ctx.lineTo(x + w / 2, base - h - w * 0.54); ctx.lineTo(x + w * 1.12, base - h + 3);
	ctx.lineTo(x + w * 0.98, base - h - w * 0.04); ctx.lineTo(x + w / 2, base - h - w * 0.4); ctx.lineTo(x + w * 0.02, base - h - w * 0.04); ctx.closePath(); ctx.fill();
	// fenêtres éclairées
	for (let i = 0; i < 2; i++) {
		const wx = x + w * (0.16 + i * 0.46), wy = base - h * 0.72;
		ctx.save(); ctx.shadowColor = "#FFD24A"; ctx.shadowBlur = 16;
		ctx.fillStyle = rand() > 0.25 ? "#FFD772" : "#8a6a3a";
		ctx.fillRect(wx, wy, w * 0.22, h * 0.26); ctx.restore();
	}
	ctx.fillStyle = "#4a2f1c";
	ctx.fillRect(x + w * 0.4, base - h * 0.34, w * 0.2, h * 0.34);
}

function mountains(ctx, w, base, height, color, rand, snow = true) {
	let x = -60;
	while (x < w + 60) {
		const mw = 180 + rand() * 200, mh = height * (0.6 + rand() * 0.4);
		ctx.fillStyle = color;
		ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + mw / 2, base - mh); ctx.lineTo(x + mw, base); ctx.closePath(); ctx.fill();
		if (snow) {
			ctx.fillStyle = "rgba(255,255,255,0.85)";
			ctx.beginPath(); ctx.moveTo(x + mw / 2, base - mh);
			ctx.lineTo(x + mw * 0.62, base - mh * 0.72); ctx.lineTo(x + mw * 0.54, base - mh * 0.78);
			ctx.lineTo(x + mw * 0.48, base - mh * 0.68); ctx.lineTo(x + mw * 0.38, base - mh * 0.72); ctx.closePath(); ctx.fill();
		}
		x += mw * 0.62;
	}
}

function sky(ctx, w, h, colors, rand, starCount = 90) {
	const g = ctx.createLinearGradient(0, 0, 0, h);
	colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
	ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
	for (let i = 0; i < starCount; i++) {
		ctx.fillStyle = `rgba(255,255,255,${0.3 + rand() * 0.7})`;
		ctx.beginPath(); ctx.arc(rand() * w, rand() * h * 0.7, 0.6 + rand() * 1.6, 0, Math.PI * 2); ctx.fill();
	}
}

function moon(ctx, x, y, r) {
	const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 3);
	g.addColorStop(0, "rgba(255,244,214,0.45)"); g.addColorStop(1, "rgba(255,244,214,0)");
	ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, Math.PI * 2); ctx.fill();
	ctx.fillStyle = "#FFF4D6"; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
	ctx.fillStyle = "rgba(200,180,140,0.35)";
	ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2); ctx.fill();
	ctx.beginPath(); ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.13, 0, Math.PI * 2); ctx.fill();
}

function aurora(ctx, w, h, rand) {
	const colors = ["rgba(90,255,170,0.30)", "rgba(110,200,255,0.26)", "rgba(190,130,255,0.20)"];
	colors.forEach((c, i) => {
		const g = ctx.createLinearGradient(0, h * 0.05, 0, h * 0.6);
		g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, c); g.addColorStop(1, "rgba(0,0,0,0)");
		ctx.fillStyle = g;
		ctx.beginPath(); ctx.moveTo(0, h * (0.2 + i * 0.07));
		for (let x = 0; x <= w; x += 40) ctx.lineTo(x, h * (0.18 + i * 0.07) + Math.sin(x / 110 + i * 2 + rand()) * 26);
		ctx.lineTo(w, h * 0.62); ctx.lineTo(0, h * 0.62); ctx.closePath(); ctx.fill();
	});
}

function snowGround(ctx, w, h, top, color = "#F4F8FF") {
	ctx.fillStyle = color;
	ctx.beginPath(); ctx.moveTo(0, top + 14);
	ctx.bezierCurveTo(w * 0.25, top - 22, w * 0.5, top + 30, w * 0.75, top - 6);
	ctx.quadraticCurveTo(w * 0.9, top - 18, w, top + 10);
	ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
	const g = ctx.createLinearGradient(0, top, 0, h);
	g.addColorStop(0, "rgba(120,160,220,0)"); g.addColorStop(1, "rgba(120,160,220,0.35)");
	ctx.fillStyle = g; ctx.fillRect(0, top - 20, w, h - top + 20);
}

function snowfall(ctx, w, h, rand, n = 70) {
	for (let i = 0; i < n; i++) {
		ctx.fillStyle = `rgba(255,255,255,${0.35 + rand() * 0.55})`;
		ctx.beginPath(); ctx.arc(rand() * w, rand() * h, 1 + rand() * 2.6, 0, Math.PI * 2); ctx.fill();
	}
}

function sleigh(ctx, x, y, s) {
	ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.12);
	ctx.fillStyle = "#1a0d12"; ctx.strokeStyle = "#1a0d12"; ctx.lineWidth = 3; ctx.lineCap = "round";
	// rennes
	for (let i = 0; i < 3; i++) {
		const rx = 80 + i * 62, ry = -8 - i * 9;
		ctx.beginPath(); ctx.ellipse(rx, ry, 22, 9, -0.1, 0, Math.PI * 2); ctx.fill();
		ctx.beginPath(); ctx.ellipse(rx + 24, ry - 12, 8, 6, -0.5, 0, Math.PI * 2); ctx.fill();
		ctx.beginPath();
		ctx.moveTo(rx - 14, ry + 5); ctx.lineTo(rx - 24, ry + 22); ctx.moveTo(rx + 12, ry + 5); ctx.lineTo(rx + 24, ry + 20);
		ctx.moveTo(rx + 26, ry - 17); ctx.lineTo(rx + 24, ry - 30); ctx.moveTo(rx + 25, ry - 24); ctx.lineTo(rx + 32, ry - 30);
		ctx.stroke();
	}
	ctx.beginPath(); ctx.moveTo(30, -8); ctx.lineTo(226, -34); ctx.stroke();
	// traîneau
	ctx.beginPath(); ctx.moveTo(-52, -22); ctx.quadraticCurveTo(-58, 12, -20, 14); ctx.lineTo(30, 14); ctx.quadraticCurveTo(44, 10, 40, -10); ctx.lineTo(8, -8); ctx.lineTo(4, -24); ctx.closePath(); ctx.fill();
	ctx.beginPath(); ctx.arc(-18, -26, 13, 0, Math.PI * 2); ctx.fill();          // sac
	ctx.beginPath(); ctx.arc(14, -30, 8, 0, Math.PI * 2); ctx.fill();            // Père Noël
	ctx.beginPath(); ctx.moveTo(-58, 24); ctx.lineTo(44, 24); ctx.quadraticCurveTo(58, 22, 54, 10); ctx.stroke();
	ctx.restore();
}

/* --------------------------------- décors --------------------------------- */

const SCENES = {
	foret(ctx, w, h, rand) {
		sky(ctx, w, h, ["#06122b", "#12305c", "#2b5a8c"], rand);
		moon(ctx, w * 0.82, h * 0.2, 38);
		mountains(ctx, w, h * 0.72, h * 0.34, "#1c3558", rand);
		for (let i = 0; i < 14; i++) pine(ctx, rand() * w, h * 0.74 + rand() * 10, 90 + rand() * 50, i);
		snowGround(ctx, w, h, h * 0.74);
		for (let i = 0; i < 7; i++) pine(ctx, 40 + i * (w / 6.5) + rand() * 40, h * 0.9 + rand() * 30, 170 + rand() * 90, i);
		snowfall(ctx, w, h, rand);
	},
	village(ctx, w, h, rand) {
		sky(ctx, w, h, ["#0b1437", "#2a2f6e", "#6b4a8a"], rand);
		moon(ctx, w * 0.14, h * 0.2, 34);
		mountains(ctx, w, h * 0.74, h * 0.3, "#27305f", rand);
		snowGround(ctx, w, h, h * 0.72);
		const colors = ["#8c3b2e", "#a5633a", "#6e4a3a", "#93452f", "#7a5236"];
		for (let i = 0; i < 5; i++) house(ctx, 30 + i * 178 + rand() * 20, h * 0.82 + rand() * 12, 120 + rand() * 20, 90 + rand() * 30, colors[i], rand);
		// grand sapin décoré
		pine(ctx, w * 0.52, h * 0.97, 250, 0);
		const bulbs = ["#FFD24A", "#FF4D4D", "#5AB8FF", "#FF8AD8"];
		for (let i = 0; i < 16; i++) {
			const t = rand(), yy = h * 0.97 - 40 - t * 180, spread = (1 - t) * 54;
			ctx.save(); ctx.shadowColor = bulbs[i % 4]; ctx.shadowBlur = 12; ctx.fillStyle = bulbs[i % 4];
			ctx.beginPath(); ctx.arc(w * 0.52 + (rand() - 0.5) * 2 * spread, yy, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
		}
		star(ctx, w * 0.52, h * 0.97 - 252, 36);
		snowfall(ctx, w, h, rand);
	},
	atelier(ctx, w, h, rand) {
		const g = ctx.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, "#5a2f1b"); g.addColorStop(1, "#8a4a26");
		ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
		for (let x = 0; x < w; x += 70) { ctx.fillStyle = "rgba(0,0,0,0.10)"; ctx.fillRect(x, 0, 3, h * 0.72); }
		// lumière chaude
		const glow = ctx.createRadialGradient(w * 0.5, h * 0.15, 10, w * 0.5, h * 0.15, w * 0.6);
		glow.addColorStop(0, "rgba(255,210,120,0.55)"); glow.addColorStop(1, "rgba(255,210,120,0)");
		ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
		// fenêtre
		ctx.fillStyle = "#3b2418"; roundRect(ctx, w * 0.06, h * 0.12, 190, 170, 12); ctx.fill();
		ctx.fillStyle = "#12305c"; ctx.fillRect(w * 0.06 + 12, h * 0.12 + 12, 166, 146);
		ctx.save(); ctx.beginPath(); ctx.rect(w * 0.06 + 12, h * 0.12 + 12, 166, 146); ctx.clip();
		ctx.translate(w * 0.06 + 12, h * 0.12 + 12); snowfall(ctx, 166, 146, rand, 28); pine(ctx, 120, 160, 110, 1); ctx.restore();
		ctx.fillStyle = "#3b2418"; ctx.fillRect(w * 0.06 + 91, h * 0.12, 8, 170); ctx.fillRect(w * 0.06, h * 0.12 + 81, 190, 8);
		// étagères de cadeaux
		const colors = ["#C8102E", "#1f7a4d", "#2a62c9", "#b5179e", "#e07a1f"];
		for (let s = 0; s < 2; s++) {
			const sy = h * (0.3 + s * 0.24);
			ctx.fillStyle = "#3b2418"; ctx.fillRect(w * 0.36, sy, w * 0.58, 12);
			for (let i = 0; i < 7; i++) gift(ctx, w * 0.4 + i * 76, sy - 24, 44 + rand() * 12, colors[(i + s) % 5]);
		}
		// sol et établi
		ctx.fillStyle = "#3d2414"; ctx.fillRect(0, h * 0.74, w, h * 0.26);
		for (let x = -40; x < w; x += 120) { ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(x, h * 0.74, 60, h * 0.26); }
		ctx.fillStyle = "#6e4022"; roundRect(ctx, w * 0.3, h * 0.7, w * 0.5, 26, 6); ctx.fill();
		ctx.fillRect(w * 0.33, h * 0.72, 18, h * 0.24); ctx.fillRect(w * 0.76, h * 0.72, 18, h * 0.24);
		gift(ctx, w * 0.45, h * 0.66, 70, "#C8102E"); gift(ctx, w * 0.58, h * 0.665, 56, "#1f7a4d"); gift(ctx, w * 0.69, h * 0.655, 78, "#2a62c9", "#fff");
	},
	grotte(ctx, w, h, rand) {
		const g = ctx.createRadialGradient(w * 0.5, h * 0.55, 30, w * 0.5, h * 0.55, w * 0.7);
		g.addColorStop(0, "#27507a"); g.addColorStop(0.6, "#10233f"); g.addColorStop(1, "#050a16");
		ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
		for (let i = 0; i < 16; i++) {       // stalactites
			const x = rand() * w, ww = 30 + rand() * 60, hh = 60 + rand() * 150;
			ctx.fillStyle = i % 2 ? "#0b1830" : "#132a4b";
			ctx.beginPath(); ctx.moveTo(x - ww / 2, 0); ctx.lineTo(x, hh); ctx.lineTo(x + ww / 2, 0); ctx.closePath(); ctx.fill();
		}
		ctx.fillStyle = "#0b1830";
		ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.7); ctx.quadraticCurveTo(w * 0.3, h * 0.9, w * 0.5, h * 0.8); ctx.quadraticCurveTo(w * 0.8, h * 0.7, w, h * 0.82); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
		const crystals = ["#7ee8ff", "#b69cff", "#7dffb8"];
		for (let i = 0; i < 12; i++) {       // cristaux lumineux
			const x = 40 + rand() * (w - 80), y = h * (0.78 + rand() * 0.18), s = 26 + rand() * 46, c = crystals[i % 3];
			ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 26; ctx.fillStyle = c; ctx.globalAlpha = 0.85;
			ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.3, y); ctx.lineTo(x, y + s * 0.16); ctx.lineTo(x - s * 0.3, y); ctx.closePath(); ctx.fill(); ctx.restore();
		}
		gift(ctx, w * 0.5, h * 0.7, 74, "#C8102E");
	},
	ciel(ctx, w, h, rand) {
		sky(ctx, w, h, ["#030a1f", "#0f2757", "#3a4f9a"], rand, 160);
		moon(ctx, w * 0.72, h * 0.34, 82);
		for (let i = 0; i < 7; i++) {        // nuages
			const x = rand() * w, y = h * (0.55 + rand() * 0.3), s = 60 + rand() * 70;
			ctx.fillStyle = "rgba(210,225,255,0.22)";
			for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + k * s * 0.5, y + Math.sin(k) * 8, s * 0.6, s * 0.28, 0, 0, Math.PI * 2); ctx.fill(); }
		}
		sleigh(ctx, w * 0.36, h * 0.42, 1.25);
		mountains(ctx, w, h * 1.02, h * 0.2, "#0b1830", rand);
		for (let i = 0; i < 22; i++) { ctx.fillStyle = "#FFD772"; ctx.fillRect(rand() * w, h * (0.93 + rand() * 0.06), 4, 4); }
	},
	lac(ctx, w, h, rand) {
		sky(ctx, w, h, ["#041226", "#0d3350", "#1f6a78"], rand);
		aurora(ctx, w, h, rand);
		mountains(ctx, w, h * 0.66, h * 0.36, "#143352", rand);
		snowGround(ctx, w, h, h * 0.66);
		const g = ctx.createLinearGradient(0, h * 0.7, 0, h);
		g.addColorStop(0, "#9fd8e8"); g.addColorStop(1, "#4d8fb5");
		ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.88, w * 0.44, h * 0.16, 0, 0, Math.PI * 2); ctx.fill();
		ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2;
		for (let i = 0; i < 9; i++) { const x = w * 0.2 + rand() * w * 0.6, y = h * (0.8 + rand() * 0.16); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30 + rand() * 60, y + (rand() - 0.5) * 16); ctx.stroke(); }
		pine(ctx, w * 0.06, h * 0.9, 220, 0); pine(ctx, w * 0.94, h * 0.92, 240, 1); pine(ctx, w * 0.16, h * 0.8, 130, 2);
		snowfall(ctx, w, h, rand, 40);
	},
	grinch(ctx, w, h, rand) {
		sky(ctx, w, h, ["#06140a", "#123a1c", "#3d6b2a"], rand, 60);
		const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.42, w * 0.45);
		glow.addColorStop(0, "rgba(160,255,90,0.5)"); glow.addColorStop(1, "rgba(160,255,90,0)");
		ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = "#0c1f10";            // montagne tordue
		ctx.beginPath(); ctx.moveTo(w * 0.1, h); ctx.quadraticCurveTo(w * 0.36, h * 0.6, w * 0.44, h * 0.3);
		ctx.quadraticCurveTo(w * 0.5, h * 0.02, w * 0.6, h * 0.16); ctx.quadraticCurveTo(w * 0.52, h * 0.2, w * 0.58, h * 0.36);
		ctx.quadraticCurveTo(w * 0.68, h * 0.66, w * 0.92, h); ctx.closePath(); ctx.fill();
		ctx.fillStyle = "#b8ff6a"; ctx.save(); ctx.shadowColor = "#b8ff6a"; ctx.shadowBlur = 30;
		ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.62, 46, 62, 0, Math.PI, 0); ctx.lineTo(w * 0.5 + 46, h * 0.72); ctx.lineTo(w * 0.5 - 46, h * 0.72); ctx.closePath(); ctx.fill(); ctx.restore();
		grinch(ctx, w * 0.5, h * 0.62, 84);
		snowGround(ctx, w, h, h * 0.88, "#dfeee0");
		for (let i = 0; i < 6; i++) gift(ctx, w * 0.2 + i * 120 + rand() * 30, h * 0.9, 40 + rand() * 20, ["#C8102E", "#2a62c9", "#b5179e"][i % 3]);
		snowfall(ctx, w, h, rand, 40);
	}
};

function drawScene(ctx, type, x, y, w, h, radius = 26) {
	ctx.save();
	roundRect(ctx, x, y, w, h, radius); ctx.clip();
	ctx.translate(x, y);
	const seed = Array.from(type).reduce((a, c) => a + c.charCodeAt(0), 7) * 97;
	(SCENES[type] || SCENES.foret)(ctx, w, h, rng(seed));
	const shade = ctx.createLinearGradient(0, h * 0.55, 0, h);
	shade.addColorStop(0, "rgba(0,0,0,0)"); shade.addColorStop(1, "rgba(0,0,0,0.55)");
	ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
	ctx.restore();
	ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
	roundRect(ctx, x, y, w, h, radius); ctx.stroke();
}

/* ---------------------------- éléments de carte ---------------------------- */

function drawAvatar(ctx, avatar, name, cx, cy, r) {
	ctx.save();
	ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
	ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fill();
	ctx.restore();
	ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
	if (avatar) {
		const side = Math.min(avatar.width, avatar.height);
		ctx.drawImage(avatar, (avatar.width - side) / 2, (avatar.height - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
	}
	else {
		ctx.fillStyle = "#8E0F1C"; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
		ctx.fillStyle = GOLD_SOFT; ctx.font = `${r}px "NoelBold", sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
		ctx.fillText((name || "?").trim().charAt(0).toUpperCase() || "?", cx, cy + 2);
	}
	ctx.restore();
	drawSantaHat(ctx, cx, cy, r);
}

/** Petites pastilles "vies / cadeaux / magie" dessinées (sans émoji). */
function drawStats(ctx, stats, rightX, y) {
	const icons = { vies: heart, cadeaux: (c, x, yy, s) => gift(c, x, yy + s * 0.12, s * 0.8), magie: star };
	let x = rightX;
	ctx.font = '26px "NoelBold", sans-serif'; ctx.textBaseline = "middle";
	for (const key of ["magie", "cadeaux", "vies"]) {
		if (stats[key] === undefined) continue;
		const label = String(stats[key]);
		const w = ctx.measureText(label).width + 74;
		x -= w;
		ctx.fillStyle = "rgba(0,0,0,0.55)"; roundRect(ctx, x, y, w, 48, 24); ctx.fill();
		ctx.strokeStyle = "rgba(212,175,55,0.8)"; ctx.lineWidth = 2; roundRect(ctx, x, y, w, 48, 24); ctx.stroke();
		icons[key](ctx, x + 28, y + 24, 30);
		ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.fillText(label, x + 52, y + 25);
		x -= 12;
	}
}

function drawParagraph(ctx, text, x, y, width, size, color, font = "NoelRegular") {
	ctx.font = `${size}px "${font}", sans-serif`;
	ctx.fillStyle = color; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
	const lines = wrapText(ctx, noel.cleanText(text), width, size);
	const lh = Math.round(size * 1.42);
	for (const line of lines) {
		if (line.tokens) ctx.fillText(line.tokens.map(t => t.value).join(""), x, y + lh - size * 0.36);
		y += lh;
	}
	return y;
}

function measureParagraph(text, width, size, font = "NoelRegular") {
	const ctx = noelCard.styleCtx ? noelCard.styleCtx(Canvas.createCanvas(10, 10).getContext("2d")) : Canvas.createCanvas(10, 10).getContext("2d");
	ctx.font = `${size}px "${font}", sans-serif`;
	return wrapText(ctx, noel.cleanText(text), width, size).length * Math.round(size * 1.42);
}

/**
 * Carte d'aventure : décor, photo du joueur, compteurs, texte et choix numérotés.
 * opts = { scene, chapter, title, result, text, choices, hint, avatar, name, stats, botName }
 */
function renderStoryCard(opts) {
	const theme = THEMES["rouge-or"];
	const innerW = W - 88 - 72;
	const sceneH = 400;
	let bodyH = 36;
	if (opts.result) bodyH += measureParagraph(opts.result, innerW - 40, 26, "NoelSemi") + 44;
	bodyH += measureParagraph(opts.text, innerW, 29) + 16;
	const choices = opts.choices || [];
	const choiceHeights = choices.map(c => Math.max(64, measureParagraph(c, innerW - 86, 27, "NoelSemi") + 26));
	bodyH += choiceHeights.reduce((a, b) => a + b + 14, 0) + 20;
	const H = 70 + sceneH + 110 + bodyH + 96;

	const canvas = Canvas.createCanvas(W, H);
	const ctx = canvas.getContext("2d");
	if (noelCard.styleCtx) noelCard.styleCtx(ctx);
	drawBackground(ctx, H, theme);
	drawScene(ctx, opts.scene, 44, 70, W - 88, sceneH);

	// joueur + compteurs sur le décor
	drawAvatar(ctx, opts.avatar, opts.name, 124, 70 + sceneH - 78, 50);
	ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
	ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 8;
	ctx.fillStyle = "#fff"; ctx.font = '32px "NoelBold", sans-serif';
	ctx.fillText(fitText(ctx, noel.cleanText(opts.name || "Joueur"), 480), 204, 70 + sceneH - 78);
	ctx.fillStyle = GOLD_SOFT; ctx.font = '22px "NoelSemi", sans-serif';
	ctx.fillText(opts.chapter || "", 204, 70 + sceneH - 46);
	ctx.restore();
	if (opts.stats) drawStats(ctx, opts.stats, W - 44 - 20, 70 + 20);

	// titre
	let y = 70 + sceneH + 62;
	ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 8;
	ctx.fillStyle = "#fff"; ctx.font = '44px "NoelBold", sans-serif'; ctx.textAlign = "left";
	ctx.fillText(fitText(ctx, opts.title, W - 100), 50, y);
	ctx.restore();
	y += 34;

	// panneau
	ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
	ctx.fillStyle = theme.panel; roundRect(ctx, 44, y, W - 88, bodyH, 28); ctx.fill(); ctx.restore();
	ctx.strokeStyle = GOLD; ctx.lineWidth = 3; roundRect(ctx, 52, y + 8, W - 104, bodyH - 16, 22); ctx.stroke();

	let ty = y + 30; const tx = 80;
	if (opts.result) {
		const rh = measureParagraph(opts.result, innerW - 40, 26, "NoelSemi") + 24;
		ctx.fillStyle = "rgba(212,175,55,0.22)"; roundRect(ctx, tx, ty, innerW, rh, 16); ctx.fill();
		ctx.fillStyle = GOLD; ctx.fillRect(tx, ty + 10, 6, rh - 20);
		drawParagraph(ctx, opts.result, tx + 22, ty + 10, innerW - 40, 26, "#5a3d08", "NoelSemi");
		ty += rh + 20;
	}
	ty = drawParagraph(ctx, opts.text, tx, ty, innerW, 29, theme.text) + 20;
	choices.forEach((c, i) => {
		const ch = choiceHeights[i];
		ctx.fillStyle = "#fff"; roundRect(ctx, tx, ty, innerW, ch, 18); ctx.fill();
		ctx.strokeStyle = "rgba(142,15,28,0.35)"; ctx.lineWidth = 2; roundRect(ctx, tx, ty, innerW, ch, 18); ctx.stroke();
		ctx.fillStyle = "#B3001B"; ctx.beginPath(); ctx.arc(tx + 38, ty + ch / 2, 22, 0, Math.PI * 2); ctx.fill();
		ctx.fillStyle = "#fff"; ctx.font = '26px "NoelBold", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
		ctx.fillText(String(i + 1), tx + 38, ty + ch / 2 + 1);
		drawParagraph(ctx, c, tx + 74, ty + 13, innerW - 86, 27, theme.text, "NoelSemi");
		ty += ch + 14;
	});

	drawFooter(ctx, H, opts.hint, opts.botName);
	return canvas.toBuffer("image/png");
}

function drawFooter(ctx, H, hint, botName) {
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = GOLD_SOFT; ctx.font = '24px "NoelSemi", sans-serif'; ctx.textAlign = "left";
	ctx.fillText(fitText(ctx, hint || "", W - 330), 50, H - 40);
	ctx.textAlign = "right"; ctx.font = '22px "NoelRegular", sans-serif';
	ctx.fillText(botName || noel.getSettings().botName, W - 50, H - 40);
}

/** Envoie une image en réponse au joueur et renvoie les infos du message. */
async function replyImage(message, buffer, body = "") {
	const file = path.join(os.tmpdir(), `kiruku_jeu_${Date.now()}_${Math.random().toString(36).slice(2)}.png`);
	fs.writeFileSync(file, buffer);
	try {
		return await message.reply({ body, attachment: fs.createReadStream(file) });
	}
	finally {
		setTimeout(() => fs.unlink(file, () => { }), 15000);
	}
}

module.exports = {
	W, GOLD, GOLD_SOFT, Canvas, THEMES,
	drawScene, drawAvatar, drawStats, drawParagraph, measureParagraph, drawFooter, renderStoryCard, replyImage,
	gift, heart, star, grinch, pine, roundRect, drawBackground, fitText,
	loadAvatar: noel.loadAvatar, loadName: noel.loadName, getSettings: noel.getSettings
};
