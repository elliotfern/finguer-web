import type { Traductor } from '../Shared/I18n/Traductor';
import { DateRangePicker } from './MotorReserves/Calendari/DateRangePicker';
import { seleccionaHoraTipoReserva } from './MotorReserves/Calendari/SeleccionaHoraTipoReserva';
import { inicializarBotonPagar } from './MotorReserves/Formulari/ActualizarBotonPagar';
import type { ObtenerSesionCarrito } from './MotorReserves/Pagament/RedirigirAPagament';
import { RedirigirAPagament } from './MotorReserves/Pagament/RedirigirAPagament';
import type { CotizarCarrito } from './MotorReserves/Pressupost/CotizarCarrito';
import { RegistrarListenersPressupost } from './MotorReserves/Pressupost/RegistrarListenersPressupost';
import { renderizarFormularioReserva } from './RenderizarFormularioReserva';
import { renderizarTarifas } from './RenderizarTarifas';

export interface HomepageDependencies {
    cotizarCarrito: CotizarCarrito;
    obtenerSesionCarrito: ObtenerSesionCarrito;
    traductor: Traductor;
}

export const homePage = ({
    cotizarCarrito,
    obtenerSesionCarrito,
    traductor,
}: HomepageDependencies): void => {
    const contenedorTarifas = document.getElementById('tarifas-reserva');
    const contenedorReserva = document.getElementById('reserva');

    if (!(contenedorTarifas instanceof HTMLElement)) {
        throw new Error('No se encuentra el contenedor de tarifas.');
    }

    if (!(contenedorReserva instanceof HTMLElement)) {
        throw new Error(
            'No se encuentra el contenedor del formulario de reserva.'
        );
    }

    // Generar el HTML antes de inicializar los módulos que lo utilizan.
    renderizarTarifas(contenedorTarifas, traductor);
    renderizarFormularioReserva(contenedorReserva, traductor);

    // Inicializar los módulos que dependen de los elementos del formulario.
    inicializarBotonPagar(traductor);
    DateRangePicker(cotizarCarrito, traductor);
    RegistrarListenersPressupost(cotizarCarrito, traductor);
    seleccionaHoraTipoReserva(traductor);

    const payButtons =
        document.querySelectorAll<HTMLButtonElement>('.payButton');

    payButtons.forEach((button) => {
        button.addEventListener('click', (event: MouseEvent) => {
            event.preventDefault();
            RedirigirAPagament(obtenerSesionCarrito, traductor);
        });
    });
};
