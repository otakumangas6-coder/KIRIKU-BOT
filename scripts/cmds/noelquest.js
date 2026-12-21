/**
 * 🎄 La Grande Quête de Noël - jeu d'aventure long, tout en images.
 * Le joueur répond à chaque image avec 1, 2 ou 3.
 */
const games = require("../../func/noelGames.js");

const START = { vies: 3, cadeaux: 0, magie: 1 };
const CHAPTERS_PER_RUN = 10;      // + l'introduction et le combat final = 12 étapes
const REWARD = { cadeau: 150, magie: 100, vie: 250, victoire: 1500 };

// r(texte, vies, cadeaux, magie)
const r = (text, vies = 0, cadeaux = 0, magie = 0) => ({ text, vies, cadeaux, magie });

const INTRO = {
	scene: "ciel", title: "Le traîneau en détresse",
	text: "La nuit de Noël, un éclair vert frappe le traîneau du Père Noël. Les cadeaux tombent partout dans la vallée, et le Grinch ricane au loin. Le Père Noël vous confie sa mission : retrouver les cadeaux avant le lever du soleil.",
	choices: [
		{ label: "Sauter du traîneau avec le sac magique", outcomes: [r("Atterrissage parfait dans la neige. Le sac magique brille dans vos mains.", 0, 0, 2)] },
		{ label: "Attraper au vol les cadeaux qui tombent", outcomes: [r("Vous en rattrapez trois avant de toucher le sol !", 0, 3, 0), r("Vous en sauvez un, mais la chute est rude.", -1, 1, 0)] },
		{ label: "Demander conseil à Rudolphe", outcomes: [r("Rudolphe vous prête un peu de sa lumière et vous montre le chemin.", 0, 1, 1)] }
	]
};

