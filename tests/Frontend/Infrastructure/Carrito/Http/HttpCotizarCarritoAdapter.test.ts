import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
    CotizarCarritoInputDTO,
    CotizarCarritoResultDTO,
} from '../../../../../src/frontend/Application/Carrito/DTO/CotizarCarritoDTO';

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

import { HttpCotizarCarritoAdapter } from '../../../../../src/frontend/Infrastructure/Carrito/Http/HttpCotizarCarritoAdapter';
import { ENDPOINTS } from '../../../../../src/frontend/Infrastructure/Shared/Http/Endpoints';

describe('HttpCotizarCarritoAdapter', () => {
    const input: CotizarCarritoInputDTO = {
        session: 'session-123',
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

    const respuestaCorrecta = {
        success: true,
        message: 'Carrito cotizado correctamente',
        errors: [],
        meta: {},
        data: resultado,
    };

    beforeEach(() => {
        mocks.request.mockReset();
    });

    it('realiza una petición POST al endpoint de cotización', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpCotizarCarritoAdapter();

        await adapter.cotizar(input);

        expect(mocks.request).toHaveBeenCalledWith(
            ENDPOINTS.POST.carrito.guardarCarrito,
            {
                method: 'POST',
                body: input,
            }
        );
    });

    it('envía todos los datos de cotización al servidor', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpCotizarCarritoAdapter();

        await adapter.cotizar(input);

        const llamada = mocks.request.mock.calls[0];

        expect(llamada[1]).toEqual({
            method: 'POST',
            body: {
                session: 'session-123',
                tipoReserva: 'diaria',
                limpieza: '1',
                seguroCancelacion: 2,
                fechaEntrada: '2026-12-10 10:00:00',
                fechaSalida: '2026-12-13 10:00:00',
            },
        });
    });

    it('devuelve los datos completos de la cotización', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).resolves.toEqual(resultado);
    });

    it('acepta una cotización sin líneas', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...resultado,
                lineas: [],
            },
        });

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).resolves.toMatchObject({
            lineas: [],
        });
    });

    it('rechaza una respuesta que no cumple ApiResponse', async () => {
        mocks.request.mockResolvedValue({
            success: true,
            data: resultado,
        });

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).rejects.toThrow(
            'El servidor ha devuelto una respuesta de cotización inválida'
        );
    });

    it('rechaza una respuesta sin el campo diasReserva', async () => {
        const resultadoInvalido = {
            lineas: resultado.lineas,
            subtotal: resultado.subtotal,
            iva_total: resultado.iva_total,
            total: resultado.total,
            hash: resultado.hash,
        };

        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: resultadoInvalido,
        });

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).rejects.toThrow(
            'El servidor ha devuelto una respuesta de cotización inválida'
        );
    });

    it('rechaza una cotización con un total de tipo incorrecto', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...resultado,
                total: '121',
            },
        });

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).rejects.toThrow(
            'El servidor ha devuelto una respuesta de cotización inválida'
        );
    });

    it('rechaza una cotización con una línea inválida', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...resultado,
                lineas: [
                    {
                        ...resultado.lineas[0],
                        cantidad: '1',
                    },
                ],
            },
        });

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).rejects.toThrow(
            'El servidor ha devuelto una respuesta de cotización inválida'
        );
    });

    it('rechaza números no finitos en los datos', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...resultado,
                subtotal: Number.POSITIVE_INFINITY,
            },
        });

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).rejects.toThrow(
            'El servidor ha devuelto una respuesta de cotización inválida'
        );
    });

    it('rechaza una respuesta con success false y errores específicos', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            success: false,
            message: 'Error al cotizar',
            errors: ['Fecha no válida', 'Horario no disponible'],
        });

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).rejects.toThrow(
            'Fecha no válida, Horario no disponible'
        );
    });

    it('utiliza el mensaje del servidor si no hay errores específicos', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            success: false,
            message: 'No se pudo calcular el presupuesto',
            errors: [],
        });

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).rejects.toThrow(
            'No se pudo calcular el presupuesto'
        );
    });

    it('rechaza una respuesta correcta sin datos', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: null,
        });

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).rejects.toThrow(
            'El servidor no ha devuelto los datos del carrito'
        );
    });

    it('propaga los errores de la petición HTTP', async () => {
        const error = new Error('Error de conexión');

        mocks.request.mockRejectedValue(error);

        const adapter = new HttpCotizarCarritoAdapter();

        await expect(adapter.cotizar(input)).rejects.toBe(error);
    });
});
