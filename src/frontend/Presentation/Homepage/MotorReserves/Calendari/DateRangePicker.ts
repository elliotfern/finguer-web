import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.css';
import type { Options } from 'flatpickr/dist/types/options';
import { ENDPOINTS } from '../../../../Infrastructure/Shared/Http/Endpoints';
import type { Traductor } from '../../../Shared/I18n/Traductor';
import { resetContadores } from '../Formulari/ResetContadores';
import type { CotizarCarrito } from '../Pressupost/CotizarCarrito';
import {
    cancelarPressupost,
    schedulePressupost,
} from '../Pressupost/SchedulePressupost';
import { avisEspecialTancamentParking } from './AvisEspecialTancamentParking';

interface FechaNoDisponible {
    dia: number;
    mes: number;
}

interface ConfiguracionReserva {
    fechaMinima: string;
    fechaMaxima: string;
    fechasNoDisponibles: FechaNoDisponible[];
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    errors: string[];
    meta: Record<string, unknown>;
    data: T | null;
}

const CONFIGURACION_FALLBACK: ConfiguracionReserva = {
    fechaMinima: (() => {
        const d = new Date();
        d.setDate(d.getDate() + 2);
        return d.toISOString().slice(0, 10);
    })(),
    fechaMaxima: '2027-12-31',
    fechasNoDisponibles: [
        { dia: 25, mes: 12 },
        { dia: 26, mes: 12 },
        { dia: 31, mes: 12 },
        { dia: 1, mes: 1 },
    ],
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const isFechaNoDisponible = (value: unknown): value is FechaNoDisponible => {
    if (!isRecord(value)) return false;

    return (
        typeof value.dia === 'number' &&
        Number.isInteger(value.dia) &&
        value.dia >= 1 &&
        value.dia <= 31 &&
        typeof value.mes === 'number' &&
        Number.isInteger(value.mes) &&
        value.mes >= 1 &&
        value.mes <= 12
    );
};

const isConfiguracionReserva = (
    value: unknown
): value is ConfiguracionReserva => {
    if (!isRecord(value)) return false;

    return (
        typeof value.fechaMinima === 'string' &&
        typeof value.fechaMaxima === 'string' &&
        Array.isArray(value.fechasNoDisponibles) &&
        value.fechasNoDisponibles.every(isFechaNoDisponible)
    );
};

const isApiResponse = <T>(
    value: unknown,
    isData: (data: unknown) => data is T
): value is ApiResponse<T> => {
    if (!isRecord(value)) return false;

    return (
        typeof value.success === 'boolean' &&
        typeof value.message === 'string' &&
        Array.isArray(value.errors) &&
        typeof value.meta === 'object' &&
        value.meta !== null &&
        isData(value.data)
    );
};

async function getConfiguracionReserva(): Promise<ConfiguracionReserva> {
    try {
        const res = await fetch(ENDPOINTS.GET.catalogo.configuracionReserva);

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const payload: unknown = await res.json();

        if (!isApiResponse(payload, isConfiguracionReserva)) {
            throw new Error('Formato de respuesta de API no válido');
        }

        if (!payload.success || payload.data === null) {
            throw new Error(payload.errors.join(', ') || payload.message);
        }

        return payload.data;
    } catch (err) {
        console.error(
            'No se pudo cargar la configuración de reserva, usando valores por defecto:',
            err
        );

        return CONFIGURACION_FALLBACK;
    }
}

function obtenerNombresDias(idioma: string): {
    shorthand: [string, string, string, string, string, string, string];
    longhand: [string, string, string, string, string, string, string];
} {
    const fechaBase = Date.UTC(2024, 0, 7);

    const fechas = Array.from(
        { length: 7 },
        (_, indice) => new Date(fechaBase + indice * 24 * 60 * 60 * 1000)
    );

    const shorthand = fechas.map((fecha) =>
        new Intl.DateTimeFormat(idioma, {
            weekday: 'short',
            timeZone: 'UTC',
        }).format(fecha)
    );

    const longhand = fechas.map((fecha) =>
        new Intl.DateTimeFormat(idioma, {
            weekday: 'long',
            timeZone: 'UTC',
        }).format(fecha)
    );

    return {
        shorthand: shorthand as [
            string,
            string,
            string,
            string,
            string,
            string,
            string,
        ],
        longhand: longhand as [
            string,
            string,
            string,
            string,
            string,
            string,
            string,
        ],
    };
}

function obtenerNombresMeses(idioma: string): {
    shorthand: [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
    ];
    longhand: [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        string,
    ];
} {
    const fechas = Array.from(
        { length: 12 },
        (_, mes) => new Date(Date.UTC(2024, mes, 1))
    );

    const shorthand = fechas.map((fecha) =>
        new Intl.DateTimeFormat(idioma, {
            month: 'short',
            timeZone: 'UTC',
        }).format(fecha)
    );

    const longhand = fechas.map((fecha) =>
        new Intl.DateTimeFormat(idioma, {
            month: 'long',
            timeZone: 'UTC',
        }).format(fecha)
    );

    return {
        shorthand: shorthand as [
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
        ],
        longhand: longhand as [
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
            string,
        ],
    };
}

export const DateRangePicker = async (
    cotizarCarrito: CotizarCarrito,
    traductor: Traductor
): Promise<void> => {
    const fechaReservaElement = document.querySelector(
        '#fecha_reserva'
    ) as HTMLElement | null;

    if (!fechaReservaElement) return;

    const config = await getConfiguracionReserva();

    const esFechaNoDisponible = (fecha: Date): boolean =>
        config.fechasNoDisponibles.some(
            (f) => fecha.getDate() === f.dia && fecha.getMonth() + 1 === f.mes
        );

    const weekdays = obtenerNombresDias(traductor.idioma);
    const months = obtenerNombresMeses(traductor.idioma);

    const onDayCreate = (
        _dObj: Date[],
        _dStr: string,
        _fp: flatpickr.Instance,
        dayElem: HTMLElement & { dateObj: Date }
    ) => {
        if (esFechaNoDisponible(dayElem.dateObj)) {
            dayElem.setAttribute(
                'title',
                traductor.traducir('calendario', 'diaNoDisponible')
            );
            dayElem.classList.add('dia-cierre-especial');
        }
    };

    const opcionesCalendario: Options = {
        mode: 'range',
        altInput: true,
        altFormat: 'd/m/Y',
        dateFormat: 'Y-m-d',
        minDate: config.fechaMinima,
        maxDate: config.fechaMaxima,
        // No usamos `disable` aquí: en modo range, flatpickr impediría
        // seleccionar cualquier rango que "pase por encima" de estos días
        // (p. ej. entrada 24/12 -> salida 28/12). La regla real es que
        // estos días no pueden ser entrada NI salida, pero sí pueden
        // quedar dentro de una reserva más larga. Por eso se valida en
        // onChange, igual que hace el backend (ReglasReserva::validarRango).
        onDayCreate,
        locale: {
            firstDayOfWeek: 1,
            weekdays,
            months,
        },
        onChange: (selectedDates, _dateStr, instance) => {
            const avisoDiv = document.getElementById(
                'avis_especial'
            ) as HTMLElement | null;

            const detallesReserva = document.getElementById(
                'importeReserva'
            ) as HTMLElement | null;

            if (selectedDates.length === 2) {
                const [start, end] = selectedDates;

                if (esFechaNoDisponible(start) || esFechaNoDisponible(end)) {
                    instance.clear();
                    resetContadores();
                    cancelarPressupost(traductor);
                    avisEspecialTancamentParking(true, traductor);

                    if (detallesReserva) {
                        detallesReserva.style.display = 'none';
                    }

                    return;
                }

                if (avisoDiv) avisoDiv.style.display = 'none';
                if (detallesReserva) detallesReserva.style.display = 'block';

                schedulePressupost(cotizarCarrito, traductor);
                return;
            }

            if (avisoDiv) avisoDiv.style.display = 'none';
            if (detallesReserva) detallesReserva.style.display = 'block';

            resetContadores();
            cancelarPressupost(traductor);
        },
    };

    flatpickr(fechaReservaElement, opcionesCalendario);
};
