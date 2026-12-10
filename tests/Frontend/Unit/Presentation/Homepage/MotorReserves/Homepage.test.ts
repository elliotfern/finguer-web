/** @vitest-environment jsdom */

import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
    Object.defineProperties(window, {
        APP_ENV: {
            configurable: true,
            value: 'local',
        },
        APP_API_BASE: {
            configurable: true,
            value: 'https://api.finguer.local/api',
        },
        API_URL_SYMFONY: {
            configurable: true,
            value: 'https://api.finguer.local/api',
        },
        APP_DOMAIN_WEB: {
            configurable: true,
            value: 'https://finguer.local',
        },
        REDSYS_MERCHANT_URL: {
            configurable: true,
            value: 'https://sis-t.redsys.es:25443/sis/realizarPago',
        },
    });

    return {
        order: [] as string[],
        renderizarTarifas: vi.fn(),
        renderizarFormularioReserva: vi.fn(),
        inicializarBotonPagar: vi.fn(),
        dateRangePicker: vi.fn(),
        registrarListenersPressupost: vi.fn(),
        seleccionaHoraTipoReserva: vi.fn(),
        redirigirAPagament: vi.fn(),
    };
});

vi.mock(
    '../../../../../../src/frontend/Presentation/Homepage/RenderizarTarifas',
    () => ({
        renderizarTarifas: mocks.renderizarTarifas,
    })
);

vi.mock(
    '../../../../../../src/frontend/Presentation/Homepage/RenderizarFormularioReserva',
    () => ({
        renderizarFormularioReserva: mocks.renderizarFormularioReserva,
    })
);

vi.mock(
    '../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Formulari/ActualizarBotonPagar',
    () => ({
        inicializarBotonPagar: mocks.inicializarBotonPagar,
    })
);

vi.mock(
    '../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Calendari/DateRangePicker',
    () => ({
        DateRangePicker: mocks.dateRangePicker,
    })
);

vi.mock(
    '../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pressupost/RegistrarListenersPressupost',
    () => ({
        RegistrarListenersPressupost: mocks.registrarListenersPressupost,
    })
);

vi.mock(
    '../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Calendari/SeleccionaHoraTipoReserva',
    () => ({
        seleccionaHoraTipoReserva: mocks.seleccionaHoraTipoReserva,
    })
);

vi.mock(
    '../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pagament/RedirigirAPagament',
    () => ({
        RedirigirAPagament: mocks.redirigirAPagament,
    })
);

import type { ObtenerSesionCarrito } from '../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pagament/RedirigirAPagament';
import type { CotizarCarrito } from '../../../../../../src/frontend/Presentation/Homepage/MotorReserves/Pressupost/CotizarCarrito';
import type { Traductor } from '../../../../../../src/frontend/Presentation/Shared/I18n/Traductor';

import {
    homePage,
    type HomepageDependencies,
} from '../../../../../../src/frontend/Presentation/Homepage/Homepage';

