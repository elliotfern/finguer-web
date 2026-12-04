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

interface Pais {
    codigo: string;
    valor: string;
}

const PAISES: Pais[] = [
    { codigo: 'ES', valor: 'España' },
    { codigo: 'AL', valor: 'Albania' },
    { codigo: 'DE', valor: 'Alemania' },
    { codigo: 'AD', valor: 'Andorra' },
    { codigo: 'AT', valor: 'Austria' },
    { codigo: 'BE', valor: 'Bélgica' },
    { codigo: 'BY', valor: 'Bielorrusia' },
    { codigo: 'BA', valor: 'Bosnia y Herzegovina' },
    { codigo: 'BG', valor: 'Bulgaria' },
    { codigo: 'CY', valor: 'Chipre' },
    { codigo: 'HR', valor: 'Croacia' },
    { codigo: 'DK', valor: 'Dinamarca' },
    { codigo: 'SK', valor: 'Eslovaquia' },
    { codigo: 'SI', valor: 'Eslovenia' },
    { codigo: 'EE', valor: 'Estonia' },
    { codigo: 'FI', valor: 'Finlandia' },
    { codigo: 'FR', valor: 'Francia' },
    { codigo: 'GR', valor: 'Grecia' },
    { codigo: 'HU', valor: 'Hungría' },
    { codigo: 'IE', valor: 'Irlanda' },
    { codigo: 'IS', valor: 'Islandia' },
    { codigo: 'IT', valor: 'Italia' },
    { codigo: 'XK', valor: 'Kosovo' },
    { codigo: 'LV', valor: 'Letonia' },
    { codigo: 'LI', valor: 'Liechtenstein' },
    { codigo: 'LT', valor: 'Lituania' },
    { codigo: 'LU', valor: 'Luxemburgo' },
    { codigo: 'MT', valor: 'Malta' },
    { codigo: 'MD', valor: 'Moldavia' },
    { codigo: 'MC', valor: 'Mónaco' },
    { codigo: 'ME', valor: 'Montenegro' },
    { codigo: 'NO', valor: 'Noruega' },
    { codigo: 'NL', valor: 'Países Bajos' },
    { codigo: 'PL', valor: 'Polonia' },
    { codigo: 'PT', valor: 'Portugal' },
    { codigo: 'GB', valor: 'Reino Unido' },
    { codigo: 'CZ', valor: 'República Checa' },
    { codigo: 'MK', valor: 'República de Macedonia del Norte' },
    { codigo: 'RO', valor: 'Rumanía' },
    { codigo: 'RU', valor: 'Rusia' },
    { codigo: 'SM', valor: 'San Marino' },
    { codigo: 'RS', valor: 'Serbia' },
    { codigo: 'SE', valor: 'Suecia' },
    { codigo: 'CH', valor: 'Suiza' },
    { codigo: 'UA', valor: 'Ucrania' },
    { codigo: 'VA', valor: 'Vaticano' },
];

type CampoFacturacion = HTMLInputElement | HTMLSelectElement;