const CHAPTERS = [
	{
		scene: "foret", title: "La forêt des sapins géants",
		text: "Les sapins sont si hauts qu'ils cachent la lune. Vous entendez des grelots quelque part entre les arbres, et un cadeau brille tout en haut d'une branche.",
		choices: [
			{ label: "Grimper à l'arbre pour décrocher le cadeau", outcomes: [r("Vous atteignez la branche et récupérez deux cadeaux coincés là-haut.", 0, 2, 0), r("La branche casse ! Vous tombez dans la neige, mais le cadeau tombe avec vous.", -1, 1, 0)] },
			{ label: "Suivre le son des grelots", outcomes: [r("C'est un renne perdu ! Reconnaissant, il vous donne de la poussière d'étoile.", 0, 0, 2)] },
			{ label: "Secouer le sapin de toutes vos forces", outcomes: [r("Une avalanche de neige... et trois cadeaux tombent à vos pieds.", 0, 3, 0), r("Toute la neige vous tombe dessus. Vous êtes gelé.", -1, 0, 0)] }
		]
	},
	{
		scene: "village", title: "Le village endormi",
		text: "Les fenêtres brillent encore, mais personne ne répond. Au pied du grand sapin, un sac de jouets a été abandonné dans la neige. Des traces vertes partent vers la montagne.",
		choices: [
			{ label: "Ramasser le sac de jouets", outcomes: [r("Le sac contient trois cadeaux intacts. Quelle chance !", 0, 3, 0)] },
			{ label: "Suivre les traces vertes", outcomes: [r("Les traces mènent à un piège du Grinch ! Vous vous en sortez de justesse.", -1, 0, 1), r("Vous trouvez un cadeau que le Grinch a laissé tomber dans sa fuite.", 0, 2, 0)] },
			{ label: "Frapper à la porte de la boulangerie", outcomes: [r("La boulangère vous offre un chocolat chaud. Vous reprenez des forces.", 1, 0, 0)] }
		]
	},
	{
		scene: "atelier", title: "L'atelier des lutins",
		text: "L'atelier est sens dessus dessous. Les lutins courent partout : la machine à emballer s'est emballée et crache du papier cadeau dans tous les sens.",
		choices: [
			{ label: "Aider les lutins à réparer la machine", outcomes: [r("Machine réparée ! Les lutins emballent quatre cadeaux pour vous remercier.", 0, 4, 0), r("La machine vous emballe... vous ! Les lutins rient et vous libèrent avec deux cadeaux.", 0, 2, 0)] },
			{ label: "Emballer les jouets à la main", outcomes: [r("Travail soigné : deux beaux cadeaux de plus dans votre sac.", 0, 2, 0)] },
			{ label: "Demander le grimoire du chef lutin", outcomes: [r("Le chef lutin vous apprend un sort de Noël très puissant.", 0, 0, 3)] }
		]
	},
	{
		scene: "grotte", title: "La grotte aux cristaux",
		text: "Un cadeau rouge attend au milieu d'une grotte glacée. Les cristaux chantent doucement, mais le sol craque sous vos pas.",
		choices: [
			{ label: "Avancer tout doucement jusqu'au cadeau", outcomes: [r("Pas à pas, vous atteignez le cadeau sans rien casser.", 0, 2, 0)] },
			{ label: "Courir avant que le sol ne cède", outcomes: [r("Le sol s'effondre derrière vous ! Vous sautez et attrapez le cadeau.", 0, 2, 0), r("Vous glissez et vous cognez contre un cristal. Aïe.", -1, 1, 0)] },
			{ label: "Chanter avec les cristaux", outcomes: [r("Les cristaux s'illuminent et vous remplissent de magie.", 0, 0, 3)] }
		]
	},
	{
		scene: "lac", title: "Le lac gelé",
		text: "Une aurore boréale danse au-dessus d'un lac gelé. Trois cadeaux sont pris dans la glace, loin de la rive. La glace semble fine par endroits.",
		choices: [
			{ label: "Patiner jusqu'aux cadeaux", outcomes: [r("Quelle élégance ! Vous ramenez les trois cadeaux.", 0, 3, 0), r("Crac ! Un pied dans l'eau glacée. Vous sauvez un cadeau.", -1, 1, 0)] },
			{ label: "Faire fondre la glace avec un peu de magie", cost: 1, outcomes: [r("La glace fond juste ce qu'il faut. Trois cadeaux récupérés.", 0, 3, -1)] },
			{ label: "Admirer l'aurore un instant", outcomes: [r("La lumière de l'aurore entre dans votre sac magique.", 0, 0, 2)] }
		]
	},
	{
		scene: "foret", title: "Le bonhomme de neige bavard",
		text: "Un bonhomme de neige vous barre la route. Il promet de vous laisser passer si vous répondez à sa devinette : « Je tombe sans jamais me faire mal. Qui suis-je ? »",
		choices: [
			{ label: "La neige", outcomes: [r("Bravo ! Le bonhomme de neige vous donne deux cadeaux cachés dans son chapeau.", 0, 2, 1)] },
			{ label: "Le Père Noël dans la cheminée", outcomes: [r("Le bonhomme éclate de rire et vous lance une boule de neige en pleine figure.", -1, 0, 0)] },
			{ label: "Lui offrir une carotte toute neuve", outcomes: [r("Ravi de son nouveau nez, il vous laisse passer et vous souffle un secret magique.", 0, 0, 2)] }
		]
	},
	{
		scene: "ciel", title: "La tempête de neige",
		text: "Le vent se lève d'un coup. Un renne passe au-dessus de vous, emporté par la tempête, avec un sac accroché à ses bois.",
		choices: [
			{ label: "Siffler pour l'appeler", outcomes: [r("Le renne vous entend et se pose près de vous avec deux cadeaux.", 0, 2, 0)] },
			{ label: "Calmer la tempête avec votre magie", cost: 2, outcomes: [r("Le ciel se dégage. Le renne vous offre son sac entier : quatre cadeaux !", 0, 4, -2)] },
			{ label: "Vous abriter et attendre", outcomes: [r("La tempête passe. Vous êtes reposé, mais le renne est déjà loin.", 1, 0, 0), r("Le froid vous engourdit pendant l'attente.", -1, 0, 1)] }
		]
	},
	{
		scene: "village", title: "Le marché de Noël",
		text: "Les stands du marché sont illuminés. Un marchand mystérieux vous propose un échange, pendant qu'un enfant pleure près du manège : il a perdu sa lettre au Père Noël.",
		choices: [
			{ label: "Échanger un cadeau contre une potion", cost: 0, outcomes: [r("La potion était vraie ! Vous regagnez une vie.", 1, -1, 1)] },
			{ label: "Aider l'enfant à retrouver sa lettre", outcomes: [r("Lettre retrouvée ! La joie de l'enfant remplit votre sac de magie, et sa maman vous offre un cadeau.", 0, 1, 2)] },
			{ label: "Tenter votre chance à la tombola", outcomes: [r("Gros lot : trois cadeaux !", 0, 3, 0), r("Perdu... vous repartez avec un sucre d'orge.", 0, 0, 0)] }
		]
	},
	{
		scene: "atelier", title: "La salle des lettres",
		text: "Des milliers de lettres d'enfants volent dans la pièce. Parmi elles, une lettre dorée contient la liste des cadeaux volés. Un lutin endormi garde la porte.",
		choices: [
			{ label: "Attraper la lettre dorée au vol", outcomes: [r("Attrapée ! La liste vous mène tout droit à trois cadeaux.", 0, 3, 0), r("Vous renversez une étagère. Le lutin se réveille et vous gronde.", 0, 1, 0)] },
			{ label: "Réveiller gentiment le lutin", outcomes: [r("Le lutin vous prépare un goûter et vous confie sa clochette magique.", 1, 0, 1)] },
			{ label: "Lire quelques lettres d'enfants", outcomes: [r("Tant d'espoir dans ces lettres... votre magie de Noël grandit.", 0, 0, 3)] }
		]
	},
	{
		scene: "grotte", title: "L'ours polaire",
		text: "Un énorme ours polaire dort sur un tas de cadeaux. Il ronfle si fort que les cristaux tremblent.",
		choices: [
			{ label: "Prendre les cadeaux sur la pointe des pieds", outcomes: [r("Mission furtive réussie : quatre cadeaux !", 0, 4, 0), r("L'ours ouvre un œil et grogne. Vous fuyez avec un seul cadeau.", -1, 1, 0)] },
			{ label: "L'endormir plus profondément avec une berceuse magique", cost: 1, outcomes: [r("L'ours sourit dans son sommeil. Vous prenez tranquillement trois cadeaux.", 0, 3, -1)] },
			{ label: "Lui laisser un pot de miel et passer votre chemin", outcomes: [r("Au réveil, l'ours touché par votre geste vous rattrape pour vous donner deux cadeaux.", 0, 2, 0)] }
		]
	},
	{
		scene: "lac", title: "Le pont de glace",
		text: "Un pont de glace enjambe un ravin. De l'autre côté, la montagne du Grinch. Au milieu du pont, un cadeau doré scintille.",
		choices: [
			{ label: "Traverser en courant", outcomes: [r("Le pont tient bon. Cadeau doré récupéré, il en vaut trois !", 0, 3, 0), r("Le pont se fissure. Vous passez, mais sans le cadeau et bien secoué.", -1, 0, 0)] },
			{ label: "Renforcer le pont avec votre magie", cost: 1, outcomes: [r("Le pont devient solide comme du diamant. Vous traversez avec le cadeau doré.", 0, 3, -1)] },
			{ label: "Chercher un autre passage", outcomes: [r("Vous trouvez un sentier caché, et une fée des neiges vous bénit en chemin.", 0, 0, 2)] }
		]
	},
	{
		scene: "foret", title: "Les loups blancs",
		text: "Des yeux brillent entre les arbres. Une meute de loups blancs vous encercle. Le chef de meute renifle votre sac de cadeaux.",
		choices: [
			{ label: "Offrir un cadeau au chef de meute", outcomes: [r("Le loup accepte le présent. La meute vous escorte et vous montre une cachette de cadeaux.", 0, 2, 1)] },
			{ label: "Faire jaillir des étincelles magiques", cost: 1, outcomes: [r("Les loups, émerveillés, vous laissent passer et vous protègent.", 1, 0, -1)] },
			{ label: "Grimper à un arbre", outcomes: [r("Les loups se lassent et s'en vont. Vous trouvez un cadeau dans un nid.", 0, 1, 0), r("Vous glissez du tronc gelé.", -1, 0, 0)] }
		]
	},
	{
		scene: "ciel", title: "La course des rennes",
		text: "Les rennes du Père Noël organisent une course au clair de lune. Le vainqueur gagne un sac de cadeaux retrouvés. Comète vous propose de monter sur son dos.",
		choices: [
			{ label: "Participer à la course avec Comète", outcomes: [r("Première place ! Vous gagnez quatre cadeaux.", 0, 4, 0), r("Deuxième place, c'est déjà bien : deux cadeaux.", 0, 2, 0)] },
			{ label: "Encourager les rennes depuis le sol", outcomes: [r("Les rennes, touchés, partagent leur poussière d'étoile avec vous.", 0, 0, 2)] },
			{ label: "Tricher avec un peu de magie", cost: 1, outcomes: [r("Rudolphe s'en aperçoit ! Vous êtes disqualifié et votre magie s'envole.", 0, 0, -1), r("Ça passe... trois cadeaux, mais vous n'êtes pas très fier.", 0, 3, -1)] }
		]
	}
];

