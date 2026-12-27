import { expect, test } from "vitest";
import { ENCRYPTION_BADGE_WORDS } from "@sharadox/interface-web-library/encryption-badge-words";

test("has the same words for every product, in English and Portuguese, the names in Title Case", () => {
  expect(ENCRYPTION_BADGE_WORDS.en).toEqual({
    endToEnd: "End-to-End Encrypted",
    endToEndTip: "Only you and the people you share it with can read this. Sharadox can't.",
    server: "Encrypted on Our Servers",
    serverTip: "Stored encrypted. Our server opens it only when it needs to, for example to send you a code.",
    none: "Not Encrypted",
  });
  expect(ENCRYPTION_BADGE_WORDS.pt).toEqual({
    endToEnd: "Encriptado de Ponta a Ponta",
    endToEndTip: "Só você e as pessoas com quem o partilha podem ler isto. A Sharadox não pode.",
    server: "Encriptado nos Nossos Servidores",
    serverTip:
      "Guardado de forma encriptada. O nosso servidor só o abre quando precisa, por exemplo para lhe enviar um código.",
    none: "Não Encriptado",
  });
});
