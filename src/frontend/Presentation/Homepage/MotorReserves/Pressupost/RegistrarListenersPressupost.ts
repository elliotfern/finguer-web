import type { Traductor } from '../../../Shared/I18n/Traductor';
import type { CotizarCarrito } from './CotizarCarrito';
import { schedulePressupost } from './SchedulePressupost';

export function RegistrarListenersPressupost(
    cotizarCarrito: CotizarCarrito,
    traductor: Traductor
): void {
    const tipoReservaElement = document.getElementById(
        'tipo_reserva'
    ) as HTMLSelectElement | null;

    const limpiezaElement = document.getElementById(
        'limpieza'
    ) as HTMLSelectElement | null;

    const seguroSiElement = document.getElementById(
        'seguroSi'
    ) as HTMLInputElement | null;

    const seguroNoElement = document.getElementById(
        'seguroNo'
    ) as HTMLInputElement | null;

    const horaEntradaElement = document.getElementById(
        'horaEntrada'
    ) as HTMLSelectElement | null;

    const horaSalidaElement = document.getElementById(
        'horaSalida'
    ) as HTMLSelectElement | null;

    const programarPresupuesto = (): void => {
        schedulePressupost(cotizarCarrito, traductor);
    };

    if (
        tipoReservaElement &&
        limpiezaElement &&
        seguroSiElement &&
        seguroNoElement &&
        horaEntradaElement &&
        horaSalidaElement
    ) {
        tipoReservaElement.addEventListener('change', programarPresupuesto);
        limpiezaElement.addEventListener('change', programarPresupuesto);
        seguroSiElement.addEventListener('change', programarPresupuesto);
        seguroNoElement.addEventListener('change', programarPresupuesto);
        horaEntradaElement.addEventListener('change', programarPresupuesto);
        horaSalidaElement.addEventListener('change', programarPresupuesto);
    }
}