const FINAL = {
	scene: "grinch", title: "Le repaire du Grinch",
	text: "Vous voilà devant le Grinch, assis sur les derniers cadeaux volés. « Noël est à moi ! » crie-t-il. C'est le moment de vérité.",
	choices: [
		{ label: "Lancer votre plus grand sort de Noël (il faut de la magie)" },
		{ label: "Lui offrir un de vos cadeaux, de bon cœur" },
		{ label: "Foncer pour reprendre les cadeaux" }
	]
};

function shuffle(list) {
	const a = list.slice();
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

function newGame() {
	return {
		stats: { ...START },
		step: 0,
		order: shuffle(CHAPTERS.map((_, i) => i)).slice(0, CHAPTERS_PER_RUN)
	};
}

function totalSteps(state) { return state.order.length + 2; }

function chapterAt(state) {
	if (state.step === 0) return INTRO;
	if (state.step > state.order.length) return FINAL;
	return CHAPTERS[state.order[state.step - 1]];
}

function applyOutcome(stats, outcome) {
	stats.vies = Math.max(0, Math.min(5, stats.vies + outcome.vies));
	stats.cadeaux = Math.max(0, stats.cadeaux + outcome.cadeaux);
	stats.magie = Math.max(0, stats.magie + outcome.magie);
}

/** Joue un choix (0, 1 ou 2). Renvoie le texte du résultat, ou { error } si le choix est impossible. */
function playChoice(state, index, random = Math.random) {
	const chapter = chapterAt(state);
	const choice = chapter.choices[index];
	if (!choice) return { error: "Répondez avec 1, 2 ou 3." };
	if (chapter === FINAL) return { final: true };
	if (choice.cost && state.stats.magie < choice.cost)
		return { error: `Il vous faut ${choice.cost} de magie pour ce choix. Choisissez autre chose.` };
	if (choice.label.startsWith("Échanger un cadeau") && state.stats.cadeaux < 1)
		return { error: "Vous n'avez aucun cadeau à échanger. Choisissez autre chose." };
	const outcome = choice.outcomes[Math.floor(random() * choice.outcomes.length)];
	applyOutcome(state.stats, outcome);
	state.step++;
	return { text: outcome.text };
}

/** Combat final : le résultat dépend de ce que le joueur a gagné pendant l'aventure. */
function playFinal(state, index, random = Math.random) {
	const s = state.stats;
	let win, text;
	if (index === 0) {
		win = s.magie >= 5 || (s.magie >= 3 && random() < 0.5);
		text = win ? "Votre sort illumine toute la montagne. Le cœur du Grinch grandit de trois tailles, et il vous rend tous les cadeaux en pleurant de joie."
			: "Votre sort fait à peine des étincelles : pas assez de magie. Le Grinch s'enfuit avec une partie des cadeaux.";
	}
	else if (index === 1) {
		win = s.cadeaux >= 8 || (s.cadeaux >= 1 && random() < 0.45);
		text = win ? "Personne n'avait jamais rien offert au Grinch. Ému, il ouvre son cadeau, sourit pour la première fois et vous aide à tout rapporter."
			: (s.cadeaux < 1 ? "Votre sac est vide : vous n'avez rien à offrir. Le Grinch ricane et s'enfuit." : "Le Grinch prend le cadeau... et s'enfuit quand même avec le reste.");
		if (s.cadeaux >= 1) s.cadeaux--;
	}
	else {
		win = s.vies >= 3 || random() < 0.3;
		text = win ? "Vous foncez, glissez entre ses jambes et reprenez le sac. Le Grinch, bon perdant, vous applaudit."
			: "Le Grinch est plus rapide que prévu et vous fait tomber dans la neige.";
		if (!win) s.vies = Math.max(0, s.vies - 1);
	}
	if (win) s.cadeaux += 5;
	return { win, text };
}

function computeReward(stats, win) {
	return stats.cadeaux * REWARD.cadeau + stats.magie * REWARD.magie + stats.vies * REWARD.vie + (win ? REWARD.victoire : 0);
}

async function sendChapter({ message, event, commandName, state, player, result }) {
	const chapter = chapterAt(state);
	const buffer = games.renderStoryCard({
		scene: chapter.scene,
		chapter: `Étape ${state.step + 1} sur ${totalSteps(state)}`,
		title: chapter.title,
		result,
		text: chapter.text,
		choices: chapter.choices.map(c => c.cost ? `${c.label} (coûte ${c.cost} de magie)` : c.label),
		hint: "Répondez à cette image avec 1, 2 ou 3",
		avatar: player.avatar, name: player.name, stats: state.stats
	});
	const info = await games.replyImage(message, buffer);
	if (info && info.messageID)
		global.GoatBot.onReply.set(info.messageID, { commandName, messageID: info.messageID, author: event.senderID, state, player });
}

async function sendEnding({ message, usersData, event, state, player, win, text, gameOver }) {
	const reward = gameOver ? Math.round(computeReward(state.stats, false) / 2) : computeReward(state.stats, win);
	try {
		const userData = await usersData.get(event.senderID);
		await usersData.set(event.senderID, { money: (userData.money || 0) + reward });
	}
	catch (e) { /* la récompense n'a pas pu être enregistrée */ }
	const s = state.stats;
	const buffer = games.renderStoryCard({
		scene: gameOver ? "foret" : (win ? "village" : "grinch"),
		chapter: gameOver ? "Fin de l'aventure" : "Dernière étape",
		title: gameOver ? "Vous êtes épuisé..." : (win ? "Noël est sauvé !" : "Le Grinch s'est échappé"),
		result: text,
		text: (gameOver
			? "Vous n'avez plus de vies. Les lutins vous ramènent à l'atelier pour vous réchauffer. Vous gardez la moitié de votre butin."
			: (win ? "Le traîneau repart dans le ciel, chargé de cadeaux. Grâce à vous, tous les enfants auront leur surprise au matin."
				: "Tous les cadeaux n'ont pas été retrouvés, mais vous en avez sauvé beaucoup. Le Père Noël vous remercie quand même."))
			+ `\n\nBilan : ${s.cadeaux} cadeau${s.cadeaux > 1 ? "x" : ""}, ${s.magie} de magie, ${s.vies} vie${s.vies > 1 ? "s" : ""}.\nRécompense : ${reward.toLocaleString("fr-FR")} $ ajoutés à votre argent.`,
		choices: [],
		hint: `Écrivez ${(global.GoatBot && global.GoatBot.config && global.GoatBot.config.prefix) || ""}noelquest pour rejouer`,
		avatar: player.avatar, name: player.name, stats: s
	});
	await games.replyImage(message, buffer);
}

module.exports = {
	config: {
		name: "noelquest",
		aliases: ["quete", "quetenoel", "aventure"],
		version: "1.0",
		author: "Célestin",
		countDown: 10,
		role: 0,
		description: {
			en: "La Grande Quête de Noël : une longue aventure en images, 12 étapes pour sauver les cadeaux du Grinch",
			vi: "La Grande Quête de Noël : une longue aventure en images"
		},
		category: "game",
		guide: {
			en: "   {pn} : commencer une aventure\n   Répondez ensuite à chaque image avec 1, 2 ou 3.",
			vi: "   {pn} : commencer une aventure"
		}
	},

	onStart: async function ({ message, event, commandName }) {
		const [avatar, name] = await Promise.all([games.loadAvatar(event.senderID), games.loadName(event.senderID)]);
		await sendChapter({ message, event, commandName, state: newGame(), player: { avatar, name } });
	},

	onReply: async function ({ message, event, Reply, usersData, commandName }) {
		if (event.senderID != Reply.author) return;
		const { state, player } = Reply;
		const index = parseInt(String(event.body || "").trim(), 10) - 1;
		if (![0, 1, 2].includes(index))
			return message.reply("Répondez à l'image avec 1, 2 ou 3.");

		const played = playChoice(state, index);
		if (played.error) return message.reply(played.error);

		global.GoatBot.onReply.delete(Reply.messageID);
		if (played.final) {
			const { win, text } = playFinal(state, index);
			return sendEnding({ message, usersData, event, state, player, win, text });
		}
		if (state.stats.vies <= 0)
			return sendEnding({ message, usersData, event, state, player, text: played.text, gameOver: true });
		await sendChapter({ message, event, commandName, state, player, result: played.text });
	},

	// exposé pour les essais (func/noelGames.test.js)
	_test: { newGame, chapterAt, playChoice, playFinal, computeReward, totalSteps, CHAPTERS, INTRO, FINAL, REWARD }
};
