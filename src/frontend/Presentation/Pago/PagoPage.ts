import type { AltaClienteDTO } from '../../Application/Pago/DTO/AltaClienteDTO';
import type { CrearReservaDTO } from '../../Application/Pago/DTO/CrearReservaDTO';

import type { AltaClienteUseCase } from '../../Application/Pago/UseCase/AltaClienteUseCase';
import type { CrearReservaUseCase } from '../../Application/Pago/UseCase/CrearReservaUseCase';
import type { ObtenerCarritoPagoUseCase } from '../../Application/Pago/UseCase/ObtenerCarritoPagoUseCase';
import type { PrepararPagoRedsysUseCase } from '../../Application/Pago/UseCase/PrepararPagoRedsysUseCase';

import type { PrepararPagoRedsysDTO } from '../../Application/Pago/DTO/PrepararPagoRedsysDTO';

import { AltaClienteValidationError } from '../../Application/Pago/Exception/AltaClienteValidationError';
import { ReservaValidationError } from '../../Application/Pago/Exception/ReservaValidationError';

import type { Traductor } from '../Shared/I18n/Traductor';

import { mostrarErroresAltaCliente } from './MostrarErroresAltaCliente';
import { renderizarFormularioPago } from './RenderizarFormularioPago';
import { renderizarResumenReserva } from './RenderizarResumenReserva';

import { enviarPagoRedsys } from '../../Infrastructure/Pago/Http/Redireccion/EnviarPagoRedsys';
import {
    inicializarValidacionFormularioPago,
    validarFormularioPago,
} from './ValidarFormularioPago';

type CampoFormulario =
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export interface PagoPageDependencies {
    traductor: Traductor;
    altaCliente: AltaClienteUseCase;
    crearReserva: CrearReservaUseCase;
    obtenerCarritoPago: ObtenerCarritoPagoUseCase;
    prepararPagoRedsys: PrepararPagoRedsysUseCase;
}

function obtenerSession(): string {
    const segmentos = window.location.pathname
        .split('/')
        .filter((segmento) => segmento !== '');

    return decodeURIComponent(segmentos.at(-1) ?? '');
}

function obtenerValorCampo(contenedor: HTMLElement, id: string): string {
    const campo = contenedor.querySelector<CampoFormulario>(`#${id}`);

    if (campo === null) {
        throw new Error(`No se encuentra el campo obligatorio "${id}".`);
    }

    return campo.value.trim();
}

function recogerDatosCliente(contenedor: HTMLElement): AltaClienteDTO {
    return {
        nombre: obtenerValorCampo(contenedor, 'nombre'),
        email: obtenerValorCampo(contenedor, 'email'),
        telefono: obtenerValorCampo(contenedor, 'telefono'),
        empresa: obtenerValorCampo(contenedor, 'empresa'),
        nif: obtenerValorCampo(contenedor, 'nif'),
        direccion: obtenerValorCampo(contenedor, 'direccion'),
        ciudad: obtenerValorCampo(contenedor, 'ciudad'),
        codigo_postal: obtenerValorCampo(contenedor, 'codigo_postal'),
        pais: obtenerValorCampo(contenedor, 'pais'),
    };
}

function recogerDatosReserva(
    contenedor: HTMLElement,
    usuarioUuidHex: string,
    localizador: string,
    session: string
): CrearReservaDTO {
    return {
        usuarioUuidHex,
        localizador,
        session,
        vehiculo: obtenerValorCampo(contenedor, 'vehiculo'),
        matricula: obtenerValorCampo(contenedor, 'matricula'),
        vuelo: obtenerValorCampo(contenedor, 'vuelo'),
        numeroPersonas: Number(
            obtenerValorCampo(contenedor, 'numero_personas')
        ),
    };
}

function mostrarErrorGeneral(contenedor: HTMLElement, mensaje: string): void {
    const alerta = contenedor.querySelector<HTMLElement>('#messageErr');
    const texto = contenedor.querySelector<HTMLElement>('#messageErrText');

    if (alerta !== null) {
        alerta.classList.remove('d-none');
    }

    if (texto !== null) {
        texto.textContent = mensaje;
    }
}

function ocultarMensajes(contenedor: HTMLElement): void {
    contenedor
        .querySelector<HTMLElement>('#messageErr')
        ?.classList.add('d-none');

    contenedor
        .querySelector<HTMLElement>('#messageOk')
        ?.classList.add('d-none');
}

