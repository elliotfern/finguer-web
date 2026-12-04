import type { Traductor } from '../../../Shared/I18n/Traductor';
import { setBackendOk } from '../Formulari/ActualizarBotonPagar';
import type { CotizarCarrito } from './CotizarCarrito';
import {
    ErrorValidacionFormulario,
    leerDatosFormularioCarrito,
} from './LeerDatosFormularioCarrito';
import { limpiarPreu, mostrarPreu, type CotizarResponse } from './MostrarPreu';

let timer: number | null = null;
let versionPeticion = 0;

function mostrarEstadoCarga(traductor: Traductor): void {
    const estado = document.getElementById('estadoCotizacion');
    const texto = document.getElementById('textoEstadoCotizacion');

    if (texto) {
        texto.textContent = traductor.traducir('cotizacion', 'cargando');
    }

    if (estado) {
        estado.hidden = false;
    }
}

function ocultarEstadoCarga(): void {
    const estado = document.getElementById('estadoCotizacion');

    if (estado) {
        estado.hidden = true;
    }
}

/**
 * Cancela cualquier cotización pendiente y limpia el presupuesto.
 */
export function cancelarPressupost(traductor: Traductor): void {
    versionPeticion++;

    if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
    }

    ocultarEstadoCarga();
    limpiarPreu();
    setBackendOk(false);

    const mensaje = document.getElementById('mensaje_error');

    if (mensaje) {
        mensaje.textContent = traductor.traducir(
            'cotizacion',
            'seleccionarHorarios'
        );
    }
}

export function schedulePressupost(
    cotizarCarrito: CotizarCarrito,
    traductor: Traductor,
    ms = 350
): void {
    if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
    }

    ocultarEstadoCarga();

    const versionActual = ++versionPeticion;

    timer = window.setTimeout(async () => {
        timer = null;

        const mensaje = document.getElementById('mensaje_error');

        if (mensaje) {
            mensaje.textContent = '';
        }

        mostrarEstadoCarga(traductor);

        let data: CotizarResponse;

        try {
            const datosFormulario = leerDatosFormularioCarrito(traductor);
            const resultado = await cotizarCarrito(datosFormulario);

            data = {
                ok: true,
                diasReserva: resultado.diasReserva,
                lineas: resultado.lineas,
                subtotal: resultado.subtotal,
                iva_total: resultado.iva_total,
                total: resultado.total,
                hash: resultado.hash,
            };
        } catch (error: unknown) {
            if (error instanceof ErrorValidacionFormulario) {
                data = {
                    ok: false,
                    diasReserva: 0,
                    lineas: [],
                    subtotal: 0,
                    iva_total: 0,
                    total: 0,
                    error: error.message,
                };
            } else {
                data = {
                    ok: false,
                    diasReserva: 0,
                    lineas: [],
                    subtotal: 0,
                    iva_total: 0,
                    total: 0,
                    error: traductor.traducir('cotizacion', 'errorCalculo'),
                };
            }
        }

        // Una cotización posterior o una cancelación ha invalidado esta respuesta.
        if (versionActual !== versionPeticion) {
            return;
        }

        ocultarEstadoCarga();

        if (!data.ok) {
            limpiarPreu();
            setBackendOk(false);

            if (mensaje) {
                mensaje.textContent =
                    data.error ??
                    traductor.traducir('cotizacion', 'errorCalculo');
            }

            return;
        }

        mostrarPreu(data, traductor);
        setBackendOk(true);
    }, ms);
}
