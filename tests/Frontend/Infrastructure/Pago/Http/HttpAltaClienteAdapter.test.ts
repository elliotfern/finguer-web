import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AltaClienteDTO } from '../../../../../src/frontend/Application/Pago/DTO/AltaClienteDTO';
import { AltaClienteValidationError } from '../../../../../src/frontend/Application/Pago/Exception/AltaClienteValidationError';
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

import { HttpAltaClienteAdapter } from '../../../../../src/frontend/Infrastructure/Pago/Http/HttpAltaClienteAdapter';
import { ENDPOINTS } from '../../../../../src/frontend/Infrastructure/Shared/Http/Endpoints';

describe('HttpAltaClienteAdapter', () => {
    const datos: AltaClienteDTO = {
        nombre: 'Elliot Example',
        telefono: '+34 600 123 456',
        email: 'elliot@example.com',
        empresa: '',
        nif: '',
        direccion: '',
        ciudad: '',
        codigo_postal: '',
        pais: '',
    };

    const uuid = '0123456789abcdef0123456789abcdef';

    const respuestaCorrecta = {
        success: true,
        message: 'Cliente creado correctamente',
        errors: [],
        meta: {},
        data: {
            usuario_uuid_hex: uuid,
        },
    };

    beforeEach(() => {
        mocks.request.mockReset();
    });

    it('envía una petición POST al endpoint de alta de cliente', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpAltaClienteAdapter();

        await adapter.crear(datos);

        expect(mocks.request).toHaveBeenCalledWith(
            ENDPOINTS.POST.clients.altaClient,
            {
                method: 'POST',
                body: datos,
            }
        );
    });

    it('devuelve el UUID hexadecimal del cliente creado', async () => {
        mocks.request.mockResolvedValue(respuestaCorrecta);

        const adapter = new HttpAltaClienteAdapter();

        await expect(adapter.crear(datos)).resolves.toEqual({
            usuarioUuidHex: uuid,
        });
    });

    it('rechaza una respuesta que no cumple la estructura ApiResponse', async () => {
        mocks.request.mockResolvedValue({
            success: true,
            data: {
                usuario_uuid_hex: uuid,
            },
        });

        const adapter = new HttpAltaClienteAdapter();

        await expect(adapter.crear(datos)).rejects.toThrow(
            'El servidor ha devuelto una respuesta inválida al crear el cliente'
        );
    });

    it('rechaza una respuesta con un UUID de tipo incorrecto', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: {
                usuario_uuid_hex: 123,
            },
        });

        const adapter = new HttpAltaClienteAdapter();

        await expect(adapter.crear(datos)).rejects.toThrow(
            'El servidor ha devuelto una respuesta inválida al crear el cliente'
        );
    });

    it('rechaza una respuesta sin datos de cliente', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            data: null,
        });

        const adapter = new HttpAltaClienteAdapter();

        await expect(adapter.crear(datos)).rejects.toThrow(
            'El servidor no ha devuelto los datos del cliente'
        );
    });

    it('utiliza el mensaje del servidor cuando el alta falla', async () => {
        mocks.request.mockResolvedValue({
            ...respuestaCorrecta,
            success: false,
            message: 'No se pudo registrar el cliente',
            data: null,
        });

        const adapter = new HttpAltaClienteAdapter();

        await expect(adapter.crear(datos)).rejects.toThrow(
            'No se pudo registrar el cliente'
        );
    });

    it('convierte un error HTTP 422 en AltaClienteValidationError', async () => {
        const responseData = {
            success: false,
            message: 'Revisa los datos del cliente',
            errors: {
                email: {
                    label: 'Correo electrónico',
                    messages: ['El correo electrónico no es válido'],
                },
            },
        };

        mocks.request.mockRejectedValue(
            new ApiHttpError('Error HTTP 422', 422, responseData)
        );

        const adapter = new HttpAltaClienteAdapter();

        await expect(adapter.crear(datos)).rejects.toMatchObject({
            name: 'AltaClienteValidationError',
            message: 'Revisa los datos del cliente',
            fieldErrors: responseData.errors,
        });
    });

    it('conserva los mensajes de validación de varios campos', async () => {
        const errors = {
            email: {
                label: 'Correo electrónico',
                messages: ['Correo no válido'],
            },
            telefono: {
                label: 'Teléfono',
                messages: ['Teléfono obligatorio', 'Formato incorrecto'],
            },
        };

        mocks.request.mockRejectedValue(
            new ApiHttpError('Error HTTP 422', 422, {
                success: false,
                message: 'Hay errores de validación',
                errors,
            })
        );

        const adapter = new HttpAltaClienteAdapter();

        try {
            await adapter.crear(datos);
            throw new Error('Se esperaba un error de validación');
        } catch (error: unknown) {
            expect(error).toBeInstanceOf(AltaClienteValidationError);

            if (!(error instanceof AltaClienteValidationError)) {
                throw error;
            }

            expect(error.fieldErrors).toEqual(errors);
        }
    });

    it('no convierte un error 422 con estructura inválida', async () => {
        const error = new ApiHttpError('Error HTTP 422', 422, {
            success: false,
            message: 'Error',
            errors: {
                email: {
                    label: 'Correo',
                    messages: ['Error', 123],
                },
            },
        });

        mocks.request.mockRejectedValue(error);

        const adapter = new HttpAltaClienteAdapter();

        await expect(adapter.crear(datos)).rejects.toBe(error);
    });

    it('propaga los errores HTTP que no son 422', async () => {
        const error = new ApiHttpError('Error HTTP 500', 500);

        mocks.request.mockRejectedValue(error);

        const adapter = new HttpAltaClienteAdapter();

        await expect(adapter.crear(datos)).rejects.toBe(error);
    });

    it('propaga los errores de red', async () => {
        const error = new Error('Error de conexión');

        mocks.request.mockRejectedValue(error);

        const adapter = new HttpAltaClienteAdapter();

        await expect(adapter.crear(datos)).rejects.toBe(error);
    });
});
