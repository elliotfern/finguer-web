import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CrearReservaDTO } from '../../../../../src/frontend/Application/Pago/DTO/CrearReservaDTO';
import { ApiHttpError } from '../../../../../src/frontend/Infrastructure/Shared/Http/ApiError';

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

import { HttpCrearReservaAdapter } from '../../../../../src/frontend/Infrastructure/Pago/Http/HttpCrearReservaAdapter';
import { ENDPOINTS } from '../../../../../src/frontend/Infrastructure/Shared/Http/Endpoints';

describe('HttpCrearReservaAdapter', () => {
    const datos: CrearReservaDTO = {
        usuarioUuidHex: '0123456789abcdef0123456789abcdef',
        localizador: 'RES-123456',
        session: 'session-123',
        vehiculo: 'Mercedes Clase A',
        matricula: '1234ABC',
        vuelo: 'IB1234',
        numeroPersonas: 2,
    };

    const payloadEsperado = {
        usuario_uuid: '01234567-89ab-cdef-0123-456789abcdef',
        localizador: 'RES-123456',
        session: 'session-123',
        vehiculo: 'Mercedes Clase A',
        matricula: '1234ABC',
        vuelo: 'IB1234',
        numeroPersonas: 2,
    };

    beforeEach(() => {
        mocks.request.mockReset();
    });

    it('envía una petición POST al endpoint de creación de reserva', async () => {
        mocks.request.mockResolvedValue({
            success: true,
            message: 'Reserva creada',
        });

        const adapter = new HttpCrearReservaAdapter();

        await adapter.crear(datos);

        expect(mocks.request).toHaveBeenCalledWith(
            ENDPOINTS.POST.reserves.CrearReserva,
            {
                method: 'POST',
                body: payloadEsperado,
            }
        );
    });

    it('convierte correctamente el UUID hexadecimal a UUID estándar', async () => {
        mocks.request.mockResolvedValue({
            success: true,
            message: 'Reserva creada',
        });

        const adapter = new HttpCrearReservaAdapter();

        await adapter.crear({
            ...datos,
            usuarioUuidHex: 'ABCDEF0123456789ABCDEF0123456789',
        });

        expect(mocks.request).toHaveBeenCalledWith(
            ENDPOINTS.POST.reserves.CrearReserva,
            {
                method: 'POST',
                body: {
                    ...payloadEsperado,
                    usuario_uuid: 'abcdef01-2345-6789-abcd-ef0123456789',
                },
            }
        );
    });

    it('devuelve el mensaje de la respuesta del servidor', async () => {
        mocks.request.mockResolvedValue({
            success: true,
            message: 'Reserva creada correctamente',
        });

        const adapter = new HttpCrearReservaAdapter();

        await expect(adapter.crear(datos)).resolves.toEqual({
            message: 'Reserva creada correctamente',
        });
    });

    it('rechaza una respuesta con estructura inválida', async () => {
        mocks.request.mockResolvedValue({
            success: true,
        });

        const adapter = new HttpCrearReservaAdapter();

        await expect(adapter.crear(datos)).rejects.toThrow(
            'El servidor ha devuelto una respuesta inválida al crear la reserva'
        );
    });

    it('rechaza una respuesta sin el campo success booleano', async () => {
        mocks.request.mockResolvedValue({
            message: 'Reserva creada',
        });

        const adapter = new HttpCrearReservaAdapter();

        await expect(adapter.crear(datos)).rejects.toThrow(
            'El servidor ha devuelto una respuesta inválida al crear la reserva'
        );
    });

    it('rechaza una reserva fallida con mensaje del servidor', async () => {
        mocks.request.mockResolvedValue({
            success: false,
            message: 'No se pudo crear la reserva',
        });

        const adapter = new HttpCrearReservaAdapter();

        await expect(adapter.crear(datos)).rejects.toThrow(
            'No se pudo crear la reserva'
        );
    });

    it('convierte un error HTTP 422 en ReservaValidationError', async () => {
        const errors = {
            matricula: {
                label: 'Matrícula',
                messages: ['La matrícula es obligatoria'],
            },
        };

        mocks.request.mockRejectedValue(
            new ApiHttpError('Error HTTP 422', 422, {
                success: false,
                message: 'Revisa los datos de la reserva',
                errors,
            })
        );

        const adapter = new HttpCrearReservaAdapter();

        await expect(adapter.crear(datos)).rejects.toMatchObject({
            name: 'ReservaValidationError',
            message: 'Revisa los datos de la reserva',
            fieldErrors: errors,
        });
    });

    it('convierte una respuesta fallida con errores de validación', async () => {
        const errors = {
            vuelo: {
                label: 'Número de vuelo',
                messages: ['El número de vuelo no es válido'],
            },
        };

        mocks.request.mockResolvedValue({
            success: false,
            message: 'Error de validación',
            errors,
        });

        const adapter = new HttpCrearReservaAdapter();

        await expect(adapter.crear(datos)).rejects.toMatchObject({
            name: 'ReservaValidationError',
            message: 'Error de validación',
            fieldErrors: errors,
        });
    });

    it('no convierte errores de validación con estructura incorrecta', async () => {
        const error = new ApiHttpError('Error HTTP 422', 422, {
            success: false,
            message: 'Error',
            errors: {
                matricula: {
                    label: 'Matrícula',
                    messages: ['Error', 123],
                },
            },
        });

        mocks.request.mockRejectedValue(error);

        const adapter = new HttpCrearReservaAdapter();

        await expect(adapter.crear(datos)).rejects.toBe(error);
    });

    it('propaga errores HTTP que no son de validación', async () => {
        const error = new ApiHttpError('Error HTTP 500', 500);

        mocks.request.mockRejectedValue(error);

        const adapter = new HttpCrearReservaAdapter();

        await expect(adapter.crear(datos)).rejects.toBe(error);
    });

    it('propaga errores de red', async () => {
        const error = new Error('Error de conexión');

        mocks.request.mockRejectedValue(error);

        const adapter = new HttpCrearReservaAdapter();

        await expect(adapter.crear(datos)).rejects.toBe(error);
    });
});
