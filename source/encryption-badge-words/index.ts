import type { EncryptionBadgeWords } from "@sharadox/interface-web-library/encryption-badge/type";

/**
 * The encryption badges' words, the same in every product, in English (`en`) and Portuguese (`pt`): an application
 * passes the reader's language to `EncryptionBadge`, or puts these in its internationalization system's messages.
 *
 * @example
 * <EncryptionBadge kind="end-to-end" words={ENCRYPTION_BADGE_WORDS[locale]} />
 */
export const ENCRYPTION_BADGE_WORDS = {
  en: {
    endToEnd: "End-to-End Encrypted",
    endToEndTip: "Only you and the people you share it with can read this. Sharadox can't.",
    server: "Encrypted on Our Servers",
    serverTip: "Stored encrypted. Our server opens it only when it needs to, for example to send you a code.",
    none: "Not Encrypted",
  },
  pt: {
    endToEnd: "Encriptado de Ponta a Ponta",
    endToEndTip: "Só você e as pessoas com quem o partilha podem ler isto. A Sharadox não pode.",
    server: "Encriptado nos Nossos Servidores",
    serverTip:
      "Guardado de forma encriptada. O nosso servidor só o abre quando precisa, por exemplo para lhe enviar um código.",
    none: "Não Encriptado",
  },
} as const satisfies Record<"en" | "pt", EncryptionBadgeWords>;
