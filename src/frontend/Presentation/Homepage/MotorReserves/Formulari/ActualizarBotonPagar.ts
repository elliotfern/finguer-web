import type { Traductor } from '../../../Shared/I18n/Traductor';
import { FormularioCompleto } from './FormularioCompleto';

let horaEntradaSelect: HTMLSelectElement | null = null;
let horaSalidaSelect: HTMLSelectElement | null = null;
let botonPagar: HTMLButtonElement | null = null;
let tipoReservaSelect: HTMLSelectElement | null = null;
let fechaReservaElement: HTMLInputElement | null = null;
let traductorActual: Traductor | null = null;

let backendOk = false;

const verificarSelecciones = (): boolean => {
    const horaEntradaValue = horaEntradaSelect?.value ?? '';
    const horaSalidaValue = horaSalidaSelect?.value ?? '';

    return horaEntradaValue !== '' && horaSalidaValue !== '';
};

export const actualizarBotonPagar = (): void => {
    if (!botonPagar || !traductorActual) return;

    const puedePagar =
        backendOk &&
        verificarSelecciones() &&
        FormularioCompleto(traductorActual);

    botonPagar.style.display = puedePagar ? 'block' : 'none';
};

export const setBackendOk = (ok: boolean): void => {
    backendOk = ok;
    actualizarBotonPagar();
};

export const inicializarBotonPagar = (traductor: Traductor): void => {
    traductorActual = traductor;

    horaEntradaSelect = document.getElementById(
        'horaEntrada'
    ) as HTMLSelectElement | null;

    horaSalidaSelect = document.getElementById(
        'horaSalida'
    ) as HTMLSelectElement | null;

    botonPagar = document.getElementById('pagar') as HTMLButtonElement | null;

    tipoReservaSelect = document.getElementById(
        'tipo_reserva'
    ) as HTMLSelectElement | null;

    fechaReservaElement = document.getElementById(
        'fecha_reserva'
    ) as HTMLInputElement | null;

    backendOk = false;

    horaEntradaSelect?.addEventListener('change', () => {
        backendOk = false;
        actualizarBotonPagar();
    });

    horaSalidaSelect?.addEventListener('change', () => {
        backendOk = false;
        actualizarBotonPagar();
    });

    tipoReservaSelect?.addEventListener('change', () => {
        backendOk = false;
        actualizarBotonPagar();
    });

    fechaReservaElement?.addEventListener('change', () => {
        backendOk = false;
        actualizarBotonPagar();
    });

    if (botonPagar) {
        botonPagar.style.display = 'none';
    }
};
