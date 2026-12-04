import type { Traductor } from '../Shared/I18n/Traductor';

type TipoReserva = 'RESERVA_FINGUER' | 'RESERVA_FINGUER_GOLD';

interface Tarifa {
    imagen: string;
    textoAlternativo: 'finguer' | 'gold' | 'anual';
    destino: '#reserva' | '#formulario';
    tipoReserva?: TipoReserva;
}

const TARIFAS: readonly Tarifa[] = [
    {
        imagen: 'tarifa_finguer.svg',
        textoAlternativo: 'finguer',
        destino: '#reserva',
        tipoReserva: 'RESERVA_FINGUER',
    },
    {
        imagen: 'tarifa_gold.svg',
        textoAlternativo: 'gold',
        destino: '#reserva',
        tipoReserva: 'RESERVA_FINGUER_GOLD',
    },
    {
        imagen: 'tarifa_anual.svg',
        textoAlternativo: 'anual',
        destino: '#formulario',
    },
];

function crearTarjeta(tarifa: Tarifa, traductor: Traductor): HTMLDivElement {
    const columna = document.createElement('div');
    columna.className = 'col-12 col-md-4 text-center';

    const enlace = document.createElement('a');
    enlace.href = tarifa.destino;

    const imagen = document.createElement('img');
    imagen.className = 'img-fluid img-limit';
    imagen.src = `/img/${traductor.idioma}/${tarifa.imagen}`;
    imagen.alt = traductor.traducir('tarifas', tarifa.textoAlternativo);

    enlace.appendChild(imagen);
    columna.appendChild(enlace);

    if (tarifa.tipoReserva) {
        enlace.addEventListener('click', () => {
            const selector = document.getElementById('tipo_reserva');

            if (!(selector instanceof HTMLSelectElement)) {
                return;
            }

            selector.value = tarifa.tipoReserva as TipoReserva;
            selector.dispatchEvent(new Event('change', { bubbles: true }));
        });
    }

    return columna;
}

export function renderizarTarifas(
    contenedor: HTMLElement,
    traductor: Traductor
): void {
    const fila = document.createElement('div');
    fila.className = 'row g-3 container-imatge align-items-stretch';

    TARIFAS.forEach((tarifa) => {
        fila.appendChild(crearTarjeta(tarifa, traductor));
    });

    contenedor.replaceChildren(fila);
}
