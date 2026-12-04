import type {
    CarritoPagoDTO,
    CarritoPagoLineaDTO,
    CarritoPagoSeleccionDTO,
    CarritoPagoSnapshotDTO,
    CarritoPagoTotalesDTO,
} from '../../../Application/Pago/DTO/CarritoPagoDTO';

import type { ObtenerCarritoPagoPort } from '../../../Application/Pago/Port/ObtenerCarritoPagoPort';

import { apiClient } from '../../Shared/Http/ApiClient';
import { isApiResponse, isRecord } from '../../Shared/Http/ApiResponse';
import { ENDPOINTS } from '../../Shared/Http/Endpoints';

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value);
}

function isOptionalString(value: unknown): boolean {
    return value === undefined || typeof value === 'string';
}

function isOptionalNumber(value: unknown): boolean {
    return value === undefined || isFiniteNumber(value);
}

function isCarritoPagoLinea(value: unknown): value is CarritoPagoLineaDTO {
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

function isCarritoPagoSeleccion(
    value: unknown
): value is CarritoPagoSeleccionDTO {
    if (!isRecord(value)) {
        return false;
    }

    const seguro = value.seguroCancelacion;

    return (
        isOptionalString(value.tipoReserva) &&
        isOptionalString(value.limpieza) &&
        (seguro === undefined ||
            typeof seguro === 'string' ||
            typeof seguro === 'number' ||
            typeof seguro === 'boolean') &&
        isOptionalString(value.fechaEntrada) &&
        isOptionalString(value.fechaSalida)
    );
}

function isCarritoPagoTotales(value: unknown): value is CarritoPagoTotalesDTO {
    if (!isRecord(value)) {
        return false;
    }

    return (
        isOptionalNumber(value.subtotal_sin_iva) &&
        isOptionalNumber(value.iva_total) &&
        isOptionalNumber(value.total_con_iva)
    );
}

function isCarritoPagoSnapshot(
    value: unknown
): value is CarritoPagoSnapshotDTO {
    if (!isRecord(value)) {
        return false;
    }

    const seleccionValida =
        value.seleccion === undefined ||
        isCarritoPagoSeleccion(value.seleccion);

    const lineasValidas =
        value.lineas === undefined ||
        (Array.isArray(value.lineas) && value.lineas.every(isCarritoPagoLinea));

    const totalesValidos =
        value.totales === undefined || isCarritoPagoTotales(value.totales);

    return (
        isOptionalNumber(value.diasReserva) &&
        seleccionValida &&
        lineasValidas &&
        totalesValidos
    );
}

function isCarritoPago(value: unknown): value is CarritoPagoDTO {
    if (!isRecord(value)) {
        return false;
    }

    return (
        typeof value.session === 'string' &&
        isFiniteNumber(value.subtotal) &&
        isFiniteNumber(value.iva_total) &&
        isFiniteNumber(value.total) &&
        typeof value.hash === 'string' &&
        (typeof value.updated_at === 'string' || value.updated_at === null) &&
        isCarritoPagoSnapshot(value.snapshot)
    );
}

export class HttpObtenerCarritoPagoAdapter implements ObtenerCarritoPagoPort {
    public async obtener(session: string): Promise<CarritoPagoDTO> {
        const url = new URL(ENDPOINTS.GET.carrito.obtenerCarrito);

        url.searchParams.set('session', session);

        const response = await apiClient.request(url.toString());

        if (!isApiResponse(response, isCarritoPago)) {
            throw new Error(
                'El servidor ha devuelto una respuesta de carrito inválida'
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
