/** @vitest-environment jsdom */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AltaClienteUseCase } from '../../../../../src/frontend/Application/Pago/UseCase/AltaClienteUseCase';
import { CrearReservaUseCase } from '../../../../../src/frontend/Application/Pago/UseCase/CrearReservaUseCase';
import { ObtenerCarritoPagoUseCase } from '../../../../../src/frontend/Application/Pago/UseCase/ObtenerCarritoPagoUseCase';
import { PrepararPagoRedsysUseCase } from '../../../../../src/frontend/Application/Pago/UseCase/PrepararPagoRedsysUseCase';

import type { AltaClientePort } from '../../../../../src/frontend/Application/Pago/Port/AltaClientePort';
import type { CrearReservaPort } from '../../../../../src/frontend/Application/Pago/Port/CrearReservaPort';
import type { ObtenerCarritoPagoPort } from '../../../../../src/frontend/Application/Pago/Port/ObtenerCarritoPagoPort';
import type { PrepararPagoRedsysPort } from '../../../../../src/frontend/Application/Pago/Port/PrepararPagoRedsysPort';

import type { CarritoPagoDTO } from '../../../../../src/frontend/Application/Pago/DTO/CarritoPagoDTO';
import type { PrepararPagoRedsysDTO } from '../../../../../src/frontend/Application/Pago/DTO/PrepararPagoRedsysDTO';

import { AltaClienteValidationError } from '../../../../../src/frontend/Application/Pago/Exception/AltaClienteValidationError';
import { ReservaValidationError } from '../../../../../src/frontend/Application/Pago/Exception/ReservaValidationError';

import type { CatalogoTraducciones } from '../../../../../src/frontend/Presentation/Shared/I18n/catalogos/es';
import type { Traductor } from '../../../../../src/frontend/Presentation/Shared/I18n/Traductor';

import { pagoPage } from '../../../../../src/frontend/Presentation/Pago/PagoPage';

const mocks = vi.hoisted(() => ({
    renderizarFormularioPago: vi.fn(),
    renderizarResumenReserva: vi.fn(),
    inicializarValidacionFormularioPago: vi.fn(),
    validarFormularioPago: vi.fn(() => true),
    mostrarErroresAltaCliente: vi.fn(),
    enviarPagoRedsys: vi.fn(),
}));

vi.mock(
    '../../../../../src/frontend/Presentation/Pago/RenderizarFormularioPago',
    () => ({
        renderizarFormularioPago: mocks.renderizarFormularioPago,
    })
);

vi.mock(
    '../../../../../src/frontend/Presentation/Pago/RenderizarResumenReserva',
    () => ({
        renderizarResumenReserva: mocks.renderizarResumenReserva,
    })
);

vi.mock(
    '../../../../../src/frontend/Presentation/Pago/ValidarFormularioPago',
    () => ({
        inicializarValidacionFormularioPago:
            mocks.inicializarValidacionFormularioPago,
        validarFormularioPago: mocks.validarFormularioPago,
    })
);

vi.mock(
    '../../../../../src/frontend/Presentation/Pago/MostrarErroresAltaCliente',
    () => ({
        mostrarErroresAltaCliente: mocks.mostrarErroresAltaCliente,
    })
);

vi.mock(
    '../../../../../src/frontend/Infrastructure/Pago/Http/Redireccion/EnviarPagoRedsys',
    () => ({
        enviarPagoRedsys: mocks.enviarPagoRedsys,
    })
);

const UUID = '0123456789abcdef0123456789abcdef';

const PREPARACION_REDSYS: PrepararPagoRedsysDTO = {
    params: 'parametros-redsys',
    signature: 'firma-redsys',
    idReserva: 'LOCALIZADOR-123',
};

const CARRITO: CarritoPagoDTO = {
    session: 'session-123',
    subtotal: 100,
    iva_total: 21,
    total: 121,
    hash: 'hash-carrito',
    updated_at: null,
    snapshot: {},
};

function crearTraductor(): Traductor {
    return {
        idioma: 'es',

        traducir<G extends keyof CatalogoTraducciones>(
            grupo: G,
            clave: keyof CatalogoTraducciones[G]
        ): string {
            return `${String(grupo)}.${String(clave)}`;
        },
    };
}

