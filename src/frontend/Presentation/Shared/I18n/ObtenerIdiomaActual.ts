import {
    IDIOMA_PREDETERMINADO,
    IDIOMAS_SOPORTADOS,
    type Idioma,
} from './Idioma';

export function obtenerIdiomaActual(
    pathname: string = window.location.pathname
): Idioma {
    const primerSegmento = pathname.split('/').filter(Boolean)[0];

    if (
        primerSegmento &&
        IDIOMAS_SOPORTADOS.some((idioma) => idioma === primerSegmento)
    ) {
        return primerSegmento as Idioma;
    }

    return IDIOMA_PREDETERMINADO;
}
