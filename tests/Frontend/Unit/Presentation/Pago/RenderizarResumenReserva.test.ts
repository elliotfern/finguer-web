/** @vitest-environment jsdom */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type {
    CarritoPagoDTO,
    CarritoPagoLineaDTO,
} from '../../../../../src/frontend/Application/Pago/DTO/CarritoPagoDTO';

import { renderizarResumenReserva } from '../../../../../src/frontend/Presentation/Pago/RenderizarResumenReserva';

const IDS = [
    'tipoReserva',
    'fechaEntrada',
    'horaEntrada',
    'fechaSalida',
    'horaSalida',
    'diasReserva',
    'precioReserva',
    'seguroCancelacion',
    'costeSeguro2',
    'tipoLimpieza2',
    'costeLimpieza',
    'costeSubTotal',
    'costeIva',
    'costeTotal',
    'costeTotal2',
    'costeTotal3',
] as const;

function crearLinea(
    datos: Partial<CarritoPagoLineaDTO> = {}
): CarritoPagoLineaDTO {
    return {
        codigo: 'RESERVA',
        descripcion: 'Parking cubierto',
        cantidad: 1,
        iva_percent: 21,
        base: 100,
        iva: 21,
        total: 121,
        ...datos,
    };
}

function crearCarrito(datos: Partial<CarritoPagoDTO> = {}): CarritoPagoDTO {
    return {
        session: 'session-test',
        subtotal: 100,
        iva_total: 21,
        total: 121,
        hash: 'hash-test',
        updated_at: null,
        snapshot: {
            diasReserva: 5,
            seleccion: {
                tipoReserva: 'Parking exterior',
                fechaEntrada: '2026-12-10 10:30:00',
                fechaSalida: '2026-12-15 18:45:00',
            },
            lineas: [
                crearLinea(),
                crearLinea({
                    codigo: 'LIMPIEZA',
                    descripcion: 'Lavado básico',
                    base: 15,
                    iva: 3.15,
                    total: 18.15,
                }),
                crearLinea({
                    codigo: 'SEGURO',
                    descripcion: 'Seguro de cancelación',
                    base: 8,
                    iva: 1.68,
                    total: 9.68,
                }),
            ],
            totales: {
                subtotal_sin_iva: 123,
                iva_total: 25.83,
                total_con_iva: 148.83,
            },
        },
        ...datos,
    };
}

function crearDOM(): void {
    document.body.innerHTML = IDS.map((id) => `<span id="${id}"></span>`).join(
        ''
    );
}

function obtenerTexto(id: string): string {
    const elemento = document.getElementById(id);

    if (elemento === null) {
        throw new Error(`No existe el elemento #${id}`);
    }

    return elemento.textContent ?? '';
}