function crearDependencias() {
    const altaClienteCrear = vi
        .fn<AltaClientePort['crear']>()
        .mockResolvedValue({
            usuarioUuidHex: UUID,
        });

    const crearReserva = vi.fn<CrearReservaPort['crear']>().mockResolvedValue({
        message: 'Reserva creada',
    });

    const obtenerCarrito = vi
        .fn<ObtenerCarritoPagoPort['obtener']>()
        .mockResolvedValue(CARRITO);

    const prepararRedsys = vi
        .fn<PrepararPagoRedsysPort['preparar']>()
        .mockResolvedValue(PREPARACION_REDSYS);

    const altaClientePort: AltaClientePort = {
        crear: altaClienteCrear,
    };

    const crearReservaPort: CrearReservaPort = {
        crear: crearReserva,
    };

    const obtenerCarritoPort: ObtenerCarritoPagoPort = {
        obtener: obtenerCarrito,
    };

    const prepararRedsysPort: PrepararPagoRedsysPort = {
        preparar: prepararRedsys,
    };

    return {
        dependencies: {
            traductor: crearTraductor(),
            altaCliente: new AltaClienteUseCase(altaClientePort),
            crearReserva: new CrearReservaUseCase(crearReservaPort),
            obtenerCarritoPago: new ObtenerCarritoPagoUseCase(
                obtenerCarritoPort
            ),
            prepararPagoRedsys: new PrepararPagoRedsysUseCase(
                prepararRedsysPort
            ),
        },
        mocks: {
            altaClienteCrear,
            crearReserva,
            obtenerCarrito,
            prepararRedsys,
        },
    };
}

function crearFormulario(): void {
    document.body.innerHTML = `
        <main>
            <section id="pantallaPagament">
                <div id="formularioPago">
                    <input id="nombre" value="Juan Pérez">
                    <input id="email" value="juan@example.com">
                    <input id="telefono" value="+34 600 123 456">

                    <input id="empresa" value="">
                    <input id="nif" value="">
                    <input id="direccion" value="">
                    <input id="ciudad" value="">
                    <input id="codigo_postal" value="">
                    <input id="pais" value="">

                    <input id="vehiculo" value="Toyota Corolla">
                    <input id="matricula" value="1234ABC">
                    <input id="vuelo" value="IB1234">
                    <input id="numero_personas" value="2">

                    <div id="error-numero_personas"></div>

                    <div id="messageErr" class="d-none">
                        <span id="messageErrText"></span>
                    </div>

                    <div id="messageOk" class="d-none"></div>

                    <button id="pagamentTargeta" type="button">
                        Pagar
                    </button>
                </div>
            </section>

            <section id="pantallaPagamentError" style="display: none">
                <span id="messageErrText"></span>
            </section>
        </main>
    `;

    window.history.replaceState({}, '', '/pago/session-123');
}

function obtenerBotonPago(): HTMLButtonElement {
    const boton = document.querySelector<HTMLButtonElement>('#pagamentTargeta');

    if (boton === null) {
        throw new Error('No se encuentra el botón de pago');
    }

    return boton;
}

function obtenerCampo(id: string): HTMLInputElement {
    const campo = document.querySelector<HTMLInputElement>(`#${id}`);

    if (campo === null) {
        throw new Error(`No se encuentra el campo ${id}`);
    }

    return campo;
}

async function iniciarPago(): Promise<void> {
    obtenerBotonPago().click();

    await vi.waitFor(() => {
        expect(mocks.enviarPagoRedsys).toHaveBeenCalled();
    });
}

