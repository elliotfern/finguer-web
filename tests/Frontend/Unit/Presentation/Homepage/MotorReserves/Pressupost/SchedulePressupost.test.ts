// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { crearTraductor } from '../../../../../../../src/frontend/Bootstrap/I18n/CrearTraductor';

const traductor = crearTraductor('es');

const { setBackendOk, leerDatosFormularioCarrito, ErrorValidacionFormulario } =
    vi.hoisted(() => {
        class ErrorValidacionFormulario extends Error {}

        return {
            setBackendOk: vi.fn(),
            leerDatosFormularioCarrito: vi.fn(),
            ErrorValidacionFormulario,
        };
    });

vi.mock(
    '../../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Formulari/ActualizarBotonPagar',
    () => ({ setBackendOk })
);

vi.mock(
    '../../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pressupost/LeerDatosFormularioCarrito',
    () => ({
        leerDatosFormularioCarrito,
        ErrorValidacionFormulario,
    })
);

import {
    cancelarPressupost,
    schedulePressupost,
} from '../../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pressupost/SchedulePressupost';

describe('SchedulePressupost', () => {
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
        vi.useFakeTimers();
        vi.clearAllMocks();

        document.body.innerHTML = [
            ...ids.map((id) => `<div id="${id}">Presupuesto anterior</div>`),
            '<div id="mensaje_error"></div>',
        ].join('');
    });

    afterEach(() => {
        cancelarPressupost(traductor);
        vi.useRealTimers();
    });

    it('limpia el presupuesto cuando faltan horarios', async () => {
        vi.mocked(leerDatosFormularioCarrito).mockImplementation(() => {
            throw new ErrorValidacionFormulario(
                traductor.traducir('cotizacion', 'seleccionarHorarios')
            );
        });

        const cotizarCarrito = vi.fn();

        schedulePressupost(cotizarCarrito, traductor, 100);

        await vi.advanceTimersByTimeAsync(100);

        expect(cotizarCarrito).not.toHaveBeenCalled();

        expect(document.getElementById('mensaje_error')?.textContent).toBe(
            traductor.traducir('cotizacion', 'seleccionarHorarios')
        );

        ids.forEach((id) => {
            const elemento = document.getElementById(id);

            expect(elemento?.textContent).toBe('');
            expect(elemento?.style.display).toBe('none');
        });

        expect(setBackendOk).toHaveBeenCalledWith(false);
    });

    it('ignora una cotización que termina después de cancelar', async () => {
        vi.mocked(leerDatosFormularioCarrito).mockReturnValue({
            tipoReserva: 'diaria',
            limpieza: '1',
            seguroCancelacion: 2,
            fechaEntrada: '2026-12-10 10:00:00',
            fechaSalida: '2026-12-13 10:00:00',
        });

        let resolver!: (value: {
            diasReserva: number;
            lineas: [];
            subtotal: number;
            iva_total: number;
            total: number;
            hash: string;
        }) => void;

        const cotizarCarrito = vi.fn(
            () =>
                new Promise<{
                    diasReserva: number;
                    lineas: [];
                    subtotal: number;
                    iva_total: number;
                    total: number;
                    hash: string;
                }>((resolve) => {
                    resolver = resolve;
                })
        );

        schedulePressupost(cotizarCarrito, traductor, 100);

        await vi.advanceTimersByTimeAsync(100);

        expect(cotizarCarrito).toHaveBeenCalledOnce();

        cancelarPressupost(traductor);

        resolver({
            diasReserva: 3,
            lineas: [],
            subtotal: 100,
            iva_total: 21,
            total: 121,
            hash: 'test-hash',
        });

        await vi.advanceTimersByTimeAsync(0);

        expect(document.getElementById('resumenReserva')?.textContent).toBe('');

        expect(document.getElementById('total')?.textContent).toBe('');

        expect(document.getElementById('mensaje_error')?.textContent).toBe(
            traductor.traducir('cotizacion', 'seleccionarHorarios')
        );
    });

    it('muestra el presupuesto cuando la cotización es correcta', async () => {
        vi.mocked(leerDatosFormularioCarrito).mockReturnValue({
            tipoReserva: 'diaria',
            limpieza: '1',
            seguroCancelacion: 2,
            fechaEntrada: '2026-12-10 10:00:00',
            fechaSalida: '2026-12-13 10:00:00',
        });

        const cotizarCarrito = vi.fn().mockResolvedValue({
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
            hash: 'test-hash',
        });

        schedulePressupost(cotizarCarrito, traductor, 100);

        await vi.advanceTimersByTimeAsync(100);

        expect(document.getElementById('resumenReserva')?.textContent).toBe(
            'Duración de la reserva: 3 días'
        );

        expect(document.getElementById('costeReserva')?.textContent).toBe(
            'Reserva: 100.00 € (sin IVA)'
        );

        expect(document.getElementById('total')?.textContent).toBe(
            'Total: 121.00 €'
        );

        expect(setBackendOk).toHaveBeenCalledWith(true);
    });

    it('limpia el presupuesto cuando falla la cotización', async () => {
        vi.mocked(leerDatosFormularioCarrito).mockReturnValue({
            tipoReserva: 'diaria',
            limpieza: '1',
            seguroCancelacion: 2,
            fechaEntrada: '2026-12-10 10:00:00',
            fechaSalida: '2026-12-13 10:00:00',
        });

        const cotizarCarrito = vi
            .fn()
            .mockRejectedValue(new Error('Error al calcular el presupuesto'));

        schedulePressupost(cotizarCarrito, traductor, 100);

        await vi.advanceTimersByTimeAsync(100);

        ids.forEach((id) => {
            const elemento = document.getElementById(id);

            expect(elemento?.textContent).toBe('');
            expect(elemento?.style.display).toBe('none');
        });

        expect(document.getElementById('mensaje_error')?.textContent).toBe(
            traductor.traducir('cotizacion', 'errorCalculo')
        );

        expect(setBackendOk).toHaveBeenCalledWith(false);
    });

    it('ignora una cotización anterior cuando existe otra más reciente', async () => {
        vi.mocked(leerDatosFormularioCarrito).mockReturnValue({
            tipoReserva: 'diaria',
            limpieza: '1',
            seguroCancelacion: 2,
            fechaEntrada: '2026-12-10 10:00:00',
            fechaSalida: '2026-12-13 10:00:00',
        });

        type Resultado = {
            diasReserva: number;
            lineas: [];
            subtotal: number;
            iva_total: number;
            total: number;
            hash: string;
        };

        let resolverPrimera!: (resultado: Resultado) => void;
        let resolverSegunda!: (resultado: Resultado) => void;

        const cotizarCarrito = vi
            .fn()
            .mockImplementationOnce(
                () =>
                    new Promise<Resultado>((resolve) => {
                        resolverPrimera = resolve;
                    })
            )
            .mockImplementationOnce(
                () =>
                    new Promise<Resultado>((resolve) => {
                        resolverSegunda = resolve;
                    })
            );

        schedulePressupost(cotizarCarrito, traductor, 100);
        await vi.advanceTimersByTimeAsync(100);

        schedulePressupost(cotizarCarrito, traductor, 100);
        await vi.advanceTimersByTimeAsync(100);

        expect(cotizarCarrito).toHaveBeenCalledTimes(2);

        resolverPrimera({
            diasReserva: 2,
            lineas: [],
            subtotal: 50,
            iva_total: 10.5,
            total: 60.5,
            hash: 'primera',
        });

        await vi.advanceTimersByTimeAsync(0);

        expect(document.getElementById('resumenReserva')?.textContent).toBe(
            'Presupuesto anterior'
        );

        resolverSegunda({
            diasReserva: 3,
            lineas: [],
            subtotal: 100,
            iva_total: 21,
            total: 121,
            hash: 'segunda',
        });

        await vi.advanceTimersByTimeAsync(0);

        expect(document.getElementById('resumenReserva')?.textContent).toBe(
            'Duración de la reserva: 3 días'
        );

        expect(document.getElementById('total')?.textContent).toBe(
            'Total: 121.00 €'
        );
    });
});
