// Essai rapide des jeux de Noël : node func/noelGames.test.js
const assert = require("assert");
const quest = require("../scripts/cmds/noelquest.js")._test;
const hunt = require("../scripts/cmds/cadeaux.js")._test;

// --- La Grande Quête de Noël ---
{
	const state = quest.newGame();
	assert.strictEqual(quest.totalSteps(state), 12, "une aventure fait 12 étapes");
	assert.deepStrictEqual(state.stats, { vies: 3, cadeaux: 0, magie: 1 });
	assert.strictEqual(new Set(state.order).size, state.order.length, "pas deux fois le même chapitre");
	for (const ch of [quest.INTRO, ...quest.CHAPTERS, quest.FINAL]) assert.strictEqual(ch.choices.length, 3, ch.title);

	// un choix qui coûte de la magie est refusé sans magie
	const poor = quest.newGame(); poor.step = 1; poor.stats.magie = 0;
	poor.order[0] = quest.CHAPTERS.findIndex(c => c.title === "Le lac gelé");
	assert.ok(quest.playChoice(poor, 1).error, "refusé sans magie");
	assert.strictEqual(poor.step, 1, "l'étape n'avance pas après un refus");

	// partie complète jouée au hasard : toujours 12 étapes au plus, jamais de valeurs négatives
	for (let run = 0; run < 200; run++) {
		const s = quest.newGame(); let guard = 0;
		while (quest.chapterAt(s) !== quest.FINAL && s.stats.vies > 0 && guard++ < 100) quest.playChoice(s, Math.floor(Math.random() * 3));
		assert.ok(guard < 100 && s.stats.cadeaux >= 0 && s.stats.magie >= 0 && s.stats.vies <= 5);
	}
	// combat final : beaucoup de magie = victoire assurée et 5 cadeaux de plus
	const strong = quest.newGame(); strong.stats = { vies: 3, cadeaux: 10, magie: 5 };
	assert.strictEqual(quest.playFinal(strong, 0).win, true);
	assert.strictEqual(strong.stats.cadeaux, 15);
	assert.strictEqual(quest.computeReward({ vies: 2, cadeaux: 10, magie: 3 }, true), 10 * 150 + 3 * 100 + 2 * 250 + 1500);
}

// --- La Chasse aux Cadeaux ---
{
	for (let run = 0; run < 100; run++) {
		const cells = hunt.createBoard(run % 36);
		assert.notStrictEqual(cells[run % 36].type, "grinch", "la première case n'est jamais un Grinch");
		assert.strictEqual(cells.filter(c => c.type === "gift").length, 9);
		assert.strictEqual(cells.filter(c => c.type === "grinch").length, 7);
		assert.strictEqual(cells.filter(c => c.type === "star").length, 1);
	}
	assert.deepStrictEqual(hunt.parseCells("b3"), [13]);
	assert.deepStrictEqual(hunt.parseCells("A1 f6, 2c"), [0, 35, 8]);
	assert.deepStrictEqual(hunt.parseCells("bonjour g9"), []);

	// trouver les 9 cadeaux = victoire
	const s = hunt.newGame(); hunt.reveal(s, 0);
	s.cells.forEach((c, i) => { if (c.type === "gift") hunt.reveal(s, i); });
	assert.ok(s.over && s.win && s.found === 9);
	assert.strictEqual(hunt.computeReward(s), 9 * 200 + 1500 + s.vies * 300);

	// 3 Grinch = partie perdue
	const l = hunt.newGame(); hunt.reveal(l, 0);
	l.cells.forEach((c, i) => { if (c.type === "grinch" && !l.over) hunt.reveal(l, i); });
	assert.ok(l.over && !l.win && l.vies === 0);
	assert.strictEqual(hunt.reveal(l, 5), null, "plus de coups après la fin");
}
console.log("Jeux de Noël : OK");
