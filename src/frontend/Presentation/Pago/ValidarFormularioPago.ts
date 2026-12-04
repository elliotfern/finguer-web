type CampoFormulario =
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const CAMPOS_FACTURACION = [
    'empresa',
    'nif',
    'direccion',
    'ciudad',
    'codigo_postal',
    'pais',
];

function esTelefonoValido(telefono: string): boolean {
    const formatoValido = /^\+?[0-9\s().-]+$/.test(telefono);
    const numeroDigitos = telefono.replace(/\D/g, '').length;

    return formatoValido && numeroDigitos >= 7 && numeroDigitos <= 15;
}

function actualizarValidezPersonalizada(campo: CampoFormulario): void {
    if (campo.id !== 'telefono' || !(campo instanceof HTMLInputElement)) {
        return;
    }

    if (campo.value.trim() === '' || !esTelefonoValido(campo.value.trim())) {
        campo.setCustomValidity('Introduce un número de teléfono válido');
        return;
    }

    campo.setCustomValidity('');
}

function obtenerFeedback(
    contenedor: HTMLElement,
    id: string
): HTMLElement | null {
    return contenedor.querySelector<HTMLElement>(`#error-${id}`);
}

function actualizarEstadoCampo(
    contenedor: HTMLElement,
    campo: CampoFormulario
): boolean {
    actualizarValidezPersonalizada(campo);

    if (campo.checkValidity()) {
        campo.classList.remove('is-invalid');

        const feedback = obtenerFeedback(contenedor, campo.id);

        if (feedback !== null) {
            feedback.textContent = '';
        }

        if (campo.value.trim() !== '') {
            campo.classList.add('is-valid');
        } else {
            campo.classList.remove('is-valid');
        }

        return true;
    }

    campo.classList.remove('is-valid');
    campo.classList.add('is-invalid');

    const feedback = obtenerFeedback(contenedor, campo.id);

    if (feedback !== null) {
        feedback.textContent = campo.validationMessage;
    }

    return false;
}

function actualizarEstadoTerminos(contenedor: HTMLElement): boolean {
    const terminos = contenedor.querySelector<HTMLInputElement>(
        '#terminos_condiciones'
    );

    const aviso = contenedor.querySelector<HTMLElement>('#aviso_terminos');

    if (terminos === null) {
        return true;
    }

    const valido = terminos.checkValidity();

    terminos.classList.toggle('is-invalid', !valido);
    terminos.classList.toggle('is-valid', valido);

    if (aviso !== null) {
        aviso.style.display = valido ? 'none' : 'block';
    }

    return valido;
}

function obtenerCamposFacturacion(contenedor: HTMLElement): CampoFormulario[] {
    return CAMPOS_FACTURACION.map((id) =>
        contenedor.querySelector<CampoFormulario>(`#${id}`)
    ).filter((campo): campo is CampoFormulario => campo !== null);
}

function limpiarEstadoCampo(
    contenedor: HTMLElement,
    campo: CampoFormulario
): void {
    campo.classList.remove('is-valid', 'is-invalid');

    const feedback = obtenerFeedback(contenedor, campo.id);

    if (feedback !== null) {
        feedback.textContent = '';
    }

    actualizarValidezPersonalizada(campo);
}

export function validarFormularioPago(contenedor: HTMLElement): boolean {
    const campos = Array.from(
        contenedor.querySelectorAll<CampoFormulario>(
            'input[required]:not([type="checkbox"]), select[required], textarea[required]'
        )
    );

    let formularioValido = true;
    let primerCampoInvalido: CampoFormulario | null = null;

    campos.forEach((campo) => {
        const valido = actualizarEstadoCampo(contenedor, campo);

        if (!valido) {
            formularioValido = false;
            primerCampoInvalido ??= campo;
        }
    });

    const terminosValidos = actualizarEstadoTerminos(contenedor);

    if (!terminosValidos) {
        formularioValido = false;

        primerCampoInvalido ??= contenedor.querySelector<HTMLInputElement>(
            '#terminos_condiciones'
        );
    }

    if (primerCampoInvalido !== null) {
        primerCampoInvalido.focus();
    }

    return formularioValido;
}

export function inicializarValidacionFormularioPago(
    contenedor: HTMLElement
): void {
    const camposVisitados = new WeakSet<CampoFormulario>();

    const campos = contenedor.querySelectorAll<CampoFormulario>(
        'input:not([type="checkbox"]), select, textarea'
    );

    campos.forEach((campo) => {
        campo.addEventListener('blur', () => {
            camposVisitados.add(campo);
            actualizarEstadoCampo(contenedor, campo);
        });

        const actualizarSiVisitado = (): void => {
            if (!camposVisitados.has(campo)) {
                return;
            }

            actualizarEstadoCampo(contenedor, campo);
        };

        campo.addEventListener('input', actualizarSiVisitado);
        campo.addEventListener('change', actualizarSiVisitado);
    });

    // Checkbox de facturación.
    const necesitaFactura =
        contenedor.querySelector<HTMLInputElement>('#necesita_factura');

    necesitaFactura?.addEventListener('change', () => {
        const camposFacturacion = obtenerCamposFacturacion(contenedor);

        camposFacturacion.forEach((campo) => {
            if (!necesitaFactura.checked) {
                camposVisitados.delete(campo);
                limpiarEstadoCampo(contenedor, campo);
                return;
            }

            if (camposVisitados.has(campo)) {
                actualizarEstadoCampo(contenedor, campo);
            }
        });
    });

    // Términos y condiciones.
    const terminos = contenedor.querySelector<HTMLInputElement>(
        '#terminos_condiciones'
    );

    let terminosVisitados = false;

    terminos?.addEventListener('blur', () => {
        terminosVisitados = true;
        actualizarEstadoTerminos(contenedor);
    });

    terminos?.addEventListener('change', () => {
        if (terminosVisitados) {
            actualizarEstadoTerminos(contenedor);
        }
    });
}