function mostrarErroresReserva(
    contenedor: HTMLElement,
    error: ReservaValidationError
): void {
    const equivalencias: Record<string, string> = {
        numeroPersonas: 'numero_personas',
    };

    for (const [campoApi, errorCampo] of Object.entries(error.fieldErrors)) {
        const campoId = equivalencias[campoApi] ?? campoApi;

        const feedback = contenedor.querySelector<HTMLElement>(
            `#error-${campoId}`
        );

        const input = contenedor.querySelector<CampoFormulario>(`#${campoId}`);

        if (feedback !== null) {
            feedback.textContent = errorCampo.messages.join(', ');
        }

        if (input !== null) {
            input.classList.remove('is-valid');
            input.classList.add('is-invalid');
        }
    }

    mostrarErrorGeneral(contenedor, error.message);
}

function mostrarError(mensaje: string, contenedor?: HTMLElement): void {
    const pantallaPago = document.getElementById('pantallaPagament');
    const pantallaError = document.getElementById('pantallaPagamentError');
    const mensajeError = document.getElementById('messageErrText');

    if (contenedor !== undefined) {
        mostrarErrorGeneral(contenedor, mensaje);
        return;
    }

    if (pantallaPago !== null) {
        pantallaPago.style.display = 'none';
    }

    if (pantallaError !== null) {
        pantallaError.style.display = 'block';
    }

    if (mensajeError !== null) {
        mensajeError.textContent = mensaje;
    }
}

function inicializarEventosFormulario(
    contenedor: HTMLElement,
    session: string,
    altaCliente: AltaClienteUseCase,
    crearReserva: CrearReservaUseCase,
    prepararPagoRedsys: PrepararPagoRedsysUseCase
): void {
    inicializarValidacionFormularioPago(contenedor);

    const botonPago =
        contenedor.querySelector<HTMLButtonElement>('#pagamentTargeta');

    if (botonPago === null) {
        return;
    }

    let preparacionRedsys: PrepararPagoRedsysDTO | null = null;
    let usuarioUuidHex: string | null = null;
    let reservaCreada = false;
    let operacionEnCurso = false;
    let pagoEnviado = false;

    botonPago.addEventListener('click', () => {
        void (async (): Promise<void> => {
            if (operacionEnCurso) {
                return;
            }

            ocultarMensajes(contenedor);

            if (!validarFormularioPago(contenedor)) {
                return;
            }

            operacionEnCurso = true;
            botonPago.disabled = true;

            try {
                // 1. Preparar Redsys y obtener el localizador.
                if (preparacionRedsys === null) {
                    preparacionRedsys =
                        await prepararPagoRedsys.execute(session);
                }

                // 2. Crear el cliente.
                if (usuarioUuidHex === null) {
                    const datosCliente = recogerDatosCliente(contenedor);

                    const resultadoCliente =
                        await altaCliente.execute(datosCliente);

                    usuarioUuidHex = resultadoCliente.usuarioUuidHex;
                }

                // 3. Crear la reserva.
                if (!reservaCreada) {
                    const datosReserva = recogerDatosReserva(
                        contenedor,
                        usuarioUuidHex,
                        preparacionRedsys.idReserva,
                        session
                    );

                    await crearReserva.execute(datosReserva);

                    reservaCreada = true;
                }

                enviarPagoRedsys(preparacionRedsys);
                pagoEnviado = true;
            } catch (error: unknown) {
                if (error instanceof AltaClienteValidationError) {
                    mostrarErroresAltaCliente(contenedor, error);
                } else if (error instanceof ReservaValidationError) {
                    mostrarErroresReserva(contenedor, error);
                } else {
                    const mensaje =
                        error instanceof Error
                            ? error.message
                            : 'No se pudo completar la operación. Inténtalo de nuevo.';

                    mostrarError(mensaje, contenedor);
                }
            } finally {
                operacionEnCurso = false;

                if (!pagoEnviado) {
                    botonPago.disabled = false;
                }
            }
        })();
    });
}

export async function pagoPage({
    traductor,
    altaCliente,
    crearReserva,
    obtenerCarritoPago,
    prepararPagoRedsys,
}: PagoPageDependencies): Promise<void> {
    const contenedor = document.getElementById('formularioPago');

    if (!(contenedor instanceof HTMLElement)) {
        throw new Error(
            'No se encuentra el contenedor del formulario de pago.'
        );
    }

    const session = obtenerSession();

    if (!session || session === 'pago') {
        mostrarError(traductor.traducir('pago', 'errorMessage'));
        return;
    }

    renderizarFormularioPago(contenedor, traductor);

    inicializarEventosFormulario(
        contenedor,
        session,
        altaCliente,
        crearReserva,
        prepararPagoRedsys
    );

    try {
        const carrito = await obtenerCarritoPago.execute(session);

        renderizarResumenReserva(carrito);
    } catch (error: unknown) {
        const mensaje =
            error instanceof Error
                ? error.message
                : traductor.traducir('pago', 'errorMessage');

        mostrarError(mensaje);
    }
}
