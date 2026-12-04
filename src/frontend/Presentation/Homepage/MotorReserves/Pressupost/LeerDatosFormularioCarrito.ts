import type { CotizarCarritoInputDTO } from '../../../../Application/Carrito/DTO/CotizarCarritoDTO';
import type { Traductor } from '../../../Shared/I18n/Traductor';

export type DatosFormularioCarrito = Omit<CotizarCarritoInputDTO, 'session'>;

export class ErrorValidacionFormulario extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ErrorValidacionFormulario';
    }
}

function obtenerElemento<T extends HTMLElement>(
    id: string,
    constructor: { new (...args: never[]): T }
): T {
    const elemento = document.getElementById(id);

    if (!(elemento instanceof constructor)) {
        throw new Error(`No se ha encontrado el elemento ${id}`);
    }

    return elemento;
}

function parseDateRangeValue(
    value: string,
    traductor: Traductor
): { start: string; end: string } {
    const parts = value.split(' to ');

    if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) {
        throw new ErrorValidacionFormulario(
            traductor.traducir('reserva', 'rangoFechasInvalido')
        );
    }

    return {
        start: parts[0].trim(),
        end: parts[1].trim(),
    };
}

function buildDateTime(
    date: string,
    hour: string,
    traductor: Traductor
): string {
    if (!date || !hour) {
        throw new ErrorValidacionFormulario(
            traductor.traducir('cotizacion', 'seleccionarHorarios')
        );
    }

    return `${date} ${hour}:00`;
}

export function leerDatosFormularioCarrito(
    traductor: Traductor
): DatosFormularioCarrito {
    const tipoReserva = obtenerElemento(
        'tipo_reserva',
        HTMLSelectElement
    ).value;

    const limpieza = obtenerElemento('limpieza', HTMLSelectElement).value;
    const fecha = obtenerElemento('fecha_reserva', HTMLInputElement).value;

    const horaEntrada = obtenerElemento('horaEntrada', HTMLSelectElement).value;
    const horaSalida = obtenerElemento('horaSalida', HTMLSelectElement).value;

    const seguroSeleccionado = document.querySelector<HTMLInputElement>(
        'input[name="seguroCancelacion"]:checked'
    );

    if (!seguroSeleccionado) {
        throw new ErrorValidacionFormulario(
            traductor.traducir('reserva', 'seguroNoSeleccionado')
        );
    }

    if (seguroSeleccionado.value !== '1' && seguroSeleccionado.value !== '2') {
        throw new ErrorValidacionFormulario(
            traductor.traducir('reserva', 'seguroInvalido')
        );
    }

    if (!tipoReserva) {
        throw new ErrorValidacionFormulario(
            traductor.traducir('reserva', 'tipoReservaNoSeleccionado')
        );
    }

    if (!fecha) {
        throw new ErrorValidacionFormulario(
            traductor.traducir('reserva', 'fechasNoSeleccionadas')
        );
    }

    const rango = parseDateRangeValue(fecha, traductor);

    return {
        tipoReserva,
        limpieza,
        seguroCancelacion: seguroSeleccionado.value === '1' ? 1 : 2,
        fechaEntrada: buildDateTime(rango.start, horaEntrada, traductor),
        fechaSalida: buildDateTime(rango.end, horaSalida, traductor),
    };
}
