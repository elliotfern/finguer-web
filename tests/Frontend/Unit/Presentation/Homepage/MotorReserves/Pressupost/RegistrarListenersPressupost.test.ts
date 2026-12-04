// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { crearTraductor } from '../../../../../../../src/frontend/Bootstrap/I18n/CrearTraductor';

const traductor = crearTraductor('es');

const { schedulePressupostMock } = vi.hoisted(() => ({
    schedulePressupostMock: vi.fn(),
}));

vi.mock(
    '../../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pressupost/SchedulePressupost',
    () => ({
        schedulePressupost: schedulePressupostMock,
    })
);

import type { CotizarCarrito } from '../../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pressupost/CotizarCarrito';
import { RegistrarListenersPressupost } from '../../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pressupost/RegistrarListenersPressupost';

describe('RegistrarListenersPressupost', () => {
    const cotizarCarrito = vi.fn() as unknown as CotizarCarrito;

    beforeEach(() => {
        document.body.innerHTML = `
            <select id="tipo_reserva"></select>
            <select id="limpieza"></select>
            <input id="seguroSi" type="radio">
            <input id="seguroNo" type="radio">
            <select id="horaEntrada">
                <option value="">Selecciona una hora</option>
                <option value="10:00">10:00</option>
            </select>
            <select id="horaSalida">
                <option value="">Selecciona una hora</option>
                <option value="12:00">12:00</option>
            </select>
        `;

        schedulePressupostMock.mockClear();
    });

    it('programa una cotización al cambiar la hora de entrada', () => {
        RegistrarListenersPressupost(cotizarCarrito, traductor);

        const horaEntrada = document.getElementById(
            'horaEntrada'
        ) as HTMLSelectElement;

        horaEntrada.value = '';
        horaEntrada.dispatchEvent(new Event('change'));

        expect(schedulePressupostMock).toHaveBeenCalledOnce();
        expect(schedulePressupostMock).toHaveBeenCalledWith(
            cotizarCarrito,
            traductor
        );
    });

    it('programa una cotización al cambiar la hora de salida', () => {
        RegistrarListenersPressupost(cotizarCarrito, traductor);

        const horaSalida = document.getElementById(
            'horaSalida'
        ) as HTMLSelectElement;

        horaSalida.value = '';
        horaSalida.dispatchEvent(new Event('change'));

        expect(schedulePressupostMock).toHaveBeenCalledOnce();
        expect(schedulePressupostMock).toHaveBeenCalledWith(
            cotizarCarrito,
            traductor
        );
    });

    it('no registra listeners si falta alguno de los seis controles', () => {
        document.getElementById('seguroNo')?.remove();

        RegistrarListenersPressupost(cotizarCarrito, traductor);

        const horaEntrada = document.getElementById(
            'horaEntrada'
        ) as HTMLSelectElement;

        horaEntrada.value = '';
        horaEntrada.dispatchEvent(new Event('change'));

        expect(schedulePressupostMock).not.toHaveBeenCalled();
    });
});
