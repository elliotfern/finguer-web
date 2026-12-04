import { AltaClienteValidationError } from '../../Application/Pago/Exception/AltaClienteValidationError';

type CampoFormulario =
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function mostrarErroresAltaCliente(
    contenedor: HTMLElement,
    error: AltaClienteValidationError
): void {
    Object.entries(error.fieldErrors).forEach(([campoId, errorCampo]) => {
        const campo = contenedor.querySelector<CampoFormulario>(`#${campoId}`);

        if (campo === null) {
            return;
        }

        campo.classList.remove('is-valid');
        campo.classList.add('is-invalid');

        const feedback = contenedor.querySelector<HTMLElement>(
            `#error-${campoId}`
        );

        if (feedback !== null) {
            feedback.textContent = errorCampo.messages.join(' ');
        }
    });

    const alerta = contenedor.querySelector<HTMLElement>('#messageErr');
    const mensaje = contenedor.querySelector<HTMLElement>('#messageErrText');

    alerta?.classList.remove('d-none');

    if (mensaje !== null) {
        mensaje.textContent = error.message;
    }
}
