export type ObtenerSesionCarrito = () => string | null;
import type { Traductor } from '../../../Shared/I18n/Traductor';

export const RedirigirAPagament = (
    obtenerSesionCarrito: ObtenerSesionCarrito,
    traductor: Traductor
): void => {
    const session = obtenerSesionCarrito();

    if (!session) {
        const msg = document.getElementById('mensaje_error');

        if (msg) {
            msg.textContent = traductor.traducir(
                'cotizacion',
                'errorInicioPago'
            );
        }

        return;
    }

    window.location.href = `/pago/${encodeURIComponent(session)}`;
};
