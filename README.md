<div align="center">

<img src="./dashboard/images/kiriku-noel-banner.png" alt="KIRIKU BOT - Version Noël" width="800">

# 🎄 KIRIKU BOT - Version Noël 🎅

*Joyeux Noël avec Kiriku Bot, pour Facebook Messenger* 🎁

Basé sur **KIRIKU-BOT** de Célestin olua et **GoatBot V2** de Célestin

</div>

## 🎁 Réponses en image (canvas)

Dans cette version Noël, toutes les commandes répondent avec une carte de Noël en image, avec la photo de profil et le nom de la personne qui a écrit la commande.

Réglages dans `config.json` :

```json
"noelCard": {
  "enable": true,
  "theme": "rouge-or",
  "botName": "KIRIKU BOT"
}
```

- `enable` : `false` pour revenir aux réponses en texte.
- `theme` : `rouge-or`, `nuit-enneigee` ou `vert-sapin`.
- `style` : `kiriku` (écriture stylée 𝗞іrᥙkᥙ dans les images et les messages texte) ou `normal`.
- Les commandes qui envoient déjà une image, une vidéo ou un son ne changent pas.
- Si une image ne peut pas être créée ou envoyée, le bot répond en texte comme avant.

## 👑 Admin sans préfixe

L'admin du bot peut écrire les commandes sans préfixe (`help` au lieu de `!help`). Les autres membres gardent le préfixe.

Mettez votre identifiant Facebook dans `config.json` pour être reconnu comme admin :

```json
"adminBot": ["VOTRE_ID_FACEBOOK"]
```

Pour redemander le préfixe à l'admin, mettez `"adminUsePrefix": { "enable": true }`.

## 🎮 Jeux de Noël en images

- `noelquest` (ou `quete`, `aventure`) : **La Grande Quête de Noël**, une aventure de 12 étapes avec décors dessinés. Répondez à chaque image avec `1`, `2` ou `3` pour sauver les cadeaux volés par le Grinch. Les chapitres changent à chaque partie.
- `cadeaux` (ou `chasse`) : **La Chasse aux Cadeaux**, un plateau de 36 cases sous la neige. Répondez avec une case (`B3`) pour trouver les 9 cadeaux sans réveiller les Grinch.

Les deux jeux affichent la photo de profil du joueur et donnent de l'argent du bot à la fin.

## 🎉 Événements du groupe

Les messages de bienvenue, de départ et les autres annonces du groupe sont aussi envoyés en carte de Noël, avec la photo de la personne concernée.
