export const IDIOMAS_SOPORTADOS = ['es', 'ca', 'fr', 'en'] as const;

export type Idioma = (typeof IDIOMAS_SOPORTADOS)[number];

export const IDIOMA_PREDETERMINADO: Idioma = 'es';