describe('renderizarResumenReserva', () => {
    beforeEach(() => {
        crearDOM();
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    describe('Datos de la reserva', () => {
        it('renderiza el tipo de reserva desde la línea RESERVA', () => {
            renderizarResumenReserva(crearCarrito());

            expect(obtenerTexto('tipoReserva')).toBe('Parking cubierto');
        });

        it('utiliza el tipo de reserva de la selección si no existe línea RESERVA', () => {
            const carrito = crearCarrito();

            carrito.snapshot.lineas = [];

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('tipoReserva')).toBe('Parking exterior');
        });

        it('deja vacío el tipo de reserva si no hay ningún dato disponible', () => {
            const carrito = crearCarrito({
                snapshot: {
                    lineas: [],
                },
            });

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('tipoReserva')).toBe('');
        });

        it('renderiza el número de días de reserva', () => {
            renderizarResumenReserva(crearCarrito());

            expect(obtenerTexto('diasReserva')).toBe('5');
        });

        it('deja vacío el número de días si no está informado', () => {
            const carrito = crearCarrito({
                snapshot: {},
            });

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('diasReserva')).toBe('');
        });
    });

    describe('Fechas y horas', () => {
        it('formatea la fecha y hora de entrada', () => {
            renderizarResumenReserva(crearCarrito());

            expect(obtenerTexto('fechaEntrada')).toBe('10/12/2026');
            expect(obtenerTexto('horaEntrada')).toBe('10:30');
        });

        it('formatea la fecha y hora de salida', () => {
            renderizarResumenReserva(crearCarrito());

            expect(obtenerTexto('fechaSalida')).toBe('15/12/2026');
            expect(obtenerTexto('horaSalida')).toBe('18:45');
        });

        it('acepta fechas con espacios adicionales', () => {
            const carrito = crearCarrito();

            carrito.snapshot.seleccion = {
                fechaEntrada: ' 2026-12-10   09:15:30 ',
            };

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('fechaEntrada')).toBe('10/12/2026');
            expect(obtenerTexto('horaEntrada')).toBe('09:15');
        });

        it('deja vacías la fecha y hora cuando no existe la fecha', () => {
            const carrito = crearCarrito();

            carrito.snapshot.seleccion = {};

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('fechaEntrada')).toBe('');
            expect(obtenerTexto('horaEntrada')).toBe('');
            expect(obtenerTexto('fechaSalida')).toBe('');
            expect(obtenerTexto('horaSalida')).toBe('');
        });

        it('conserva una fecha con formato no reconocido', () => {
            const carrito = crearCarrito();

            carrito.snapshot.seleccion = {
                fechaEntrada: '10/12/2026 10:30:00',
            };

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('fechaEntrada')).toBe('10/12/2026');
            expect(obtenerTexto('horaEntrada')).toBe('10:30');
        });

        it('admite una fecha sin hora', () => {
            const carrito = crearCarrito();

            carrito.snapshot.seleccion = {
                fechaEntrada: '2026-12-10',
            };

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('fechaEntrada')).toBe('10/12/2026');
            expect(obtenerTexto('horaEntrada')).toBe('');
        });
    });

    describe('Servicios adicionales', () => {
        it('identifica la limpieza mediante el código LIMPIEZA', () => {
            renderizarResumenReserva(crearCarrito());

            expect(obtenerTexto('tipoLimpieza2')).toBe('Lavado básico');
            expect(obtenerTexto('costeLimpieza')).toBe('15,00 €');
        });

        it('identifica la limpieza mediante el código alternativo LAVADO', () => {
            const carrito = crearCarrito();

            carrito.snapshot.lineas = [
                crearLinea(),
                crearLinea({
                    codigo: 'LAVADO',
                    descripcion: 'Lavado completo',
                    base: 25,
                }),
            ];

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('tipoLimpieza2')).toBe('Lavado completo');
            expect(obtenerTexto('costeLimpieza')).toBe('25,00 €');
        });

        it('prioriza LIMPIEZA frente a LAVADO cuando existen ambos', () => {
            const carrito = crearCarrito();

            carrito.snapshot.lineas = [
                crearLinea({
                    codigo: 'LAVADO',
                    descripcion: 'Lavado alternativo',
                }),
                crearLinea({
                    codigo: 'LIMPIEZA',
                    descripcion: 'Limpieza principal',
                }),
            ];

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('tipoLimpieza2')).toBe('Limpieza principal');
        });

        it('indica que no hay limpieza cuando no existe ninguna línea', () => {
            const carrito = crearCarrito();

            carrito.snapshot.lineas = [];

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('tipoLimpieza2')).toBe('No');
            expect(obtenerTexto('costeLimpieza')).toBe('0,00 €');
        });

        it('indica que el seguro está contratado cuando existe su línea', () => {
            renderizarResumenReserva(crearCarrito());

            expect(obtenerTexto('seguroCancelacion')).toBe('Contratado');
            expect(obtenerTexto('costeSeguro2')).toBe('8,00 €');
        });

        it('indica que no hay seguro cuando no existe su línea', () => {
            const carrito = crearCarrito();

            carrito.snapshot.lineas = [crearLinea()];

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('seguroCancelacion')).toBe('No');
            expect(obtenerTexto('costeSeguro2')).toBe('0,00 €');
        });

        it('reconoce códigos de línea independientemente de las minúsculas', () => {
            const carrito = crearCarrito();

            carrito.snapshot.lineas = [
                crearLinea({
                    codigo: 'reserva_anual',
                    descripcion: 'Parking anual',
                }),
            ];

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('tipoReserva')).toBe('Parking anual');
        });
    });

    describe('Importes', () => {
        it('formatea los importes con coma decimal y símbolo del euro', () => {
            renderizarResumenReserva(crearCarrito());

            expect(obtenerTexto('precioReserva')).toBe('100,00 €');
            expect(obtenerTexto('costeSeguro2')).toBe('8,00 €');
            expect(obtenerTexto('costeLimpieza')).toBe('15,00 €');
            expect(obtenerTexto('costeSubTotal')).toBe('123,00 €');
            expect(obtenerTexto('costeIva')).toBe('25,83 €');
            expect(obtenerTexto('costeTotal')).toBe('148,83 €');
        });

        it('prioriza los totales del snapshot frente a los del carrito', () => {
            renderizarResumenReserva(crearCarrito());

            expect(obtenerTexto('costeSubTotal')).toBe('123,00 €');
            expect(obtenerTexto('costeIva')).toBe('25,83 €');
            expect(obtenerTexto('costeTotal')).toBe('148,83 €');
        });

        it('utiliza los totales del carrito cuando faltan en el snapshot', () => {
            const carrito = crearCarrito();

            carrito.snapshot.totales = undefined;

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('costeSubTotal')).toBe('100,00 €');
            expect(obtenerTexto('costeIva')).toBe('21,00 €');
            expect(obtenerTexto('costeTotal')).toBe('121,00 €');
        });

        it('utiliza los importes del carrito cuando los totales del snapshot son cero', () => {
            const carrito = crearCarrito();

            carrito.snapshot.totales = {
                subtotal_sin_iva: 0,
                iva_total: 0,
                total_con_iva: 0,
            };

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('costeSubTotal')).toBe('0,00 €');
            expect(obtenerTexto('costeIva')).toBe('0,00 €');
            expect(obtenerTexto('costeTotal')).toBe('0,00 €');
        });

        it('muestra el total también en el segundo y tercer elemento', () => {
            renderizarResumenReserva(crearCarrito());

            expect(obtenerTexto('costeTotal2')).toBe('148,83 €');
            expect(obtenerTexto('costeTotal3')).toBe('148,83 €');
        });

        it('formatea correctamente importes negativos y decimales', () => {
            const carrito = crearCarrito();

            carrito.snapshot.totales = {
                subtotal_sin_iva: -12.5,
                iva_total: 2.625,
                total_con_iva: -9.875,
            };

            renderizarResumenReserva(carrito);

            expect(obtenerTexto('costeSubTotal')).toBe('-12,50 €');
            expect(obtenerTexto('costeIva')).toBe('2,63 €');
            expect(obtenerTexto('costeTotal')).toBe('-9,88 €');
        });
    });

    describe('Datos incompletos y DOM', () => {
        it('no falla cuando el snapshot no contiene líneas', () => {
            const carrito = crearCarrito({
                snapshot: {
                    seleccion: {},
                },
            });

            expect(() => renderizarResumenReserva(carrito)).not.toThrow();

            expect(obtenerTexto('tipoLimpieza2')).toBe('No');
            expect(obtenerTexto('seguroCancelacion')).toBe('No');
        });

        it('no falla cuando faltan elementos del DOM', () => {
            document.body.innerHTML = '';

            expect(() =>
                renderizarResumenReserva(crearCarrito())
            ).not.toThrow();
        });

        it('no introduce etiquetas HTML en los valores del resumen', () => {
            const carrito = crearCarrito();

            carrito.snapshot.seleccion = {
                tipoReserva: '<img src=x onerror=alert(1)>',
            };

            carrito.snapshot.lineas = [];

            renderizarResumenReserva(carrito);

            expect(document.querySelector('#tipoReserva img')).toBeNull();

            expect(obtenerTexto('tipoReserva')).toBe(
                '<img src=x onerror=alert(1)>'
            );
        });
    });
});
