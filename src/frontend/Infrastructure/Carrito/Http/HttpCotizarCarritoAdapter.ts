import { CotizarCarritoPort } from '../../../Application/Carrito/Port/CotizarCarritoPort';

import {
    CotizarCarritoInputDTO,
    CotizarCarritoResultDTO,
    CotizarLineaDTO,
} from '../../../Application/Carrito/DTO/CotizarCarritoDTO';

import { ENDPOINTS } from '../../Shared/Http/Endpoints';

import { apiClient } from '../../Shared/Http/ApiClient';

import { isApiResponse, isRecord } from '../../Shared/Http/ApiResponse';

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

function isCotizarLinea(value: unknown): value is CotizarLineaDTO {
    if (!isRecord(value)) {
        return false;
    }

    return (
        typeof value.codigo === 'string' &&
        typeof value.descripcion === 'string' &&
        isFiniteNumber(value.cantidad) &&
        isFiniteNumber(value.iva_percent) &&
        isFiniteNumber(value.base) &&
        isFiniteNumber(value.iva) &&
        isFiniteNumber(value.total)
    );
}

function isCotizarCarritoResult(
    value: unknown
): value is CotizarCarritoResultDTO {
    if (!isRecord(value)) {
        return false;
    }

    return (
        isFiniteNumber(value.diasReserva) &&
        Array.isArray(value.lineas) &&
        value.lineas.every(isCotizarLinea) &&
        isFiniteNumber(value.subtotal) &&
        isFiniteNumber(value.iva_total) &&
        isFiniteNumber(value.total) &&
        typeof value.hash === 'string'
    );
}

export class HttpCotizarCarritoAdapter implements CotizarCarritoPort {
    public async cotizar(
        input: CotizarCarritoInputDTO
    ): Promise<CotizarCarritoResultDTO> {
        const response = await apiClient.request(
            ENDPOINTS.POST.carrito.guardarCarrito,
            {
                method: 'POST',
                body: input,
            }
        );

        if (!isApiResponse(response, isCotizarCarritoResult)) {
            throw new Error(
                'El servidor ha devuelto una respuesta de cotización inválida'
            );
        }

        if (!response.success) {
            throw new Error(
                response.errors.length > 0
                    ? response.errors.join(', ')
                    : response.message
            );
        }

        if (response.data === null) {
            throw new Error('El servidor no ha devuelto los datos del carrito');
        }

        return response.data;
    }
}
