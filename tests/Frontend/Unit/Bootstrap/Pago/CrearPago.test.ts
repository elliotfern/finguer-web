import { beforeEach, describe, expect, it, vi } from 'vitest';

import { crearPago } from '../../../../../src/frontend/Bootstrap/Pago/CrearPago';

const mocks = vi.hoisted(() => {
    const adapters = {
        altaCliente: { name: 'HttpAltaClienteAdapter' },
        crearReserva: { name: 'HttpCrearReservaAdapter' },
        obtenerCarrito: { name: 'HttpObtenerCarritoPagoAdapter' },
        prepararRedsys: { name: 'HttpPrepararPagoRedsysAdapter' },
    };

    const useCases = {
        altaCliente: { name: 'AltaClienteUseCase' },
        crearReserva: { name: 'CrearReservaUseCase' },
        obtenerCarrito: { name: 'ObtenerCarritoPagoUseCase' },
        prepararRedsys: { name: 'PrepararPagoRedsysUseCase' },
    };

    return {
        adapters,
        useCases,

        obtenerIdiomaActual: vi.fn(),
        crearTraductor: vi.fn(),
        pagoPage: vi.fn(),

        HttpAltaClienteAdapter: vi.fn(function () {
            return adapters.altaCliente;
        }),
        HttpCrearReservaAdapter: vi.fn(function () {
            return adapters.crearReserva;
        }),
        HttpObtenerCarritoPagoAdapter: vi.fn(function () {
            return adapters.obtenerCarrito;
        }),
        HttpPrepararPagoRedsysAdapter: vi.fn(function () {
            return adapters.prepararRedsys;
        }),

        AltaClienteUseCase: vi.fn(function () {
            return useCases.altaCliente;
        }),
        CrearReservaUseCase: vi.fn(function () {
            return useCases.crearReserva;
        }),
        ObtenerCarritoPagoUseCase: vi.fn(function () {
            return useCases.obtenerCarrito;
        }),
        PrepararPagoRedsysUseCase: vi.fn(function () {
            return useCases.prepararRedsys;
        }),
    };
});

vi.mock(
    '../../../../../src/frontend/Application/Pago/UseCase/AltaClienteUseCase',
    () => ({ AltaClienteUseCase: mocks.AltaClienteUseCase })
);

vi.mock(
    '../../../../../src/frontend/Application/Pago/UseCase/CrearReservaUseCase',
    () => ({ CrearReservaUseCase: mocks.CrearReservaUseCase })
);

vi.mock(
    '../../../../../src/frontend/Application/Pago/UseCase/ObtenerCarritoPagoUseCase',
    () => ({ ObtenerCarritoPagoUseCase: mocks.ObtenerCarritoPagoUseCase })
);

vi.mock(
    '../../../../../src/frontend/Application/Pago/UseCase/PrepararPagoRedsysUseCase',
    () => ({ PrepararPagoRedsysUseCase: mocks.PrepararPagoRedsysUseCase })
);

vi.mock(
    '../../../../../src/frontend/Infrastructure/Pago/Http/HttpAltaClienteAdapter',
    () => ({ HttpAltaClienteAdapter: mocks.HttpAltaClienteAdapter })
);

vi.mock(
    '../../../../../src/frontend/Infrastructure/Pago/Http/HttpCrearReservaAdapter',
    () => ({ HttpCrearReservaAdapter: mocks.HttpCrearReservaAdapter })
);

vi.mock(
    '../../../../../src/frontend/Infrastructure/Pago/Http/HttpObtenerCarritoPagoAdapter',
    () => ({
        HttpObtenerCarritoPagoAdapter: mocks.HttpObtenerCarritoPagoAdapter,
    })
);

vi.mock(
    '../../../../../src/frontend/Infrastructure/Pago/Http/HttpPrepararPagoRedsysAdapter',
    () => ({
        HttpPrepararPagoRedsysAdapter: mocks.HttpPrepararPagoRedsysAdapter,
    })
);

vi.mock('../../../../../src/frontend/Presentation/Pago/PagoPage', () => ({
    pagoPage: mocks.pagoPage,
}));

vi.mock(
    '../../../../../src/frontend/Presentation/Shared/I18n/ObtenerIdiomaActual',
    () => ({ obtenerIdiomaActual: mocks.obtenerIdiomaActual })
);

vi.mock('../../../../../src/frontend/Bootstrap/I18n/CrearTraductor', () => ({
    crearTraductor: mocks.crearTraductor,
}));

describe('crearPago', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mocks.obtenerIdiomaActual.mockReturnValue('es');

        mocks.crearTraductor.mockReturnValue({
            idioma: 'es',
            traducir: vi.fn(),
        });
    });

    it('obtiene el idioma actual y crea el traductor', () => {
        crearPago();

        expect(mocks.obtenerIdiomaActual).toHaveBeenCalledTimes(1);

        expect(mocks.crearTraductor).toHaveBeenCalledTimes(1);
        expect(mocks.crearTraductor).toHaveBeenCalledWith('es');
    });

    it('construye los cuatro adaptadores HTTP', () => {
        crearPago();

        expect(mocks.HttpAltaClienteAdapter).toHaveBeenCalledTimes(1);
        expect(mocks.HttpCrearReservaAdapter).toHaveBeenCalledTimes(1);
        expect(mocks.HttpObtenerCarritoPagoAdapter).toHaveBeenCalledTimes(1);
        expect(mocks.HttpPrepararPagoRedsysAdapter).toHaveBeenCalledTimes(1);
    });

    it('construye cada caso de uso con su adaptador correspondiente', () => {
        crearPago();

        expect(mocks.AltaClienteUseCase).toHaveBeenCalledWith(
            mocks.adapters.altaCliente
        );

        expect(mocks.CrearReservaUseCase).toHaveBeenCalledWith(
            mocks.adapters.crearReserva
        );

        expect(mocks.ObtenerCarritoPagoUseCase).toHaveBeenCalledWith(
            mocks.adapters.obtenerCarrito
        );

        expect(mocks.PrepararPagoRedsysUseCase).toHaveBeenCalledWith(
            mocks.adapters.prepararRedsys
        );
    });

    it('entrega a pagoPage todas las dependencias correctamente ensambladas', () => {
        crearPago();

        expect(mocks.pagoPage).toHaveBeenCalledTimes(1);

        expect(mocks.pagoPage).toHaveBeenCalledWith({
            traductor: mocks.crearTraductor.mock.results[0]?.value,
            altaCliente: mocks.useCases.altaCliente,
            crearReserva: mocks.useCases.crearReserva,
            obtenerCarritoPago: mocks.useCases.obtenerCarrito,
            prepararPagoRedsys: mocks.useCases.prepararRedsys,
        });
    });

    it('no espera la resolución de pagoPage', () => {
        mocks.pagoPage.mockReturnValue(
            new Promise<void>(() => {
                // Simula una operación asíncrona todavía pendiente.
            })
        );

        expect(() => crearPago()).not.toThrow();
    });
});
