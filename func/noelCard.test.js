// Essai rapide des cartes de Noël : node func/noelCard.test.js
const { patchApi, rememberEvent } = require("./noelCard.js");
global.GoatBot = { config: { noelCard: { enable: true } } };
global.db = { usersData: { getAvatarUrl: async () => null, getName: async () => "Awa Diallo" } };
(async () => {
  const sent = []; let failImages = false;
  const api = { sendMessage: async (form, tid, cb, reply) => { if (failImages && form.attachment) throw new Error("upload failed"); sent.push({ form, tid, reply }); if (typeof cb === "function") cb(null, { messageID: "m" }); return { messageID: "m" }; } };
  patchApi(api);
  await api.sendMessage("Bonjour sans contexte", "t9");            // discussion inconnue -> texte
  rememberEvent({ type: "message", threadID: "t1", senderID: "u1", messageID: "a1", body: "!daily" });
  await api.sendMessage("🎁 Vous avez reçu 500$ aujourd'hui", "t1", undefined, "a1");
  let cbInfo; await api.sendMessage({ body: "Avec callback" }, "t1", (e, i) => cbInfo = i);
  failImages = true; await api.sendMessage("Secours texte", "t1");
  const kind = s => typeof s.form === "string" ? "texte" : (s.form.attachment ? "image" : "texte");
  console.log(sent.map(kind).join(","), "| reply:", sent[1].reply, "| cb:", cbInfo.messageID);
  const assert = require("assert");
  assert.deepStrictEqual(sent.map(kind), ["texte", "image", "image", "texte"]);
  console.log("OK");
})();
