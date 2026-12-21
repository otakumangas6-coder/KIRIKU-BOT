# GOATBOT V3 — Documentation API

Créé par **Célestin** · Version 3.0.0

Cette documentation couvre la configuration, les commandes et les services web exposés par le bot.

---

## 1. Démarrage

```bash
npm install
npm start
```

Le point d'entrée `index.js` lance `Goat.js` et redémarre automatiquement le bot en cas d'erreur.

---

## 2. Configuration (`config.json`)

| Clé | Description |
| --- | --- |
| `prefix` | Préfixe des commandes (`/` par défaut) |
| `nickNameBot` | Nom affiché du bot |
| `adminBot` | Liste des IDs administrateurs du bot |
| `whiteListMode` | Restreint l'usage aux IDs listés |
| `database.type` | `json`, `sqlite` ou `mongodb` |
| `e2ee.enable` | Active le chiffrement de bout en bout (PV et groupes) |
| `dashBoard.port` | Port du tableau de bord (défaut `3021`) |
| `serverUptime.port` | Port du serveur d'uptime (défaut `3001`) |
| `stai` | IA intégrée : `provider` = `openrouter`, `groq` ou `stfree` |
| `timeZone` | Fuseau horaire des rappels et compte à rebours |

### Activer l'intelligence (IA)

Dans `config.json`, section `stai` :

1. Choisis un fournisseur : `openrouter` (openrouter.ai) ou `groq` (console.groq.com).
2. Colle ta clé API dans `stai.openrouter.apiKey` ou `stai.groq.apiKey`.
3. Redémarre le bot.

Le bot répond alors avec mémoire de conversation, recherche web et outils activés.

---

## 3. Commandes du bot

Toutes les commandes fonctionnent **en PV et dans les groupes**, avec ou sans citation du message.

### Général

| Commande | Description |
| --- | --- |
| `kirikou` | Présentation du bot avec image |
| `createur` | Informations sur Célestin |
| `ping` | Latence et temps de marche |
| `help` | Menu principal (pilotable par chiffre) |

### Jeux et économie

| Commande | Description |
| --- | --- |
| `devinette` | Devinette à 3 choix, +200$ |
| `anagramme` | Mot caché, +250$ |
| `calcul` | Calcul mental, 3 niveaux |
| `pfc` | Pierre, feuille, ciseaux |
| `pileface [mise]` | Pile ou face avec pari |
| `de [n] [faces]` | Lance de dés |

### Groupes

| Commande | Description |
| --- | --- |
| `sondage Q \| A \| B` | Sondage voté par chiffre |
| `rappel <min> <texte>` | Rappel programmé |
| `choisir a \| b \| c` | Le bot choisit |

### Divertissement

| Commande | Description |
| --- | --- |
| `amour @nom` | Compatibilité amoureuse |
| `blague` | Blague aléatoire |
| `proverbe` | Proverbe africain |
| `nouvelan` | Compte à rebours du Nouvel An |

---

## 4. Services web

### Serveur d'uptime — port `3001`

```
GET http://<hôte>:3001/
```

Répond l'état du bot (temps de marche, état de la connexion). Utilisé par les hébergeurs pour garder le bot éveillé.

### Tableau de bord — port `3021`

```
http://<hôte>:3021
```

Interface d'administration : statistiques, utilisateurs, groupes.

---

## 5. Base de données

Type recommandé : `sqlite` (fichier local) ou `mongodb` (serveur distant). Les données utilisateurs, groupes et l'économie y sont stockées automatiquement.

---

## 6. Sécurité

- Ne partage jamais `account.txt` (cookies du compte Facebook).
- Garde les clés API hors du dépôt.
- `adminBot` contrôle les commandes réservées aux administrateurs.

---

<p align="center">GOATBOT V3 · créé par <b>Célestin</b></p>
