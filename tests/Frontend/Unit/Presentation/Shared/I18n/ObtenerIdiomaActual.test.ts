import { describe, expect, it } from 'vitest';
import { obtenerIdiomaActual } from '../../../../../../src/frontend/Presentation/Shared/I18n/ObtenerIdiomaActual';

describe('obtenerIdiomaActual', () => {
    it.each([
        ['/', 'es'],
        ['/reserva', 'es'],
        ['/ca', 'ca'],
        ['/ca/reserva', 'ca'],
        ['/fr', 'fr'],
        ['/fr/pago/123', 'fr'],
        ['/en', 'en'],
        ['/en/reserva', 'en'],
        ['/area-cliente/login', 'es'],
        ['/control/reserves', 'es'],
    ] as const)(
        'para la ruta %s devuelve el idioma %s',
        (pathname, idiomaEsperado) => {
            expect(obtenerIdiomaActual(pathname)).toBe(idiomaEsperado);
        }
    );
});
