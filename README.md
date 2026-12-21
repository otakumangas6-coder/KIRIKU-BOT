<div align="center">

<img src="./dashboard/images/kiruku-titre.gif" alt="KIRUKU" width="600">

# 🎄 KIRUKU BOT - Version Noël 🎅

<img src="./dashboard/images/kiruku-noel.gif" alt="Kiruku Noël" width="300">

*Joyeux Noël avec Kiruku Bot, pour Facebook Messenger* 🎁

Basé sur **KIRUKU-BOT** de Célestin olua et **GoatBot V2** de Célestin

</div>

## 🎁 Réponses en image (canvas)

Dans cette version Noël, toutes les commandes répondent avec une carte de Noël en image, avec la photo de profil et le nom de la personne qui a écrit la commande.

Réglages dans `config.json` :

```json
"noelCard": {
  "enable": true,
  "theme": "rouge-or",
  "botName": "KIRUKU BOT"
}
```

- `enable` : `false` pour revenir aux réponses en texte.
- `theme` : `rouge-or`, `nuit-enneigee` ou `vert-sapin`.
- Les commandes qui envoient déjà une image, une vidéo ou un son ne changent pas.
- Si une image ne peut pas être créée ou envoyée, le bot répond en texte comme avant.

## 👑 Admin sans préfixe

L'admin du bot peut écrire les commandes sans préfixe (`help` au lieu de `!help`). Les autres membres gardent le préfixe.

Mettez votre identifiant Facebook dans `config.json` pour être reconnu comme admin :

```json
"adminBot": ["VOTRE_ID_FACEBOOK"]
```

Pour redemander le préfixe à l'admin, mettez `"adminUsePrefix": { "enable": true }`.
