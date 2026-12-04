import type {
    CrearReservaDTO,
    CrearReservaResultadoDTO,
} from '../../../Application/Pago/DTO/CrearReservaDTO';

import type { CrearReservaPort } from '../../../Application/Pago/Port/CrearReservaPort';

import {
    ReservaValidationError,
    type ReservaFieldError,
    type ReservaValidationErrors,
} from '../../../Application/Pago/Exception/ReservaValidationError';

import { apiClient } from '../../Shared/Http/ApiClient';
import { ApiHttpError } from '../../Shared/Http/ApiError';
import { isRecord } from '../../Shared/Http/ApiResponse';
import { ENDPOINTS } from '../../Shared/Http/Endpoints';

interface CrearReservaResponse {
    success: boolean;
    message: string;
    errors: unknown;
}

function isReservaFieldError(value: unknown): value is ReservaFieldError {
    return (
        isRecord(value) &&
        typeof value.label === 'string' &&
        Array.isArray(value.messages) &&
        value.messages.every((message: unknown) => typeof message === 'string')
    );
}

function isReservaValidationErrors(
    value: unknown
): value is ReservaValidationErrors {
    return isRecord(value) && Object.values(value).every(isReservaFieldError);
}

function obtenerErrorValidacion(value: unknown): ReservaValidationError | null {
    if (
        !isRecord(value) ||
        value.success !== false ||
        typeof value.message !== 'string' ||
        !isReservaValidationErrors(value.errors)
    ) {
        return null;
    }

    return new ReservaValidationError(value.message, value.errors);
}

function convertirHexAUuid(hex: string): string {
    const limpio = hex.toLowerCase();

    return [
        limpio.slice(0, 8),
        limpio.slice(8, 12),
        limpio.slice(12, 16),
        limpio.slice(16, 20),
        limpio.slice(20, 32),
    ].join('-');
}

function esCrearReservaResponse(value: unknown): value is CrearReservaResponse {
    return (
        isRecord(value) &&
        typeof value.success === 'boolean' &&
        typeof value.message === 'string'
    );
}

export class HttpCrearReservaAdapter implements CrearReservaPort {
    public async crear(
        datos: CrearReservaDTO
    ): Promise<CrearReservaResultadoDTO> {
        const payload = {
            usuario_uuid: convertirHexAUuid(datos.usuarioUuidHex),
            localizador: datos.localizador,
            session: datos.session,
            vehiculo: datos.vehiculo,
            matricula: datos.matricula,
            vuelo: datos.vuelo,
            numeroPersonas: datos.numeroPersonas,
        };

        let responseData: unknown;

        try {
            responseData = await apiClient.request(
                ENDPOINTS.POST.reserves.CrearReserva,
                {
                    method: 'POST',
                    body: payload,
                }
            );
        } catch (error: unknown) {
            if (error instanceof ApiHttpError) {
                const validationError = obtenerErrorValidacion(
                    error.responseData
                );

                if (validationError !== null) {
                    throw validationError;
                }
            }

            throw error;
        }

        if (!esCrearReservaResponse(responseData)) {
            throw new Error(
                'El servidor ha devuelto una respuesta inválida al crear la reserva'
            );
        }

        if (!responseData.success) {
            const validationError = obtenerErrorValidacion(responseData);

            if (validationError !== null) {
                throw validationError;
            }

            throw new Error(
                responseData.message || 'No se pudo crear la reserva'
            );
        }

        return {
            message: responseData.message,
        };
    }
}
