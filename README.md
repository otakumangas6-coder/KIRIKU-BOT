<p align="center">
  <img src="dashboard/images/kirikou.png" alt="GOATBOT V3 — KIRIKU" width="220" />
</p>

<h1 align="center">GOATBOT V3 · Édition KIRIKU</h1>
<p align="center"><b>Créé par Célestin</b> — bot Messenger rapide, intelligent et sans limite.</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-3.0.0-blue" />
  <img alt="Licence" src="https://img.shields.io/badge/licence-MIT-green" />
  <img alt="Node" src="https://img.shields.io/badge/node-%3E%3D18.x-orange" />
  <img alt="Créateur" src="https://img.shields.io/badge/cr%C3%A9%C3%A9%20par-C%C3%A9lestin-red" />
  <img alt="Plateforme" src="https://img.shields.io/badge/Messenger-PV%20%2B%20Groupes-success" />
</p>

---

## Pourquoi GOATBOT V3

- **Répond partout** : en privé (PV) et dans les groupes, y compris les messages chiffrés de bout en bout (E2EE activé).
- **Plus performant** : démarrage allégé, reconnexion automatique, indicateurs de frappe, anti-blocage.
- **Plus intelligent** : IA intégrée multi-fournisseurs (OpenRouter, Groq, Cloudflare) avec mémoire de conversation.
- **Menus par chiffre** : pilote les menus avec un simple `1`, `2`, `3`... sans citer le message.
- **Économie et jeux** : monnaie, devinettes, anagrammes, calcul mental, paris, sondages et rappels.

## Démarrage rapide

```bash
npm install
npm start
```

1. Mets les cookies de ton compte dans `account.txt`.
2. Ton ID dans `adminBot` de `config.json`.
3. Ajoute une clé IA dans `config.json` (section `stai`) pour le mode intelligent.

## Commandes

| Commande | Rôle |
| --- | --- |
| `kirikou` | Présentation du bot avec son image |
| `createur` | Infos sur Célestin, créateur du bot |
| `devinette` | Devinette à 3 choix, +200$ |
| `anagramme` | Retrouve le mot caché, +250$ |
| `calcul` | Calcul mental en 3 niveaux |
| `pfc` | Pierre, feuille, ciseaux |
| `pileface [mise]` | Pile ou face avec pari |
| `de [n] [faces]` | Lance des dés |
| `sondage Q \| A \| B` | Sondage voté par chiffre |
| `rappel <min> <texte>` | Rappel programmé |
| `choisir a \| b \| c` | Le bot choisit pour toi |
| `amour @nom` | Compatibilité amoureuse |
| `blague` | Une blague |
| `proverbe` | Un proverbe africain |
| `ping` | Latence et temps de marche |
| `nouvelan` | Compte à rebours du Nouvel An |

## Sécurité

Ne publie jamais `account.txt` : il donne accès à ton compte Facebook. Garde ce fichier et tes clés API hors du dépôt.

## Documentation

La documentation complète de l'API et des commandes est dans [`API_DOCS.md`](API_DOCS.md).

---

<p align="center"><b>GOATBOT V3</b> · créé par <b>Célestin</b> · ǫᴜᴇ ʟᴀ ᴄʜᴀssᴇ ᴄᴏᴍᴍᴇɴᴄᴇ</p>
