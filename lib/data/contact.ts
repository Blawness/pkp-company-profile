const WHATSAPP_NUMBER = "6285117120014";

const DEFAULT_MESSAGE =
  "Halo PKP, saya ingin berkonsultasi mengenai urusan tanah saya.";

/** Nomor WhatsApp seperti ditulis untuk pengunjung. */
export const whatsappDisplay = "+62 851-1712-0014";

/** Tautan chat WhatsApp dengan pesan pembuka yang sudah terisi. */
export function whatsappUrl(message: string = DEFAULT_MESSAGE): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const instagramHandle = "@presisikonsulindoprima";

export const instagramUrl = "https://www.instagram.com/presisikonsulindoprima/";