describe('homePage', () => {
    let dependencies: HomepageDependencies;
    let contenedorTarifas: HTMLDivElement;
    let contenedorReserva: HTMLDivElement;

    beforeEach(() => {
        document.body.innerHTML = '';

        mocks.order.length = 0;

        Object.values(mocks).forEach((mock) => {
            if (typeof mock === 'function' && 'mockReset' in mock) {
                mock.mockReset();
            }
        });

        mocks.renderizarTarifas.mockImplementation(() => {
            mocks.order.push('renderizarTarifas');
        });

        mocks.renderizarFormularioReserva.mockImplementation(() => {
            mocks.order.push('renderizarFormularioReserva');
        });

        mocks.inicializarBotonPagar.mockImplementation(() => {
            mocks.order.push('inicializarBotonPagar');
        });

        mocks.dateRangePicker.mockImplementation(() => {
            mocks.order.push('DateRangePicker');
        });

        mocks.registrarListenersPressupost.mockImplementation(() => {
            mocks.order.push('RegistrarListenersPressupost');
        });

        mocks.seleccionaHoraTipoReserva.mockImplementation(() => {
            mocks.order.push('seleccionaHoraTipoReserva');
        });

        contenedorTarifas = document.createElement('div');
        contenedorTarifas.id = 'tarifas-reserva';

        contenedorReserva = document.createElement('div');
        contenedorReserva.id = 'reserva';

        document.body.append(contenedorTarifas, contenedorReserva);

        const traductor: Traductor = {
            idioma: 'es',
            traducir: () => 'Traducción de prueba',
        };

        const cotizarCarrito: CotizarCarrito = async () => ({
            diasReserva: 3,
            lineas: [],
            subtotal: 100,
            iva_total: 21,
            total: 121,
            hash: 'hash-123',
        });

        const obtenerSesionCarrito: ObtenerSesionCarrito = () => 'session-123';

        dependencies = {
            cotizarCarrito,
            obtenerSesionCarrito,
            traductor,
        };
    });

    it('lanza un error si no existe el contenedor de tarifas', () => {
        contenedorTarifas.remove();

        expect(() => homePage(dependencies)).toThrow(
            'No se encuentra el contenedor de tarifas.'
        );
    });

    it('lanza un error si no existe el contenedor de reserva', () => {
        contenedorReserva.remove();

        expect(() => homePage(dependencies)).toThrow(
            'No se encuentra el contenedor del formulario de reserva.'
        );
    });

    it('renderiza las tarifas y el formulario', () => {
        homePage(dependencies);

        expect(mocks.renderizarTarifas).toHaveBeenCalledWith(
            contenedorTarifas,
            dependencies.traductor
        );

        expect(mocks.renderizarFormularioReserva).toHaveBeenCalledWith(
            contenedorReserva,
            dependencies.traductor
        );
    });

    it('inicializa los módulos en el orden correcto', () => {
        homePage(dependencies);

        expect(mocks.order).toEqual([
            'renderizarTarifas',
            'renderizarFormularioReserva',
            'inicializarBotonPagar',
            'DateRangePicker',
            'RegistrarListenersPressupost',
            'seleccionaHoraTipoReserva',
        ]);
    });

    it('pasa las dependencias correctas a los módulos de inicialización', () => {
        homePage(dependencies);

        expect(mocks.inicializarBotonPagar).toHaveBeenCalledWith(
            dependencies.traductor
        );

        expect(mocks.dateRangePicker).toHaveBeenCalledWith(
            dependencies.cotizarCarrito,
            dependencies.traductor
        );

        expect(mocks.registrarListenersPressupost).toHaveBeenCalledWith(
            dependencies.cotizarCarrito,
            dependencies.traductor
        );

        expect(mocks.seleccionaHoraTipoReserva).toHaveBeenCalledWith(
            dependencies.traductor
        );
    });

    it('registra el evento click en todos los botones de pago', () => {
        const primerBoton = document.createElement('button');
        primerBoton.className = 'payButton';

        const segundoBoton = document.createElement('button');
        segundoBoton.className = 'payButton';

        document.body.append(primerBoton, segundoBoton);

        homePage(dependencies);

        primerBoton.click();
        segundoBoton.click();

        expect(mocks.redirigirAPagament).toHaveBeenCalledTimes(2);

        expect(mocks.redirigirAPagament).toHaveBeenNthCalledWith(
            1,
            dependencies.obtenerSesionCarrito,
            dependencies.traductor
        );

        expect(mocks.redirigirAPagament).toHaveBeenNthCalledWith(
            2,
            dependencies.obtenerSesionCarrito,
            dependencies.traductor
        );
    });

    it('evita la navegación nativa al pulsar el botón de pago', () => {
        const boton = document.createElement('button');
        boton.className = 'payButton';

        document.body.appendChild(boton);

        homePage(dependencies);

        const evento = new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
        });

        boton.dispatchEvent(evento);

        expect(evento.defaultPrevented).toBe(true);
        expect(mocks.redirigirAPagament).toHaveBeenCalledTimes(1);
    });

    it('no registra errores ni redirecciones si no hay botones de pago', () => {
        expect(() => homePage(dependencies)).not.toThrow();

        expect(mocks.redirigirAPagament).not.toHaveBeenCalled();
    });
});
