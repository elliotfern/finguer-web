import type { Traductor } from '../../../Shared/I18n/Traductor';
import { resetContadores } from './ResetContadores';

function parseDateRange(value: string): { start: string; end: string } | null {
    const parts = value.split(' to ');
    if (parts.length !== 2) return null;

    return { start: parts[0].trim(), end: parts[1].trim() };
}

function buildDateTime(dateYmd: string, hourHHmm: string): Date | null {
    if (!dateYmd || !hourHHmm) return null;

    const iso = `${dateYmd}T${hourHHmm}:00`;
    const date = new Date(iso);

    return Number.isNaN(date.getTime()) ? null : date;
}

export const FormularioCompleto = (traductor: Traductor): boolean => {
    const fechaReservaElement = document.getElementById(
        'fecha_reserva'
    ) as HTMLInputElement | null;

    const horaEntradaEl = document.getElementById(
        'horaEntrada'
    ) as HTMLSelectElement | null;

    const horaSalidaEl = document.getElementById(
        'horaSalida'
    ) as HTMLSelectElement | null;

    const mensajeErrorElement = document.getElementById('mensaje_error');

    if (!fechaReservaElement || !fechaReservaElement.value) {
        return false;
    }

    const rango = parseDateRange(fechaReservaElement.value);

    if (!rango) {
        if (mensajeErrorElement) {
            mensajeErrorElement.textContent = traductor.traducir(
                'reserva',
                'rangoFechasInvalido'
            );
        }

        resetContadores();
        return false;
    }

    const horaEntrada = horaEntradaEl?.value ?? '';
    const horaSalida = horaSalidaEl?.value ?? '';

    if (!horaEntrada || !horaSalida) return false;

    const fechaInicio = buildDateTime(rango.start, horaEntrada);
    const fechaFin = buildDateTime(rango.end, horaSalida);

    if (!fechaInicio || !fechaFin) {
        if (mensajeErrorElement) {
            mensajeErrorElement.textContent = traductor.traducir(
                'reserva',
                'fechasHorasInvalidas'
            );
        }

        resetContadores();
        return false;
    }

    if (mensajeErrorElement) {
        mensajeErrorElement.textContent = '';
    }

    return true;
};
