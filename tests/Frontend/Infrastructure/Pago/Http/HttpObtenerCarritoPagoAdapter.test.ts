import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CarritoPagoDTO } from '../../../../../src/frontend/Application/Pago/DTO/CarritoPagoDTO';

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

import { HttpObtenerCarritoPagoAdapter } from '../../../../../src/frontend/Infrastructure/Pago/Http/HttpObtenerCarritoPagoAdapter';
import { ENDPOINTS } from '../../../../../src/frontend/Infrastructure/Shared/Http/Endpoints';

describe('HttpObtenerCarritoPagoAdapter', () => {
    const carrito: CarritoPagoDTO = {
        session: 'session-123',
        subtotal: 100,
        iva_total: 21,
        total: 121,
        hash: 'hash-123',
        updated_at: '2026-12-05T10:00:00Z',
        snapshot: {
            diasReserva: 3,
            seleccion: {
                tipoReserva: 'parking',
                limpieza: 'si',
                seguroCancelacion: true,
                fechaEntrada: '2026-12-10',
                fechaSalida: '2026-12-13',
            },
            lineas: [
                {
                    codigo: 'PARKING',
                    descripcion: 'Estacionamiento',
                    cantidad: 1,
                    iva_percent: 21,
                    base: 100,
                    iva: 21,
                    total: 121,
                },
            ],
            totales: {
                subtotal_sin_iva: 100,
                iva_total: 21,
                total_con_iva: 121,
            },
        },
    };

    const respuestaCorrecta = {
        success: true,
        message: 'Carrito obtenido',
        errors: [],
        meta: {},
        data: carrito,
    };

    beforeEach(() => {
        mocks.request.mockReset();
    });

    it('realiza una petición GET al endpoint del carrito', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await adapter.obtener('session-123');

        const llamada = mocks.request.mock.calls[0];

        expect(llamada[0]).toBe(
            `${ENDPOINTS.GET.carrito.obtenerCarrito}?session=session-123`
        );
        expect(llamada[1]).toBeUndefined();
    });

    it('codifica correctamente el identificador de sesión en la URL', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await adapter.obtener('session con espacios&valor');

        const url = new URL(String(mocks.request.mock.calls[0][0]));

        expect(url.searchParams.get('session')).toBe(
            'session con espacios&valor'
        );
    });

    it('devuelve los datos completos del carrito', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).resolves.toEqual(carrito);
    });

    it('acepta updated_at con valor null', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...carrito,
                updated_at: null,
            },
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).resolves.toMatchObject({
            updated_at: null,
        });
    });

    it('acepta un snapshot sin campos opcionales', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...carrito,
                snapshot: {},
            },
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).resolves.toMatchObject({
            snapshot: {},
        });
    });

    it('acepta los tipos permitidos para seguroCancelacion', async () => {
        for (const seguroCancelacion of ['si', 1, true]) {
            mocks.request.mockResolvedValue({
                ...respuestaCorrecta,
                data: {
                    ...carrito,
                    snapshot: {
                        seleccion: {
                            seguroCancelacion,
                        },
                    },
                },
            });

            const adapter = new HttpObtenerCarritoPagoAdapter();

            await expect(adapter.obtener('session-123')).resolves.toMatchObject(
                {
                    snapshot: {
                        seleccion: {
                            seguroCancelacion,
                        },
                    },
                }
            );
        }
    });

    it('rechaza una respuesta que no cumple ApiResponse', async () => {
        mocks.request.mockResolvedValue({
            success: true,
            data: carrito,
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toThrow(
            'El servidor ha devuelto una respuesta de carrito inválida'
        );
    });

    it('rechaza un carrito con subtotal de tipo incorrecto', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...carrito,
                subtotal: '100',
            },
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toThrow(
            'El servidor ha devuelto una respuesta de carrito inválida'
        );
    });

    it('rechaza un carrito con una línea inválida', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...carrito,
                snapshot: {
                    lineas: [
                        {
                            codigo: 'PARKING',
                            descripcion: 'Estacionamiento',
                            cantidad: '1',
                            iva_percent: 21,
                            base: 100,
                            iva: 21,
                            total: 121,
                        },
                    ],
                },
            },
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toThrow(
            'El servidor ha devuelto una respuesta de carrito inválida'
        );
    });

    it('rechaza un carrito con una selección inválida', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...carrito,
                snapshot: {
                    seleccion: {
                        tipoReserva: 123,
                    },
                },
            },
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toThrow(
            'El servidor ha devuelto una respuesta de carrito inválida'
        );
    });

    it('rechaza un carrito con totales inválidos', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...carrito,
                snapshot: {
                    totales: {
                        subtotal_sin_iva: '100',
                    },
                },
            },
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toThrow(
            'El servidor ha devuelto una respuesta de carrito inválida'
        );
    });

    it('rechaza números no finitos en los datos del carrito', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...carrito,
                total: Number.POSITIVE_INFINITY,
            },
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toThrow(
            'El servidor ha devuelto una respuesta de carrito inválida'
        );
    });

    it('devuelve los errores del servidor cuando success es false', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            success: false,
            message: 'Error al obtener el carrito',
            errors: ['Sesión caducada', 'Carrito no encontrado'],
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toThrow(
            'Sesión caducada, Carrito no encontrado'
        );
    });

    it('utiliza el mensaje del servidor si no hay errores específicos', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            success: false,
            message: 'No se pudo obtener el carrito',
            errors: [],
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toThrow(
            'No se pudo obtener el carrito'
        );
    });

    it('rechaza una respuesta correcta sin datos de carrito', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: null,
        });

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toThrow(
            'El servidor no ha devuelto los datos del carrito'
        );
    });

    it('propaga los errores de la petición HTTP', async () => {
        const error = new Error('Error de conexión');

        mocks.request.mockRejectedValue(error);

        const adapter = new HttpObtenerCarritoPagoAdapter();

        await expect(adapter.obtener('session-123')).rejects.toBe(error);
    });
});