describe('PagoPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        crearFormulario();

        mocks.validarFormularioPago.mockReturnValue(true);
    });

    describe('Inicialización', () => {
        it('lanza un error si no existe el formulario de pago', async () => {
            const { dependencies } = crearDependencias();

            document.body.innerHTML = '';

            await expect(pagoPage(dependencies)).rejects.toThrow(
                'No se encuentra el contenedor del formulario de pago.'
            );
        });

        it('muestra un error si no existe una sesión válida', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            window.history.replaceState({}, '', '/pago');

            await pagoPage(dependencies);

            expect(dependenciasMocks.obtenerCarrito).not.toHaveBeenCalled();

            expect(mocks.renderizarFormularioPago).not.toHaveBeenCalled();

            expect(
                document
                    .querySelector('#pantallaPagament')
                    ?.getAttribute('style')
            ).toContain('display: none');

            expect(
                document
                    .querySelector('#pantallaPagamentError')
                    ?.getAttribute('style')
            ).toContain('display: block');
        });

        it('decodifica la sesión obtenida desde la URL', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            window.history.replaceState({}, '', '/pago/mi%20sesion');

            await pagoPage(dependencies);

            expect(dependenciasMocks.obtenerCarrito).toHaveBeenCalledWith(
                'mi sesion'
            );
        });

        it('renderiza el formulario y configura su validación', async () => {
            const { dependencies } = crearDependencias();

            await pagoPage(dependencies);

            expect(mocks.renderizarFormularioPago).toHaveBeenCalledTimes(1);

            expect(
                mocks.inicializarValidacionFormularioPago
            ).toHaveBeenCalledTimes(1);

            expect(mocks.renderizarFormularioPago).toHaveBeenCalledWith(
                document.querySelector('#formularioPago'),
                dependencies.traductor
            );
        });

        it('obtiene el carrito y renderiza el resumen de reserva', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            await pagoPage(dependencies);

            expect(dependenciasMocks.obtenerCarrito).toHaveBeenCalledWith(
                'session-123'
            );

            expect(mocks.renderizarResumenReserva).toHaveBeenCalledWith(
                CARRITO
            );
        });

        it('muestra un error si falla la obtención del carrito', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            dependenciasMocks.obtenerCarrito.mockRejectedValueOnce(
                new Error('No se pudo obtener el carrito')
            );

            await pagoPage(dependencies);

            expect(mocks.renderizarResumenReserva).not.toHaveBeenCalled();

            expect(
                document
                    .querySelector('#pantallaPagament')
                    ?.getAttribute('style')
            ).toContain('display: none');

            expect(
                document
                    .querySelector('#pantallaPagamentError')
                    ?.getAttribute('style')
            ).toContain('display: block');
        });

        it('utiliza el mensaje traducido si el error no es una instancia de Error', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            dependenciasMocks.obtenerCarrito.mockRejectedValueOnce(
                'error desconocido'
            );

            await pagoPage(dependencies);

            expect(document.querySelector('#messageErrText')?.textContent).toBe(
                'pago.errorMessage'
            );
        });
    });

    describe('Validación del formulario', () => {
        it('no inicia el pago si el formulario no es válido', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            mocks.validarFormularioPago.mockReturnValue(false);

            await pagoPage(dependencies);

            obtenerBotonPago().click();

            await Promise.resolve();

            expect(dependenciasMocks.prepararRedsys).not.toHaveBeenCalled();
            expect(dependenciasMocks.altaClienteCrear).not.toHaveBeenCalled();
            expect(dependenciasMocks.crearReserva).not.toHaveBeenCalled();

            expect(mocks.enviarPagoRedsys).not.toHaveBeenCalled();
        });

        it('oculta los mensajes anteriores antes de validar', async () => {
            const { dependencies } = crearDependencias();

            await pagoPage(dependencies);

            const messageErr = document.querySelector('#messageErr');
            const messageOk = document.querySelector('#messageOk');

            messageErr?.classList.remove('d-none');
            messageOk?.classList.remove('d-none');

            mocks.validarFormularioPago.mockReturnValue(false);

            obtenerBotonPago().click();

            await Promise.resolve();

            expect(messageErr?.classList.contains('d-none')).toBe(true);
            expect(messageOk?.classList.contains('d-none')).toBe(true);
        });
    });

    describe('Flujo de pago correcto', () => {
        it('ejecuta las operaciones en el orden correcto', async () => {
            const orden: string[] = [];

            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            dependenciasMocks.prepararRedsys.mockImplementation(async () => {
                orden.push('preparar-redsys');
                return PREPARACION_REDSYS;
            });

            dependenciasMocks.altaClienteCrear.mockImplementation(async () => {
                orden.push('alta-cliente');
                return { usuarioUuidHex: UUID };
            });

            dependenciasMocks.crearReserva.mockImplementation(async () => {
                orden.push('crear-reserva');
                return { message: 'Reserva creada' };
            });

            mocks.enviarPagoRedsys.mockImplementation(() => {
                orden.push('enviar-redsys');
            });

            await pagoPage(dependencies);
            await iniciarPago();

            expect(orden).toEqual([
                'preparar-redsys',
                'alta-cliente',
                'crear-reserva',
                'enviar-redsys',
            ]);
        });

        it('prepara Redsys con la sesión actual', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            await pagoPage(dependencies);
            await iniciarPago();

            expect(dependenciasMocks.prepararRedsys).toHaveBeenCalledWith(
                'session-123'
            );
        });

        it('crea el cliente con los datos del formulario', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            await pagoPage(dependencies);
            await iniciarPago();

            expect(dependenciasMocks.altaClienteCrear).toHaveBeenCalledWith({
                nombre: 'Juan Pérez',
                email: 'juan@example.com',
                telefono: '+34 600 123 456',
                empresa: '',
                nif: '',
                direccion: '',
                ciudad: '',
                codigo_postal: '',
                pais: '',
            });
        });

        it('crea la reserva utilizando el UUID y localizador obtenidos', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            await pagoPage(dependencies);
            await iniciarPago();

            expect(dependenciasMocks.crearReserva).toHaveBeenCalledWith({
                usuarioUuidHex: UUID,
                localizador: PREPARACION_REDSYS.idReserva,
                session: 'session-123',
                vehiculo: 'Toyota Corolla',
                matricula: '1234ABC',
                vuelo: 'IB1234',
                numeroPersonas: 2,
            });
        });

        it('envía a Redsys los parámetros de preparación obtenidos', async () => {
            const { dependencies } = crearDependencias();

            await pagoPage(dependencies);
            await iniciarPago();

            expect(mocks.enviarPagoRedsys).toHaveBeenCalledWith(
                PREPARACION_REDSYS
            );
        });

        it('mantiene deshabilitado el botón cuando el envío a Redsys tiene éxito', async () => {
            const { dependencies } = crearDependencias();

            await pagoPage(dependencies);
            await iniciarPago();

            expect(obtenerBotonPago().disabled).toBe(true);
        });
    });

    describe('Errores y recuperación', () => {
        it('reactiva el botón si falla la preparación de Redsys', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            dependenciasMocks.prepararRedsys.mockRejectedValueOnce(
                new Error('Error preparando el pago')
            );

            await pagoPage(dependencies);

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(
                    document.querySelector('#messageErrText')?.textContent
                ).toBe('Error preparando el pago');
            });

            expect(obtenerBotonPago().disabled).toBe(false);

            expect(dependenciasMocks.altaClienteCrear).not.toHaveBeenCalled();
        });

        it('muestra los errores de validación del alta del cliente', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            const error = new AltaClienteValidationError(
                'Datos del cliente incorrectos',
                {
                    email: {
                        label: 'Correo electrónico',
                        messages: ['El correo no es válido'],
                    },
                }
            );

            dependenciasMocks.altaClienteCrear.mockRejectedValueOnce(error);

            await pagoPage(dependencies);

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(mocks.mostrarErroresAltaCliente).toHaveBeenCalledWith(
                    document.querySelector('#formularioPago'),
                    error
                );
            });

            expect(obtenerBotonPago().disabled).toBe(false);
            expect(dependenciasMocks.crearReserva).not.toHaveBeenCalled();
        });

        it('muestra los errores de validación de la reserva', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            const error = new ReservaValidationError(
                'Datos de reserva incorrectos',
                {
                    numeroPersonas: {
                        label: 'Número de personas',
                        messages: ['El número de personas no es válido'],
                    },
                }
            );

            dependenciasMocks.crearReserva.mockRejectedValueOnce(error);

            await pagoPage(dependencies);

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(
                    obtenerCampo('numero_personas').classList.contains(
                        'is-invalid'
                    )
                ).toBe(true);
            });

            expect(
                document.querySelector('#error-numero_personas')?.textContent
            ).toBe('El número de personas no es válido');

            expect(document.querySelector('#messageErrText')?.textContent).toBe(
                'Datos de reserva incorrectos'
            );

            expect(obtenerBotonPago().disabled).toBe(false);
        });

        it('muestra un error general cuando ocurre un error desconocido', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            dependenciasMocks.altaClienteCrear.mockRejectedValueOnce(
                'error desconocido'
            );

            await pagoPage(dependencies);

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(
                    document.querySelector('#messageErrText')?.textContent
                ).toBe(
                    'No se pudo completar la operación. Inténtalo de nuevo.'
                );
            });

            expect(obtenerBotonPago().disabled).toBe(false);
        });

        it('no repite la preparación de Redsys al reintentar el alta del cliente', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            dependenciasMocks.altaClienteCrear
                .mockRejectedValueOnce(new Error('Error temporal'))
                .mockResolvedValueOnce({
                    usuarioUuidHex: UUID,
                });

            await pagoPage(dependencies);

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(obtenerBotonPago().disabled).toBe(false);
            });

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(mocks.enviarPagoRedsys).toHaveBeenCalled();
            });

            expect(dependenciasMocks.prepararRedsys).toHaveBeenCalledTimes(1);
            expect(dependenciasMocks.altaClienteCrear).toHaveBeenCalledTimes(2);
            expect(dependenciasMocks.crearReserva).toHaveBeenCalledTimes(1);
        });

        it('no repite la preparación ni el alta del cliente al reintentar la reserva', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            dependenciasMocks.crearReserva
                .mockRejectedValueOnce(new Error('Error temporal'))
                .mockResolvedValueOnce({
                    message: 'Reserva creada',
                });

            await pagoPage(dependencies);

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(obtenerBotonPago().disabled).toBe(false);
            });

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(mocks.enviarPagoRedsys).toHaveBeenCalled();
            });

            expect(dependenciasMocks.prepararRedsys).toHaveBeenCalledTimes(1);
            expect(dependenciasMocks.altaClienteCrear).toHaveBeenCalledTimes(1);
            expect(dependenciasMocks.crearReserva).toHaveBeenCalledTimes(2);
        });

        it('permite reintentar la preparación si esta falla', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            dependenciasMocks.prepararRedsys
                .mockRejectedValueOnce(new Error('Error temporal'))
                .mockResolvedValueOnce(PREPARACION_REDSYS);

            await pagoPage(dependencies);

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(obtenerBotonPago().disabled).toBe(false);
            });

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(mocks.enviarPagoRedsys).toHaveBeenCalled();
            });

            expect(dependenciasMocks.prepararRedsys).toHaveBeenCalledTimes(2);
            expect(dependenciasMocks.altaClienteCrear).toHaveBeenCalledTimes(1);
            expect(dependenciasMocks.crearReserva).toHaveBeenCalledTimes(1);
        });
    });

    describe('Prevención de operaciones duplicadas', () => {
        it('ignora un segundo clic mientras la operación está en curso', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            let resolverPreparacion:
                ((resultado: PrepararPagoRedsysDTO) => void) | undefined;

            dependenciasMocks.prepararRedsys.mockImplementation(
                () =>
                    new Promise<PrepararPagoRedsysDTO>((resolve) => {
                        resolverPreparacion = resolve;
                    })
            );

            await pagoPage(dependencies);

            const boton = obtenerBotonPago();

            boton.click();
            boton.click();

            expect(dependenciasMocks.prepararRedsys).toHaveBeenCalledTimes(1);
            expect(boton.disabled).toBe(true);

            resolverPreparacion?.(PREPARACION_REDSYS);

            await vi.waitFor(() => {
                expect(mocks.enviarPagoRedsys).toHaveBeenCalledTimes(1);
            });

            expect(dependenciasMocks.altaClienteCrear).toHaveBeenCalledTimes(1);
            expect(dependenciasMocks.crearReserva).toHaveBeenCalledTimes(1);
        });

        it('no vuelve a crear la reserva si falla el envío a Redsys', async () => {
            const { dependencies, mocks: dependenciasMocks } =
                crearDependencias();

            mocks.enviarPagoRedsys.mockImplementationOnce(() => {
                throw new Error('Error iniciando Redsys');
            });

            await pagoPage(dependencies);

            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(
                    document.querySelector('#messageErrText')?.textContent
                ).toBe('Error iniciando Redsys');
            });

            expect(obtenerBotonPago().disabled).toBe(false);

            // El envío se puede volver a intentar sin recrear la reserva.
            obtenerBotonPago().click();

            await vi.waitFor(() => {
                expect(mocks.enviarPagoRedsys).toHaveBeenCalledTimes(2);
            });

            expect(dependenciasMocks.prepararRedsys).toHaveBeenCalledTimes(1);
            expect(dependenciasMocks.altaClienteCrear).toHaveBeenCalledTimes(1);
            expect(dependenciasMocks.crearReserva).toHaveBeenCalledTimes(1);
        });
    });
});