export function renderizarFormularioPago(
    contenedor: HTMLElement,
    traductor: Traductor
): void {
    const t = (clave: keyof CatalogoTraducciones['pago']): string =>
        escaparHtml(traductor.traducir('pago', clave));

    const nombresPaises = new Intl.DisplayNames([traductor.idioma], {
        type: 'region',
    });

    const opcionesPaises = PAISES.map(
        ({ codigo, valor }) => `
            <option value="${escaparHtml(valor)}">
                ${escaparHtml(nombresPaises.of(codigo) ?? valor)}
            </option>
        `
    ).join('');

    contenedor.innerHTML = `
        <div
            class="container"
            id="pantallaPagamentError"
            style="display:none;margin-bottom:400px;margin-top:100px"
        >
            <div class="alert alert-danger" role="alert">
                <h4 class="alert-heading">${t('error')}</h4>
                <p>${t('errorMessage')}</p>
            </div>

            <a href="/" class="btn btn-primary">${t('volver')}</a>
        </div>

        <div class="container-fluid" id="pantallaPagament">
            <div class="container">
                <div class="row">
                    <div class="col-12 col-md-6" style="padding:25px">
                        <div class="container">
                            <div class="row">
                                <div
                                    class="alert alert-success d-none"
                                    id="messageOk"
                                    role="alert"
                                >
                                    <h4 class="alert-heading">
                                        <strong>${t('datosCorrectos')}</strong>
                                    </h4>
                                    <h6>${t('redireccionPago')}</h6>
                                </div>

                                <div
                                    class="alert alert-danger d-none"
                                    id="messageErr"
                                    role="alert"
                                >
                                    <h4 class="alert-heading">
                                        <strong>${t('errorTitulo')}</strong>
                                    </h4>
                                    <h6 id="messageErrText"></h6>
                                </div>

                                <h3>${t('cliente')}</h3>

                                <div class="col-md-6">
                                    <label for="nombre">${t('nombre')}</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        id="nombre"
                                        name="nombre"
                                        required
                                    >
                                    <div class="invalid-feedback" id="error-nombre"></div>
                                </div>

                                <div class="col-md-6">
                                    <label for="email">${t('email')}</label>
                                    <input
                                        type="email"
                                        class="form-control"
                                        id="email"
                                        name="email"
                                        required
                                    >
                                    <div class="invalid-feedback" id="error-email"></div>
                                </div>

                                <div class="col-md-6">
                                    <label for="telefono">${t('telefono')}</label>
                                       <input
                                            type="tel"
                                            class="form-control"
                                            id="telefono"
                                            name="telefono"
                                            title="Introduce un número de teléfono válido"
                                            required
                                        >
                                    <div class="invalid-feedback" id="error-telefono"></div>
                                </div>

                                <div class="row g-3">
                                    <br>
                                    <h3>${t('vehiculo')}</h3>

                                    <div class="col-md-6">
                                        <label for="vehiculo">${t('vehiculo')}</label>
                                        <input
                                            type="text"
                                            class="form-control"
                                            id="vehiculo"
                                            name="vehiculo"
                                        >
                                        <div id="error-vehiculo" class="invalid-feedback"></div>
                                    </div>

                                    <div class="col-md-6">
                                        <label for="matricula">${t('matricula')}</label>
                                        <input
                                            type="text"
                                            class="form-control"
                                            id="matricula"
                                            name="matricula"
                                            required
                                        >
                                        <div id="error-matricula" class="invalid-feedback"></div>
                                    </div>

                                    <div class="col-md-6">
                                        <label for="vuelo">${t('vuelo')}</label>
                                        <input
                                            type="text"
                                            class="form-control"
                                            id="vuelo"
                                            name="vuelo"
                                            required
                                        >
                                        <div id="error-vuelo" class="invalid-feedback"></div>
                                    </div>

                                    <div class="col-md-6">
                                        <label for="numero_personas">
                                            ${t('acompanantes')}
                                        </label>
                                        <input
                                            type="number"
                                            class="form-control"
                                            id="numero_personas"
                                            name="numero_personas"
                                            min="1"
                                            max="9"
                                            required
                                        >
                                        <div id="numero_personasHelp" class="form-text">
                                            ${t('avisoAcompanantes')}
                                        </div>
                                        <div
                                            id="error-numero_personas"
                                            class="invalid-feedback"
                                        ></div>
                                    </div>
                                </div>

                                <h3 style="margin-top:30px">${t('facturacion')}</h3>

                                <div class="alert alert-dark" role="alert">
                                    ${t('soloFactura')}
                                </div>

                                <div class="form-check mb-3">
                                    <input
                                        type="checkbox"
                                        class="form-check-input"
                                        id="necesita_factura"
                                        name="necesita_factura"
                                        value="1"
                                    >
                                    <label
                                        class="form-check-label"
                                        for="necesita_factura"
                                    >
                                        ${t('necesitasFactura')}
                                    </label>
                                </div>

                                <div class="col-md-6">
                                    <label for="empresa">${t('empresa')}</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        id="empresa"
                                        name="empresa"
                                    >
                                    <div id="error-empresa" class="invalid-feedback"></div>
                                </div>

                                <div class="col-md-6">
                                    <label for="nif">${t('nif')}</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        id="nif"
                                        name="nif"
                                    >
                                    <div id="error-nif" class="invalid-feedback"></div>
                                </div>

                                <div class="col-md-6">
                                    <label for="direccion">${t('direccion')}</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        id="direccion"
                                        name="direccion"
                                    >
                                    <div id="error-direccion" class="invalid-feedback"></div>
                                </div>

                                <div class="col-md-6">
                                    <label for="ciudad">${t('ciudad')}</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        id="ciudad"
                                        name="ciudad"
                                    >
                                    <div id="error-ciudad" class="invalid-feedback"></div>
                                </div>

                                <div class="col-md-6">
                                    <label for="codigo_postal">${t('codigoPostal')}</label>
                                    <input
                                        type="text"
                                        class="form-control"
                                        id="codigo_postal"
                                        name="codigo_postal"
                                    >
                                    <div
                                        id="error-codigo_postal"
                                        class="invalid-feedback"
                                    ></div>
                                </div>

                                <div class="col-md-6">
                                    <label for="pais" class="form-label">${t('pais')}</label>
                                    <select
                                        class="form-select"
                                        name="pais"
                                        id="pais"
                                    >
                                        <option value="">${t('seleccionPais')}</option>
                                        ${opcionesPaises}
                                    </select>
                                    <div id="error-pais" class="invalid-feedback"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        class="col-12 col-md-5 offset-md-1"
                        style="background-color:#D8D6D6;padding:25px"
                    >
                        <div class="container sticky-md-top">
                            <h3>${t('detallesReserva')}</h3>

                            <table class="table table-bordered">
                                <thead>
                                    <tr>
                                        <th scope="col">${t('productos')}</th>
                                        <th scope="col">${t('subtotal')}</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    <tr>
                                        <td>
                                            ${t('detallesReserva')}
                                            <ul>
                                                <li>
                                                    <strong>${t('tipoReserva')}</strong>
                                                    <span id="tipoReserva"></span>
                                                </li>
                                                <li>
                                                    <strong>${t('fechaEntrada')}</strong>
                                                    <span id="fechaEntrada"></span>
                                                    /
                                                    <span id="horaEntrada"></span>
                                                </li>
                                                <li>
                                                    <strong>${t('fechaSalida')}</strong>
                                                    <span id="fechaSalida"></span>
                                                    /
                                                    <span id="horaSalida"></span>
                                                </li>
                                                <li>
                                                    <strong>${t('diasReserva')}</strong>
                                                    <span id="diasReserva"></span>
                                                    ${t('dias')}
                                                </li>
                                            </ul>
                                        </td>
                                        <td>
                                            <span id="precioReserva"></span>
                                            ${t('sinIva')}
                                        </td>
                                    </tr>

                                    <tr>
                                        <td>
                                            <strong>${t('seguroCancelacion')}</strong>
                                            <span id="seguroCancelacion"></span>
                                        </td>
                                        <td><span id="costeSeguro2"></span></td>
                                    </tr>

                                    <tr>
                                        <td>
                                            <strong>${t('limpieza')}</strong>
                                            <span id="tipoLimpieza2"></span>
                                        </td>
                                        <td><span id="costeLimpieza"></span></td>
                                    </tr>

                                    <tr>
                                        <th scope="row">${t('subtotal')}</th>
                                        <td>
                                            <strong>
                                                <span id="costeSubTotal"></span>
                                                ${t('sinIva')}
                                            </strong>
                                        </td>
                                    </tr>

                                    <tr>
                                        <th scope="row">${t('iva')}</th>
                                        <td>
                                            <strong>
                                                <span id="costeIva"></span>
                                            </strong>
                                        </td>
                                    </tr>

                                    <tr>
                                        <th scope="row">${t('total')}</th>
                                        <td>
                                            <strong>
                                                <span id="costeTotal"></span>
                                            </strong>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                            <div id="form">
                                <hr>
                                <p>${t('datosPersonales')}</p>

                                <div class="form-check">
                                    <input
                                        type="checkbox"
                                        class="form-check-input"
                                        id="terminos_condiciones"
                                        name="terminos_condiciones"
                                        required
                                    >
                                    <label
                                        class="form-check-label"
                                        for="terminos_condiciones"
                                    >
                                        <a
                                            href="/terminos-y-condiciones/"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            ${t('terminos')}
                                        </a>
                                    </label>
                                </div>

                               <div
                                    id="aviso_terminos"
                                    class="invalid-feedback"
                                >
                                    ${t('aceptacionTerminos')}
                                </div>

                                <div id="div_pagar">
                                    <button
                                        type="button"
                                        id="pagamentTargeta"
                                        style="margin-top:25px"
                                    >
                                        <strong>
                                            ${t('pagoTarjeta')}
                                            <span id="costeTotal2"></span>
                                        </strong>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const checkboxFactura =
        contenedor.querySelector<HTMLInputElement>('#necesita_factura');

    const camposFacturacion: CampoFacturacion[] = [
        'empresa',
        'nif',
        'direccion',
        'ciudad',
        'codigo_postal',
        'pais',
    ]
        .map((id) => contenedor.querySelector<CampoFacturacion>(`#${id}`))
        .filter((campo): campo is CampoFacturacion => campo !== null);

    const actualizarObligatoriedadFacturacion = (): void => {
        const necesitaFactura = checkboxFactura?.checked ?? false;

        camposFacturacion.forEach((campo) => {
            campo.required = necesitaFactura;

            if (!necesitaFactura) {
                campo.classList.remove('is-invalid', 'is-valid');

                const feedback = contenedor.querySelector<HTMLElement>(
                    `#error-${campo.id}`
                );

                if (feedback !== null) {
                    feedback.textContent = '';
                }
            }
        });
    };

    checkboxFactura?.addEventListener(
        'change',
        actualizarObligatoriedadFacturacion
    );

    actualizarObligatoriedadFacturacion();
}
