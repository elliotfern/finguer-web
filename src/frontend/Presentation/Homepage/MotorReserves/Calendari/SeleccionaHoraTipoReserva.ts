import { ENDPOINTS } from '../../../../Infrastructure/Shared/Http/Endpoints';
import type { Traductor } from '../../../Shared/I18n/Traductor';
import { actualizarBotonPagar } from '../Formulari/ActualizarBotonPagar';
import { avisEspecialTancamentParking } from './AvisEspecialTancamentParking';

interface HorasDisponiblesResponse {
    tipoReserva: string;
    fecha: string;
    horas: string[];
    avisoHorarioEspecial: boolean;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    errors: string[];
    meta: Record<string, unknown>;
    data: T | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const isHorasDisponiblesResponse = (
    value: unknown
): value is HorasDisponiblesResponse => {
    if (!isRecord(value)) return false;

    return (
        typeof value.tipoReserva === 'string' &&
        typeof value.fecha === 'string' &&
        Array.isArray(value.horas) &&
        value.horas.every((hora: unknown) => typeof hora === 'string') &&
        typeof value.avisoHorarioEspecial === 'boolean'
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
        (isRecord(value.meta) || Array.isArray(value.meta)) &&
        isData(value.data)
    );
};

async function fetchHorasDisponibles(
    tipoReserva: string,
    fecha: string
): Promise<HorasDisponiblesResponse | null> {
    try {
        const params = new URLSearchParams({ tipoReserva, fecha });

        const res = await fetch(
            `${ENDPOINTS.GET.catalogo.horasDisponibles}?${params.toString()}`
        );

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const payload: unknown = await res.json();

        if (!isApiResponse(payload, isHorasDisponiblesResponse)) {
            throw new Error('Formato de respuesta de API no válido');
        }

        if (!payload.success || payload.data === null) {
            throw new Error(payload.errors.join(', ') || payload.message);
        }

        return payload.data;
    } catch (err) {
        console.error('No se pudieron cargar las horas disponibles:', err);
        return null;
    }
}

export const seleccionaHoraTipoReserva = (traductor: Traductor): void => {
    const tipoReservaSelect = document.getElementById(
        'tipo_reserva'
    ) as HTMLSelectElement;

    const horaEntradaSelect = document.getElementById(
        'horaEntrada'
    ) as HTMLSelectElement;

    const horaSalidaSelect = document.getElementById(
        'horaSalida'
    ) as HTMLSelectElement;

    const fechaReservaElement = document.getElementById(
        'fecha_reserva'
    ) as HTMLInputElement | null;

    let fechaInicioStr: string | undefined;
    let fechaFinStr: string | undefined;

    let avisoEntrada = false;
    let avisoSalida = false;

    const actualizarAviso = (): void => {
        avisEspecialTancamentParking(avisoEntrada || avisoSalida, traductor);
    };

    const llenarSelect = (select: HTMLSelectElement, horas: string[]): void => {
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.selected = true;
        placeholder.textContent = traductor.traducir(
            'reserva',
            'horaPlaceholder'
        );

        select.replaceChildren(placeholder);

        horas.forEach((hora) => {
            const option = document.createElement('option');
            option.value = hora;
            option.textContent = hora;
            select.appendChild(option);
        });

        actualizarBotonPagar();
    };

    const actualizarHorasEntrada = async (fecha: string): Promise<void> => {
        const tipo = tipoReservaSelect.value;
        if (!tipo || !fecha) return;

        const data = await fetchHorasDisponibles(tipo, fecha);
        if (!data) return;

        llenarSelect(horaEntradaSelect, data.horas);
        avisoEntrada = data.avisoHorarioEspecial;
        actualizarAviso();
    };

    const actualizarHorasSalida = async (fecha: string): Promise<void> => {
        const tipo = tipoReservaSelect.value;
        if (!tipo || !fecha) return;

        const data = await fetchHorasDisponibles(tipo, fecha);
        if (!data) return;

        llenarSelect(horaSalidaSelect, data.horas);
        avisoSalida = data.avisoHorarioEspecial;
        actualizarAviso();
    };

    if (fechaReservaElement?.value) {
        const fechas = fechaReservaElement.value.split(' to ');
        fechaInicioStr = fechas[0];
        fechaFinStr = fechas[1];
    }

    if (fechaInicioStr) void actualizarHorasEntrada(fechaInicioStr);
    if (fechaFinStr) void actualizarHorasSalida(fechaFinStr);

    tipoReservaSelect.addEventListener('change', () => {
        if (fechaInicioStr) void actualizarHorasEntrada(fechaInicioStr);
        if (fechaFinStr) void actualizarHorasSalida(fechaFinStr);
    });

    fechaReservaElement?.addEventListener('change', () => {
        if (!fechaReservaElement.value) return;

        const fechas = fechaReservaElement.value.split(' to ');
        const nuevaFechaInicio = fechas[0];
        const nuevaFechaFin = fechas[1];

        if (nuevaFechaInicio !== fechaInicioStr) {
            fechaInicioStr = nuevaFechaInicio;
            void actualizarHorasEntrada(fechaInicioStr);
        }

        if (nuevaFechaFin !== fechaFinStr) {
            fechaFinStr = nuevaFechaFin;
            void actualizarHorasSalida(fechaFinStr);
        }
    });
};
