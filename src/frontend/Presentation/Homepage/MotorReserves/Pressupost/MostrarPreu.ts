import type { Traductor } from '../../../Shared/I18n/Traductor';
import type { CatalogoTraducciones } from '../../../Shared/I18n/catalogos/es';

export type CotizarLinea = {
    codigo: string;
    descripcion: string;
    cantidad: number;
    iva_percent: number;
    base: number;
    iva: number;
    total: number;
};

export type CotizarResponse = {
    ok: boolean;
    diasReserva: number;
    lineas: CotizarLinea[];
    subtotal: number;
    iva_total: number;
    total: number;
    hash?: string;
    error?: string;
    codigo?: string;
};

function setText(id: string, text: string, show = true): void {
    const el = document.getElementById(id);

    if (!el) return;

    el.textContent = text;
    (el as HTMLElement).style.display = show ? 'block' : 'none';
}

function eur(n: number): string {
    return `${n.toFixed(2)} €`;
}

function findLinea(
    lineas: CotizarLinea[],
    codigos: readonly string[]
): CotizarLinea | undefined {
    return lineas.find((linea) => codigos.includes(linea.codigo));
}

export function mostrarPreu(data: CotizarResponse, traductor: Traductor): void {
    const t = (clave: keyof CatalogoTraducciones['cotizacion']): string =>
        traductor.traducir('cotizacion', clave);

    setText(
        'resumenReserva',
        t('duracion').replace('{dias}', String(data.diasReserva)),
        true
    );

    const lineas = data.lineas;

    const tarifa = findLinea(lineas, [
        'RESERVA_FINGUER',
        'RESERVA_FINGUER_GOLD',
    ]);

    const limpieza = findLinea(lineas, [
        'LIMPIEZA_EXT',
        'LIMPIEZA_EXT_INT',
        'LIMPIEZA_PRO',
    ]);

    const seguro = findLinea(lineas, ['SEGURO_CANCELACION']);

    if (tarifa) {
        setText(
            'costeReserva',
            `${t('reserva')}: ${eur(tarifa.base)} (${t('sinIva')})`,
            true
        );
    } else {
        setText('costeReserva', '', false);
    }

    if (seguro) {
        setText(
            'costeSeguro',
            `${t('seguro')}: ${eur(seguro.base)} (${t('sinIva')})`,
            true
        );
    } else {
        setText('costeSeguro', t('seguroNoContratado'), true);
    }

    if (limpieza) {
        setText(
            'costeLimpieza',
            `${t('limpieza')}: ${eur(limpieza.base)} (${t('sinIva')})`,
            true
        );
    } else {
        setText('costeLimpieza', t('limpiezaNoContratada'), true);
    }

    setText(
        'subTotal',
        `${t('subtotal')}: ${eur(data.subtotal)} (${t('sinIva')})`,
        true
    );

    setText('precio_iva', `${t('iva')}: ${eur(data.iva_total)}`, true);
    setText('total', `${t('total')}: ${eur(data.total)}`, true);
}

export function limpiarPreu(): void {
    const elementos = [
        'resumenReserva',
        'diaEntrada',
        'diaSalida',
        'costeReserva',
        'costeSeguro',
        'costeLimpieza',
        'subTotal',
        'precio_iva',
        'total',
    ];

    elementos.forEach((id) => {
        const elemento = document.getElementById(id);

        if (!elemento) return;

        elemento.textContent = '';
        elemento.style.display = 'none';
    });
}
