// src/pages/home/motorReserves/carroCompraBackend.ts

import { ENDPOINTS } from '../../../../config/endpoints';
import { CotizarLinea, CotizarResponse } from '../../../../Presentation/Homepage/MotorReserves/Pressupost/MostrarPreu';

interface CarritoDataSuccess {
    diasReserva: number;
    lineas: CotizarLinea[];
    subtotal: number;
    iva_total: number;
    total: number;
    hash: string;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    errors: string[];
    meta: Record<string, unknown> | unknown[];
    data: T | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCotizarLinea(value: unknown): value is CotizarLinea {
    if (!isRecord(value)) return false;

    return (
        typeof value.codigo === 'string' &&
        typeof value.descripcion === 'string' &&
        typeof value.cantidad === 'number' &&
        typeof value.iva_percent === 'number' &&
        typeof value.base === 'number' &&
        typeof value.iva === 'number' &&
        typeof value.total === 'number'
    );
}

function isCarritoDataSuccess(value: unknown): value is CarritoDataSuccess {
    if (!isRecord(value)) return false;

    return (
        typeof value.diasReserva === 'number' &&
        Array.isArray(value.lineas) &&
        value.lineas.every(isCotizarLinea) &&
        typeof value.subtotal === 'number' &&
        typeof value.iva_total === 'number' &&
        typeof value.total === 'number' &&
        typeof value.hash === 'string'
    );
}

function isApiResponse<T>(
    value: unknown,
    isData: (data: unknown) => data is T
): value is ApiResponse<T> {
    if (!isRecord(value)) return false;

    return (
        typeof value.success === 'boolean' &&
        typeof value.message === 'string' &&
        Array.isArray(value.errors) &&
        value.errors.every((error: unknown) => typeof error === 'string') &&
        (isRecord(value.meta) || Array.isArray(value.meta)) &&
        (value.data === null || isData(value.data))
    );
}

function getOrCreateSessionKey(): string {
    const key = 'carro_session';
    let session = localStorage.getItem(key);

    if (session && session.length >= 6) {
        return session;
    }

    session = Math.random().toString(36).slice(2, 10);
    localStorage.setItem(key, session);

    return session;
}

function parseDateRangeValue(
    value: string
): { start: string; end: string } | null {
    if (!value) return null;

    const parts = value.split(' to ');

    if (parts.length !== 2) return null;

    return {
        start: parts[0].trim(),
        end: parts[1].trim(),
    };
}

function buildDateTime(dateYmd: string, hourHHmm: string): string {
    if (!dateYmd || !hourHHmm) return '';

    return `${dateYmd} ${hourHHmm}:00`;
}

function createErrorResponse(error: string): CotizarResponse {
    return {
        ok: false,
        diasReserva: 0,
        lineas: [],
        subtotal: 0,
        iva_total: 0,
        total: 0,
        error,
    };
}

export async function pressupostCarroBackend(): Promise<CotizarResponse> {
    const tipoReservaEl = document.getElementById(
        'tipo_reserva'
    ) as HTMLSelectElement | null;

    const limpiezaEl = document.getElementById(
        'limpieza'
    ) as HTMLSelectElement | null;

    const fechaEl = document.getElementById(
        'fecha_reserva'
    ) as HTMLInputElement | null;

    const horaEntradaEl = document.getElementById(
        'horaEntrada'
    ) as HTMLSelectElement | null;

    const horaSalidaEl = document.getElementById(
        'horaSalida'
    ) as HTMLSelectElement | null;

    const seguroSiEl = document.getElementById(
        'seguroSi'
    ) as HTMLInputElement | null;

    const seguroNoEl = document.getElementById(
        'seguroNo'
    ) as HTMLInputElement | null;

    if (
        !tipoReservaEl ||
        !limpiezaEl ||
        !fechaEl ||
        !horaEntradaEl ||
        !horaSalidaEl ||
        !seguroSiEl ||
        !seguroNoEl
    ) {
        return createErrorResponse('Faltan elementos del formulario');
    }

    const rango = parseDateRangeValue(fechaEl.value);

    if (!rango) {
        return createErrorResponse('Selecciona fechas');
    }

    const horaEntrada = horaEntradaEl.value;
    const horaSalida = horaSalidaEl.value;

    if (!horaEntrada || !horaSalida) {
        return createErrorResponse('Selecciona horas');
    }

    const tipoReserva = tipoReservaEl.value;
    const limpieza = limpiezaEl.value;
    const seguroCancelacion = seguroSiEl.checked ? 1 : 2;

    const session = getOrCreateSessionKey();

    const payload = {
        session,
        tipoReserva,
        limpieza,
        seguroCancelacion,
        fechaEntrada: buildDateTime(rango.start, horaEntrada),
        fechaSalida: buildDateTime(rango.end, horaSalida),
    };

    let resp: Response;

    try {
        resp = await fetch(ENDPOINTS.POST.carrito.guardarCarrito, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });
    } catch {
        return createErrorResponse('No se pudo conectar con el servidor');
    }

    let json: unknown;

    try {
        json = await resp.json();
    } catch {
        return createErrorResponse(`HTTP ${resp.status} al cotizar`);
    }

    if (!isApiResponse(json, isCarritoDataSuccess)) {
        return createErrorResponse(
            resp.ok
                ? 'Respuesta inválida del servidor'
                : `HTTP ${resp.status} al cotizar`
        );
    }

    if (!json.success) {
        return createErrorResponse(
            json.errors.length > 0 ? json.errors.join(', ') : json.message
        );
    }

    if (json.data === null) {
        return createErrorResponse(
            'El servidor no ha devuelto los datos del carrito'
        );
    }

    return {
        ok: true,
        diasReserva: json.data.diasReserva,
        lineas: json.data.lineas,
        subtotal: json.data.subtotal,
        iva_total: json.data.iva_total,
        total: json.data.total,
        hash: json.data.hash,
    };
}
