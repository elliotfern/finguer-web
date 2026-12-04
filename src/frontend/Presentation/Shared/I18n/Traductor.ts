import type { Idioma } from './Idioma';
import type { CatalogoTraducciones } from './catalogos/es';

export interface Traductor {
    readonly idioma: Idioma;

    traducir<G extends keyof CatalogoTraducciones>(
        grupo: G,
        clave: keyof CatalogoTraducciones[G]
    ): string;
}
