/** @vitest-environment jsdom */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Traductor } from '../../../../../../../src/frontend/Presentation/Shared/I18n/Traductor';

import {
    RedirigirAPagament,
    type ObtenerSesionCarrito,
} from '../../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pagament/RedirigirAPagament';

describe('RedirigirAPagament', () => {
    let locationSimulada: {
        pathname: string;
        href: string;
    };

    let traductor: Traductor;
    let llamadasTraductor: number;

    beforeEach(() => {
        llamadasTraductor = 0;

        locationSimulada = {
            pathname: '/',
            href: '',
        };

        vi.stubGlobal('window', {
            location: locationSimulada,
        });

        traductor = {
            idioma: 'es',
            traducir: () => {
                llamadasTraductor++;
                return 'Error al iniciar el pago';
            },
        };
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('redirige al pago sin prefijo para el idioma predeterminado', () => {
        const obtenerSesion: ObtenerSesionCarrito = () => 'session-123';

        RedirigirAPagament(obtenerSesion, traductor);

        expect(locationSimulada.href).toBe('/pago/session-123');
    });

    it.each(['ca', 'en', 'fr'] as const)(
        'conserva el prefijo de idioma /%s',
        (idioma) => {
            locationSimulada.pathname = `/${idioma}`;

            const obtenerSesion: ObtenerSesionCarrito = () => 'session-123';

            RedirigirAPagament(obtenerSesion, traductor);

            expect(locationSimulada.href).toBe(`/${idioma}/pago/session-123`);
        }
    );

    it('codifica la sesión antes de construir la URL', () => {
        const obtenerSesion: ObtenerSesionCarrito = () =>
            'session con espacios';

        RedirigirAPagament(obtenerSesion, traductor);

        expect(locationSimulada.href).toBe('/pago/session%20con%20espacios');
    });

    it('no redirige cuando no existe una sesión', () => {
        const obtenerSesion: ObtenerSesionCarrito = () => null;

        RedirigirAPagament(obtenerSesion, traductor);

        expect(locationSimulada.href).toBe('');
    });

    it('muestra el mensaje traducido cuando no existe una sesión', () => {
        const mensaje = document.createElement('div');
        mensaje.id = 'mensaje_error';
        document.body.appendChild(mensaje);

        const obtenerSesion: ObtenerSesionCarrito = () => null;

        RedirigirAPagament(obtenerSesion, traductor);

        expect(mensaje.textContent).toBe('Error al iniciar el pago');
        expect(llamadasTraductor).toBe(1);

        mensaje.remove();
    });

    it('no intenta traducir cuando existe una sesión', () => {
        const obtenerSesion: ObtenerSesionCarrito = () => 'session-123';

        RedirigirAPagament(obtenerSesion, traductor);

        expect(llamadasTraductor).toBe(0);
    });

    it('funciona cuando no existe el contenedor del mensaje de error', () => {
        const obtenerSesion: ObtenerSesionCarrito = () => null;

        expect(() => {
            RedirigirAPagament(obtenerSesion, traductor);
        }).not.toThrow();

        expect(locationSimulada.href).toBe('');
    });
});
