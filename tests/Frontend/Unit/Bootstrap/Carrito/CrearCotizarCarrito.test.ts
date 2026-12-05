/** @vitest-environment jsdom */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CotizarCarritoResultDTO } from '../../../../../src/frontend/Application/Carrito/DTO/CotizarCarritoDTO';
import type { DatosFormularioCarrito } from '../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pressupost/LeerDatosFormularioCarrito';

const mocks = vi.hoisted(() => ({
    request: vi.fn(),
}));

vi.mock(
    '../../../../../src/frontend/Infrastructure/Shared/Http/ApiClient',
    () => ({
        apiClient: {
            request: mocks.request,
        },
    })
);

vi.mock(
    '../../../../../src/frontend/Infrastructure/Shared/Config/Environment',
    () => ({
        API_URL: 'https://legacy.test/api',
        API_URL_SYMFONY: 'https://api.test/api',
        WEB_BASE: 'https://web.test',
        ENTORNO: 'local',
        redsysUrl: 'https://redsys.test',
    })
);

import { crearCotizarCarrito } from '../../../../../src/frontend/Bootstrap/Carrito/CrearCotizarCarrito';
import { ENDPOINTS } from '../../../../../src/frontend/Infrastructure/Shared/Http/Endpoints';

describe('crearCotizarCarrito', () => {
    const datosFormulario: DatosFormularioCarrito = {
        tipoReserva: 'diaria',
        limpieza: '1',
        seguroCancelacion: 2,
        fechaEntrada: '2026-12-10 10:00:00',
        fechaSalida: '2026-12-13 10:00:00',
    };

    const resultado: CotizarCarritoResultDTO = {
        diasReserva: 3,
        lineas: [
            {
                codigo: 'PARKING',
                descripcion: 'Parking',
                cantidad: 1,
                iva_percent: 21,
                base: 100,
                iva: 21,
                total: 121,
            },
        ],
        subtotal: 100,
        iva_total: 21,
        total: 121,
        hash: 'hash-123',
    };

    beforeEach(() => {
        localStorage.clear();
        mocks.request.mockReset();
        mocks.request.mockResolvedValue({
            success: true,
            message: 'Carrito cotizado correctamente',
            errors: [],
            meta: {},
            data: resultado,
        });
    });

    it('crea una sesión y la utiliza al realizar la primera cotización', async () => {
        const dependencies = crearCotizarCarrito();

        expect(dependencies.obtenerSesionCarrito()).toBeNull();

        const cotizacion = await dependencies.cotizarCarrito(datosFormulario);

        const session = dependencies.obtenerSesionCarrito();

        expect(session).not.toBeNull();
        expect(session).toHaveLength(8);
        expect(localStorage.getItem('carro_session')).toBe(session);

        expect(mocks.request).toHaveBeenCalledWith(
            ENDPOINTS.POST.carrito.guardarCarrito,
            {
                method: 'POST',
                body: {
                    ...datosFormulario,
                    session,
                },
            }
        );

        expect(cotizacion).toEqual(resultado);
    });

    it('reutiliza la misma sesión en las cotizaciones posteriores', async () => {
        const dependencies = crearCotizarCarrito();

        await dependencies.cotizarCarrito(datosFormulario);

        const primeraSesion = dependencies.obtenerSesionCarrito();

        await dependencies.cotizarCarrito({
            ...datosFormulario,
            fechaSalida: '2026-12-14 10:00:00',
        });

        const segundaSesion = dependencies.obtenerSesionCarrito();

        expect(primeraSesion).not.toBeNull();
        expect(segundaSesion).toBe(primeraSesion);
        expect(mocks.request).toHaveBeenCalledTimes(2);

        expect(mocks.request.mock.calls[1][1]).toEqual({
            method: 'POST',
            body: {
                ...datosFormulario,
                fechaSalida: '2026-12-14 10:00:00',
                session: primeraSesion,
            },
        });
    });

    it('propaga los errores del proceso de cotización', async () => {
        const error = new Error('Error al cotizar el carrito');

        mocks.request.mockRejectedValue(error);

        const dependencies = crearCotizarCarrito();

        await expect(dependencies.cotizarCarrito(datosFormulario)).rejects.toBe(
            error
        );
    });
});
