import type { Idioma } from '../../Presentation/Shared/I18n/Idioma';
import type { Traductor } from '../../Presentation/Shared/I18n/Traductor';

import ca from '../../Presentation/Shared/I18n/catalogos/ca';
import en from '../../Presentation/Shared/I18n/catalogos/en';
import es from '../../Presentation/Shared/I18n/catalogos/es';
import fr from '../../Presentation/Shared/I18n/catalogos/fr';

import type { CatalogoTraducciones } from '../../Presentation/Shared/I18n/catalogos/es';

const catalogos: Record<Idioma, CatalogoTraducciones> = {
    es,
    ca,
    fr,
    en,
};

export function crearTraductor(idioma: Idioma): Traductor {
    const catalogo = catalogos[idioma];

    return {
        idioma,

        traducir(grupo, clave) {
            return catalogo[grupo][clave];
        },
    };
}
