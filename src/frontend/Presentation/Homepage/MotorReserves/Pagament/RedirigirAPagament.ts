import { IDIOMA_PREDETERMINADO } from '../../../Shared/I18n/Idioma';
import { obtenerIdiomaActual } from '../../../Shared/I18n/ObtenerIdiomaActual';
import type { Traductor } from '../../../Shared/I18n/Traductor';

export type ObtenerSesionCarrito = () => string | null;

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

    const idioma = obtenerIdiomaActual();
    const prefijoIdioma = idioma === IDIOMA_PREDETERMINADO ? '' : `/${idioma}`;

    window.location.href = `${prefijoIdioma}/pago/${encodeURIComponent(session)}`;
};
