// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest';
import { crearTraductor } from '../../../../../../../src/frontend/Bootstrap/I18n/CrearTraductor';
import {
    limpiarPreu,
    mostrarPreu,
    type CotizarResponse,
} from '../../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pressupost/MostrarPreu';

const traductor = crearTraductor('es');

describe('MostrarPreu', () => {
    const ids = [
        'resumenReserva',
        'costeReserva',
        'costeSeguro',
        'costeLimpieza',
        'subTotal',
        'precio_iva',
        'total',
    ];

    beforeEach(() => {
        document.body.innerHTML = ids
            .map((id) => `<div id="${id}">Contenido anterior</div>`)
            .join('');
    });

    it('muestra los importes de la cotización', () => {
        const respuesta: CotizarResponse = {
            ok: true,
            diasReserva: 3,
            lineas: [
                {
                    codigo: 'RESERVA_FINGUER',
                    descripcion: 'Reserva',
                    cantidad: 1,
                    iva_percent: 21,
                    base: 100,
                    iva: 21,
                    total: 121,
                },
            ],
            subtotal: 100,
            iva_total: 21,
            total: 121,
        };

        mostrarPreu(respuesta, traductor);

        expect(document.getElementById('resumenReserva')?.textContent).toBe(
            'Duración de la reserva: 3 días'
        );

        expect(document.getElementById('costeReserva')?.textContent).toBe(
            'Reserva: 100.00 € (sin IVA)'
        );

        expect(document.getElementById('total')?.textContent).toBe(
            'Total: 121.00 €'
        );
    });

    it('limpia y oculta todos los elementos del presupuesto', () => {
        limpiarPreu();

        ids.forEach((id) => {
            const elemento = document.getElementById(id);

            expect(elemento?.textContent).toBe('');
            expect(elemento?.style.display).toBe('none');
        });
    });
});
