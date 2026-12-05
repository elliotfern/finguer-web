import { beforeEach, describe, expect, it, vi } from 'vitest';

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

import { HttpPrepararPagoRedsysAdapter } from '../../../../../src/frontend/Infrastructure/Pago/Http/HttpPrepararPagoRedsysAdapter';
import { ENDPOINTS } from '../../../../../src/frontend/Infrastructure/Shared/Http/Endpoints';

describe('HttpPrepararPagoRedsysAdapter', () => {
    const session = 'session-123';

    const datosRedsys = {
        params: 'merchant-parameters',
        signature: 'merchant-signature',
        idReserva: 'RES-123456',
    };

    const respuestaCorrecta = {
        success: true,
        message: 'Pago preparado',
        errors: [],
        meta: {},
        data: datosRedsys,
    };

    beforeEach(() => {
        mocks.request.mockReset();
    });

    it('envía una petición POST al endpoint de Redsys', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await adapter.preparar(session);

        expect(mocks.request).toHaveBeenCalledWith(
            ENDPOINTS.POST.pago.pagamentRedsysTargeta,
            {
                method: 'POST',
                body: {
                    session,
                },
            }
        );
    });

    it('devuelve los parámetros necesarios para realizar el pago', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await expect(adapter.preparar(session)).resolves.toEqual(datosRedsys);
    });

    it('rechaza una respuesta que no cumple ApiResponse', async () => {
        mocks.request.mockResolvedValue({
            success: true,
            data: datosRedsys,
        });

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await expect(adapter.preparar(session)).rejects.toThrow(
            'El servidor ha devuelto una respuesta inválida al preparar el pago'
        );
    });

    it('rechaza una respuesta con params inválido', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...datosRedsys,
                params: 123,
            },
        });

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await expect(adapter.preparar(session)).rejects.toThrow(
            'El servidor ha devuelto una respuesta inválida al preparar el pago'
        );
    });

    it('rechaza una respuesta con signature inválida', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...datosRedsys,
                signature: null,
            },
        });

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await expect(adapter.preparar(session)).rejects.toThrow(
            'El servidor ha devuelto una respuesta inválida al preparar el pago'
        );
    });

    it('rechaza una respuesta con idReserva inválido', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                ...datosRedsys,
                idReserva: 123,
            },
        });

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await expect(adapter.preparar(session)).rejects.toThrow(
            'El servidor ha devuelto una respuesta inválida al preparar el pago'
        );
    });

    it('rechaza una respuesta fallida con los errores del servidor', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            success: false,
            message: 'No se pudo preparar el pago',
            errors: ['Error de configuración', 'No se pudo generar la firma'],
            data: null,
        });

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await expect(adapter.preparar(session)).rejects.toThrow(
            'Error de configuración, No se pudo generar la firma'
        );
    });

    it('utiliza el mensaje del servidor si no hay errores específicos', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            success: false,
            message: 'No se pudo preparar el pago',
            errors: [],
            data: null,
        });

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await expect(adapter.preparar(session)).rejects.toThrow(
            'No se pudo preparar el pago'
        );
    });

    it('utiliza el mensaje genérico si el servidor no devuelve mensaje ni errores', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            success: false,
            message: '',
            errors: [],
            data: null,
        });

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await expect(adapter.preparar(session)).rejects.toThrow(
            'No se pudo preparar el pago con Redsys'
        );
    });

    it('propaga los errores de la petición HTTP', async () => {
        const error = new Error('Error de conexión');

        mocks.request.mockRejectedValue(error);

        const adapter = new HttpPrepararPagoRedsysAdapter();

        await expect(adapter.preparar(session)).rejects.toBe(error);
    });
});
