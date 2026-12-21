# GOATBOT V3 — Documentation API

Créé par **Célestin** · Version 3.0.0

Documentation complète : 10 points d'API — configuration, commandes, services web et intégrations.

---

## Démarrage

```bash
npm install
npm start
```

Le point d'entrée `index.js` lance `Goat.js` et redémarre automatiquement le bot en cas d'erreur.

---

## API 1 · Configuration (`config.json`)

| Clé | Description |
| --- | --- |
| `prefix` | Préfixe des commandes (`/` par défaut) |
| `nickNameBot` | Nom affiché du bot |
| `adminBot` | Liste des IDs administrateurs |
| `whiteListMode` | Restreint l'usage aux IDs listés |
| `database.type` | `json`, `sqlite` ou `mongodb` |
| `e2ee.enable` | Chiffrement de bout en bout (PV et groupes) |
| `timeZone` | Fuseau horaire des rappels |

Le fichier est rechargé automatiquement à chaque modification, sans redémarrage.

## API 2 · Moteur IA (`stai`)

Dans `config.json`, section `stai` :

1. Choisis un fournisseur : `openrouter` (openrouter.ai), `groq` (console.groq.com) ou `stfree` (Cloudflare).
2. Colle ta clé API dans `stai.openrouter.apiKey` ou `stai.groq.apiKey`.
3. Change de fournisseur à chaud : `/stai -provider groq`.

Le bot répond avec mémoire de conversation, recherche web, lecture/écriture de fichiers et outils activés.

## API 3 · Commandes Messenger

Toutes les commandes fonctionnent **en PV et dans les groupes**, avec ou sans citation.

| Commande | Description |
| --- | --- |
| `kirikou` | Présentation du bot avec image |
| `createur` | Informations sur Célestin |
| `ping` | Latence et temps de marche |
| `help` | Menu principal (pilotable par chiffre) |
| `devinette` | Devinette à 3 choix, +200$ |
| `anagramme` | Mot caché, +250$ |
| `calcul` | Calcul mental, 3 niveaux |
| `pfc` | Pierre, feuille, ciseaux |
| `pileface [mise]` | Pile ou face avec pari |
| `de [n] [faces]` | Lance de dés |
| `sondage Q \| A \| B` | Sondage voté par chiffre |
| `rappel <min> <texte>` | Rappel programmé |
| `choisir a \| b \| c` | Le bot choisit |
| `amour @nom` | Compatibilité amoureuse |
| `blague` | Blague aléatoire |
| `proverbe` | Proverbe africain |
| `nouvelan` | Compte à rebours du Nouvel An |

## API 4 · Serveur d'uptime — port `3001`

```
GET http://<hôte>:3001/
```

Répond l'état du bot (temps de marche, état de la connexion). Les hébergeurs l'appellent pour garder le bot éveillé.

## API 5 · Socket uptime — port `3001`

```
Socket.IO — canal : uptime — vérification par token : serverUptime.socket.verifyToken
```

Flux temps réel de l'état du bot pour un site ou un tableau de bord externe.

## API 6 · Tableau de bord — port `3021`

```
http://<hôte>:3021
```

Interface d'administration : statistiques, utilisateurs, groupes. Protection par mot de passe disponible via `dashBoard.passwordProtection`.

## API 7 · Notifications Telegram

Dans `config.json`, section `notiWhenListenMqttError.telegram` : mets `enable` à `true`, puis `botToken` (de @BotFather) et `chatId`. Le bot envoie plusieurs alertes en listant les chatId séparés par un espace.

## API 8 · Notifications Discord

Section `notiWhenListenMqttError.discordHook` : mets `enable` à `true` et colle une ou plusieurs URLs de webhook Discord. Le bot y envoie les alertes (compte bloqué, connexion perdue, redémarrage).

## API 9 · Notifications Gmail

Section `notiWhenListenMqttError.gmail` : active `enable`, renseigne `emailGetNoti`. Plusieurs destinataires séparés par un espace sont acceptés.

## API 10 · Synchronisation GitHub

Section `githubIntegration` : mets `enable` à `true`, puis remplis `repoOwner`, `repoName` et `token` (avec les droits repo). Le bot sauvegarde automatiquement ses fichiers dans le dépôt (`autoCommit`) et se synchronise après chaque mise à jour (`autoSyncOnUpdate`). Les fichiers sensibles comme `account.txt` sont exclus par défaut.

---

## Base de données

Type recommandé : `sqlite` (fichier local) ou `mongodb` (serveur distant). Utilisateurs, groupes et économie y sont stockés automatiquement.

## Sécurité

- Ne partage jamais `account.txt` (cookies du compte Facebook).
- Garde les clés API hors du dépôt.
- `adminBot` contrôle les commandes réservées aux administrateurs.

---

<p align="center">GOATBOT V3 · créé par <b>Célestin</b></p>
