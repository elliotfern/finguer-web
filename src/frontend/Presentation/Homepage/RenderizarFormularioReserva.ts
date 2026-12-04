import type { Traductor } from '../Shared/I18n/Traductor';
import type { CatalogoTraducciones } from '../Shared/I18n/catalogos/es';

function escaparHtml(texto: string): string {
    return texto.replace(/[&<>"']/g, (caracter) => {
        const entidades: Record<string, string> = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        };

        return entidades[caracter];
    });
}

export function renderizarFormularioReserva(
    contenedor: HTMLElement,
    traductor: Traductor
): void {
    const tReserva = (clave: keyof CatalogoTraducciones['reserva']): string =>
        escaparHtml(traductor.traducir('reserva', clave));

    const tCotizacion = (
        clave: keyof CatalogoTraducciones['cotizacion']
    ): string => escaparHtml(traductor.traducir('cotizacion', clave));

    contenedor.innerHTML = `
        <h1>${tReserva('titulo')}:</h1>

        <div
            class="alert alert-danger"
            role="alert"
            id="avis_especial"
            style="padding:10px;display:none"
        ></div>

        <form id="reservation-form">
            <div class="row g-6">
                <div class="col-12 col-md-6 mb-4 text-start">

                    <label for="tipo_reserva">${tReserva('tipo')}:</label>
                    <select
                        class="form-select"
                        id="tipo_reserva"
                        name="tipo_reserva"
                    >
                        <option value="RESERVA_FINGUER">
                            ${tReserva('finguerClass')}
                        </option>
                        <option value="RESERVA_FINGUER_GOLD">
                            ${tReserva('goldFinguer')}
                        </option>
                    </select>

                    <label for="fecha_reserva">
                        ${tReserva('fechas')}:
                    </label>

                    <input
                        class="form-control"
                        type="text"
                        id="fecha_reserva"
                        name="fecha_reserva"
                        readonly
                        placeholder="${tReserva('abrirCalendario')}"
                    >

                    <div class="row g-3" id="horarios_div">
                        <div class="col-md-6">
                            <label for="horaEntrada">
                                ${tReserva('horaEntrada')} *
                            </label>
                            <select
                                class="form-select"
                                id="horaEntrada"
                                name="horaEntrada"
                            ></select>
                        </div>

                        <div class="col-md-6">
                            <label for="horaSalida">
                                ${tReserva('horaSalida')} *
                            </label>
                            <select
                                class="form-select"
                                id="horaSalida"
                                name="horaSalida"
                            ></select>
                        </div>
                    </div>

                    <label for="limpieza">
                        ${tReserva('opcionesLimpieza')}
                    </label>

                    <select
                        class="form-select"
                        id="limpieza"
                        name="limpieza"
                    >
                        <option value="0">${tReserva('sinLimpieza')}</option>
                        <option value="LIMPIEZA_EXT">
                            ${tReserva('limpiezaExterior')}
                        </option>
                        <option value="LIMPIEZA_EXT_INT">
                            ${tReserva('lavadoExterior')}
                        </option>
                        <option value="LIMPIEZA_PRO">
                            ${tReserva('lavadoPro')}
                        </option>
                    </select>

                    <label for="cancelacion">
                        ${tReserva('seguroCancelacion')}
                        (${tReserva('opcional')})
                    </label>

                    <div class="form-check form-check-inline">
                        <input
                            class="form-check-input"
                            type="radio"
                            id="seguroSi"
                            name="seguroCancelacion"
                            value="1"
                        >
                        <label class="form-check-label" for="seguroSi">
                            ${tReserva('si')}
                        </label>
                    </div>

                    <div class="form-check form-check-inline">
                        <input
                            class="form-check-input"
                            type="radio"
                            id="seguroNo"
                            name="seguroCancelacion"
                            value="2"
                            checked
                        >
                        <label class="form-check-label" for="seguroNo">
                            ${tReserva('no')}
                        </label>
                    </div>
                </div>

                <div
                    class="col-12 col-md-6 mb-4 flex-column justify-content-center"
                    id="importeReserva"
                >
                    <div
                        id="estadoCotizacion"
                        class="estado-cotizacion"
                        role="status"
                        aria-live="polite"
                        hidden
                    >
                        <span
                            class="spinner-cotizacion"
                            aria-hidden="true"
                        ></span>
                        <span id="textoEstadoCotizacion">
                            ${tCotizacion('cargando')}
                        </span>
                    </div>

                    <h4 id="resumenReserva" style="display:none"></h4>
                    <p id="diaEntrada" style="display:none"></p>
                    <p id="diaSalida" style="display:none"></p>
                    <p id="costeReserva" style="display:none"></p>
                    <p id="costeSeguro" style="display:none"></p>
                    <p id="costeLimpieza" style="display:none"></p>
                    <p id="subTotal" style="display:none"></p>
                    <p id="precio_iva" style="display:none"></p>
                    <p id="total" style="display:none"></p>

                    <div id="mensaje_error" style="color:red"></div>

                    <button
                        type="button"
                        class="payButton"
                        id="pagar"
                        style="display:none"
                    >
                        ${tReserva('pagar')}
                    </button>
                </div>
            </div>
        </form>
    `;

    // El formulario comienza siempre sin presupuesto ni errores anteriores.
    const estadoCarga =
        contenedor.querySelector<HTMLElement>('#estadoCotizacion');

    if (estadoCarga) {
        estadoCarga.hidden = true;
    }
}
