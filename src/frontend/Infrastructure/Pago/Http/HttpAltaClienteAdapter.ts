import type {
    AltaClienteDTO,
    AltaClienteResultadoDTO,
} from '../../../Application/Pago/DTO/AltaClienteDTO';
import type { AltaClientePort } from '../../../Application/Pago/Port/AltaClientePort';

import {
    AltaClienteValidationError,
    type AltaClienteFieldError,
    type AltaClienteValidationErrors,
} from '../../../Application/Pago/Exception/AltaClienteValidationError';

import { apiClient } from '../../Shared/Http/ApiClient';
import { ApiHttpError } from '../../Shared/Http/ApiError';
import { isApiResponse, isRecord } from '../../Shared/Http/ApiResponse';
import { ENDPOINTS } from '../../Shared/Http/Endpoints';

interface AltaClienteResponse {
    usuario_uuid_hex: string;
}

function isAltaClienteResponse(value: unknown): value is AltaClienteResponse {
    return isRecord(value) && typeof value.usuario_uuid_hex === 'string';
}

function isAltaClienteFieldError(
    value: unknown
): value is AltaClienteFieldError {
    return (
        isRecord(value) &&
        typeof value.label === 'string' &&
        Array.isArray(value.messages) &&
        value.messages.every((message: unknown) => typeof message === 'string')
    );
}

function isAltaClienteValidationErrors(
    value: unknown
): value is AltaClienteValidationErrors {
    return (
        isRecord(value) && Object.values(value).every(isAltaClienteFieldError)
    );
}

function obtenerErrorValidacion(
    error: unknown
): AltaClienteValidationError | null {
    if (!(error instanceof ApiHttpError) || error.status !== 422) {
        return null;
    }

    const response = error.responseData;

    if (
        !isRecord(response) ||
        typeof response.success !== 'boolean' ||
        typeof response.message !== 'string' ||
        response.success ||
        !isAltaClienteValidationErrors(response.errors)
    ) {
        return null;
    }

    return new AltaClienteValidationError(
        response.message || 'Revisa los campos del formulario',
        response.errors
    );
}

export class HttpAltaClienteAdapter implements AltaClientePort {
    public async crear(
        datos: AltaClienteDTO
    ): Promise<AltaClienteResultadoDTO> {
        let responseData: unknown;

        try {
            responseData = await apiClient.request(
                ENDPOINTS.POST.clients.altaClient,
                {
                    method: 'POST',
                    body: datos,
                }
            );
        } catch (error: unknown) {
            const validationError = obtenerErrorValidacion(error);

            if (validationError !== null) {
                throw validationError;
            }

            throw error;
        }

        if (!isApiResponse(responseData, isAltaClienteResponse)) {
            throw new Error(
                'El servidor ha devuelto una respuesta inválida al crear el cliente'
            );
        }

        if (!responseData.success) {
            throw new Error(
                responseData.message || 'No se pudo crear el cliente'
            );
        }

        if (responseData.data === null) {
            throw new Error('El servidor no ha devuelto los datos del cliente');
        }

        return {
            usuarioUuidHex: responseData.data.usuario_uuid_hex,
        };
    }
}
