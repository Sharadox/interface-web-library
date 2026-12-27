import { expect, test } from "vitest";
import { ENCRYPTION_BADGE_WORDS } from "@sharadox/interface-web-library/encryption-badge-words";

test("has the same words for every product, in English and Portuguese, the names in Title Case", () => {
  expect(ENCRYPTION_BADGE_WORDS.en).toEqual({
    endToEnd: "End-to-End Encrypted",
    endToEndTip: "Only you, and the people you share it with, can read this. Sharadox can't.",
    server: "Encrypted on Our Servers",
    serverTip: "Stored encrypted. Our server opens it only to do its work, like sending you a code.",
    none: "Not Encrypted",
  });
  expect(ENCRYPTION_BADGE_WORDS.pt).toEqual({
    endToEnd: "Encriptado de Ponta a Ponta",
    endToEndTip: "Só você, e as pessoas com quem o partilha, podem ler isto. A Sharadox não pode.",
    server: "Encriptado nos Nossos Servidores",
    serverTip: "Guardado encriptado. O nosso servidor só o abre para fazer o seu trabalho, como enviar-lhe um código.",
    none: "Não Encriptado",
  });
});
