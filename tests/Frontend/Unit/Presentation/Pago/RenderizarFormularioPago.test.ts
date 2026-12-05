/** @vitest-environment jsdom */

import { describe, expect, it } from 'vitest';

import type { Idioma } from '../../../../../src/frontend/Presentation/Shared/I18n/Idioma';
import type { Traductor } from '../../../../../src/frontend/Presentation/Shared/I18n/Traductor';
import type { CatalogoTraducciones } from '../../../../../src/frontend/Presentation/Shared/I18n/catalogos/es';

import { renderizarFormularioPago } from '../../../../../src/frontend/Presentation/Pago/RenderizarFormularioPago';

function crearTraductor(
    idioma: Idioma = 'es',
    valores: Record<string, string> = {}
): Traductor {
    return {
        idioma,

        traducir<G extends keyof CatalogoTraducciones>(
            grupo: G,
            clave: keyof CatalogoTraducciones[G]
        ): string {
            const identificador = `${String(grupo)}.${String(clave)}`;

            return valores[identificador] ?? identificador;
        },
    };
}

function crearContenedor(): HTMLElement {
    const contenedor = document.createElement('div');

    document.body.appendChild(contenedor);

    return contenedor;
}

function obtenerCampo<T extends HTMLElement>(
    contenedor: HTMLElement,
    selector: string
): T {
    const campo = contenedor.querySelector<T>(selector);

    if (campo === null) {
        throw new Error(`No se encuentra el elemento: ${selector}`);
    }

    return campo;
}

function renderizar(
    idioma: Idioma = 'es',
    valores: Record<string, string> = {}
): HTMLElement {
    const contenedor = crearContenedor();

    renderizarFormularioPago(contenedor, crearTraductor(idioma, valores));

    return contenedor;
}

describe('renderizarFormularioPago', () => {
    describe('Estructura general', () => {
        it('renderiza las dos pantallas principales', () => {
            const contenedor = renderizar();

            expect(
                contenedor.querySelector('#pantallaPagamentError')
            ).not.toBeNull();

            expect(
                contenedor.querySelector('#pantallaPagament')
            ).not.toBeNull();
        });

        it('mantiene oculta inicialmente la pantalla de error', () => {
            const contenedor = renderizar();

            const pantallaError = obtenerCampo<HTMLElement>(
                contenedor,
                '#pantallaPagamentError'
            );

            expect(pantallaError.style.display).toBe('none');
        });

        it('renderiza los mensajes de éxito y error ocultos', () => {
            const contenedor = renderizar();

            expect(
                obtenerCampo(contenedor, '#messageOk').classList.contains(
                    'd-none'
                )
            ).toBe(true);

            expect(
                obtenerCampo(contenedor, '#messageErr').classList.contains(
                    'd-none'
                )
            ).toBe(true);
        });

        it('renderiza el contenido traducido', () => {
            const contenedor = renderizar('es', {
                'pago.cliente': 'Datos del cliente',
                'pago.vehiculo': 'Datos del vehículo',
                'pago.facturacion': 'Datos de facturación',
            });

            expect(contenedor.textContent).toContain('Datos del cliente');
            expect(contenedor.textContent).toContain('Datos del vehículo');
            expect(contenedor.textContent).toContain('Datos de facturación');
        });
    });

    describe('Campos del cliente', () => {
        it.each(['nombre', 'email', 'telefono'])(
            'renderiza el campo %s como obligatorio',
            (id) => {
                const contenedor = renderizar();

                const campo = obtenerCampo<HTMLInputElement>(
                    contenedor,
                    `#${id}`
                );

                expect(campo.required).toBe(true);
            }
        );

        it('renderiza los campos con sus tipos correspondientes', () => {
            const contenedor = renderizar();

            expect(
                obtenerCampo<HTMLInputElement>(contenedor, '#nombre').type
            ).toBe('text');

            expect(
                obtenerCampo<HTMLInputElement>(contenedor, '#email').type
            ).toBe('email');

            expect(
                obtenerCampo<HTMLInputElement>(contenedor, '#telefono').type
            ).toBe('tel');
        });

        it('renderiza los contenedores de feedback de los campos', () => {
            const contenedor = renderizar();

            for (const id of ['nombre', 'email', 'telefono']) {
                expect(contenedor.querySelector(`#error-${id}`)).not.toBeNull();
            }
        });
    });

    describe('Campos del vehículo', () => {
        it('renderiza los campos obligatorios del vehículo', () => {
            const contenedor = renderizar();

            for (const id of ['matricula', 'vuelo', 'numero_personas']) {
                const campo = obtenerCampo<HTMLInputElement>(
                    contenedor,
                    `#${id}`
                );

                expect(campo.required).toBe(true);
            }
        });

        it('no obliga a introducir el tipo de vehículo', () => {
            const contenedor = renderizar();

            const vehiculo = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#vehiculo'
            );

            expect(vehiculo.required).toBe(false);
        });

        it('configura los límites del número de personas', () => {
            const contenedor = renderizar();

            const personas = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#numero_personas'
            );

            expect(personas.type).toBe('number');
            expect(personas.min).toBe('1');
            expect(personas.max).toBe('9');
            expect(personas.required).toBe(true);
        });
    });

    describe('Facturación', () => {
        it('renderiza el checkbox de necesidad de factura', () => {
            const contenedor = renderizar();

            const checkbox = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#necesita_factura'
            );

            expect(checkbox.type).toBe('checkbox');
            expect(checkbox.checked).toBe(false);
        });

        it('deja todos los campos de facturación como opcionales inicialmente', () => {
            const contenedor = renderizar();

            for (const id of [
                'empresa',
                'nif',
                'direccion',
                'ciudad',
                'codigo_postal',
                'pais',
            ]) {
                const campo = obtenerCampo<
                    HTMLInputElement | HTMLSelectElement
                >(contenedor, `#${id}`);

                expect(campo.required).toBe(false);
            }
        });

        it('hace obligatorios todos los campos al marcar el checkbox', () => {
            const contenedor = renderizar();

            const checkbox = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#necesita_factura'
            );

            checkbox.checked = true;
            checkbox.dispatchEvent(new Event('change'));

            for (const id of [
                'empresa',
                'nif',
                'direccion',
                'ciudad',
                'codigo_postal',
                'pais',
            ]) {
                const campo = obtenerCampo<
                    HTMLInputElement | HTMLSelectElement
                >(contenedor, `#${id}`);

                expect(campo.required).toBe(true);
            }
        });

        it('vuelve a hacer opcionales todos los campos al desmarcar el checkbox', () => {
            const contenedor = renderizar();

            const checkbox = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#necesita_factura'
            );

            checkbox.checked = true;
            checkbox.dispatchEvent(new Event('change'));

            checkbox.checked = false;
            checkbox.dispatchEvent(new Event('change'));

            for (const id of [
                'empresa',
                'nif',
                'direccion',
                'ciudad',
                'codigo_postal',
                'pais',
            ]) {
                const campo = obtenerCampo<
                    HTMLInputElement | HTMLSelectElement
                >(contenedor, `#${id}`);

                expect(campo.required).toBe(false);
            }
        });

        it('limpia los estados de validación Bootstrap al desmarcar la factura', () => {
            const contenedor = renderizar();

            const checkbox = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#necesita_factura'
            );

            const empresa = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#empresa'
            );

            checkbox.checked = true;
            checkbox.dispatchEvent(new Event('change'));

            empresa.classList.add('is-invalid', 'is-valid');

            checkbox.checked = false;
            checkbox.dispatchEvent(new Event('change'));

            expect(empresa.classList.contains('is-invalid')).toBe(false);
            expect(empresa.classList.contains('is-valid')).toBe(false);
        });

        it('limpia los mensajes de feedback al desmarcar la factura', () => {
            const contenedor = renderizar();

            const checkbox = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#necesita_factura'
            );

            const feedback = obtenerCampo<HTMLElement>(
                contenedor,
                '#error-empresa'
            );

            checkbox.checked = true;
            checkbox.dispatchEvent(new Event('change'));

            feedback.textContent = 'La empresa es obligatoria';

            checkbox.checked = false;
            checkbox.dispatchEvent(new Event('change'));

            expect(feedback.textContent).toBe('');
        });

        it('mantiene los estados de validación al activar la factura', () => {
            const contenedor = renderizar();

            const checkbox = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#necesita_factura'
            );

            const empresa = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#empresa'
            );

            empresa.classList.add('is-invalid');

            checkbox.checked = true;
            checkbox.dispatchEvent(new Event('change'));

            expect(empresa.classList.contains('is-invalid')).toBe(true);
        });
    });

    describe('Países', () => {
        it('renderiza el selector de países', () => {
            const contenedor = renderizar();

            const pais = obtenerCampo<HTMLSelectElement>(contenedor, '#pais');

            expect(pais.tagName).toBe('SELECT');
            expect(pais.options.length).toBeGreaterThan(40);
        });

        it('incluye una opción inicial para seleccionar país', () => {
            const contenedor = renderizar();

            const pais = obtenerCampo<HTMLSelectElement>(contenedor, '#pais');

            expect(pais.options[0].value).toBe('');
            expect(pais.options[0].textContent).toBe('pago.seleccionPais');
        });

        it('incluye España e Italia en la lista', () => {
            const contenedor = renderizar();

            const pais = obtenerCampo<HTMLSelectElement>(contenedor, '#pais');

            expect(
                Array.from(pais.options).some(
                    (opcion) => opcion.value === 'España'
                )
            ).toBe(true);

            expect(
                Array.from(pais.options).some(
                    (opcion) => opcion.value === 'Italia'
                )
            ).toBe(true);
        });

        it('utiliza los nombres de países del idioma seleccionado', () => {
            const contenedor = renderizar('en');

            const pais = obtenerCampo<HTMLSelectElement>(contenedor, '#pais');

            const opcionEspaña = Array.from(pais.options).find(
                (opcion) => opcion.value === 'España'
            );

            const opcionItalia = Array.from(pais.options).find(
                (opcion) => opcion.value === 'Italia'
            );

            expect(opcionEspaña?.textContent?.trim()).toBe('Spain');
            expect(opcionItalia?.textContent?.trim()).toBe('Italy');
        });

        it('conserva los valores internos de los países independientemente del idioma', () => {
            const contenedor = renderizar('en');

            const pais = obtenerCampo<HTMLSelectElement>(contenedor, '#pais');

            const opcionEspaña = Array.from(pais.options).find(
                (opcion) => opcion.textContent?.trim() === 'Spain'
            );

            expect(opcionEspaña?.value).toBe('España');
        });
    });

    describe('Seguridad HTML', () => {
        it('escapa las traducciones antes de introducirlas en el HTML', () => {
            const contenidoMalicioso = '<img src=x onerror="alert(1)">';

            const contenedor = renderizar('es', {
                'pago.cliente': contenidoMalicioso,
            });

            expect(contenedor.querySelector('h3 img')).toBeNull();

            expect(contenedor.textContent).toContain(contenidoMalicioso);
        });

        it('escapa los caracteres especiales de las traducciones', () => {
            const contenedor = renderizar('es', {
                'pago.cliente': `A & B < C > D "E" 'F'`,
            });

            const encabezado = Array.from(
                contenedor.querySelectorAll('h3')
            ).find((elemento) => elemento.textContent?.includes('A & B'));

            expect(encabezado?.textContent).toBe(`A & B < C > D "E" 'F'`);
        });
    });

    describe('Elementos auxiliares', () => {
        it('renderiza el checkbox de aceptación de términos como obligatorio', () => {
            const contenedor = renderizar();

            const terminos = obtenerCampo<HTMLInputElement>(
                contenedor,
                '#terminos_condiciones'
            );

            expect(terminos.type).toBe('checkbox');
            expect(terminos.required).toBe(true);
        });

        it('renderiza el aviso de aceptación de términos', () => {
            const contenedor = renderizar();

            expect(contenedor.querySelector('#aviso_terminos')).not.toBeNull();
        });

        it('renderiza el botón de pago', () => {
            const contenedor = renderizar();

            const boton = obtenerCampo<HTMLButtonElement>(
                contenedor,
                '#pagamentTargeta'
            );

            expect(boton.type).toBe('button');
        });

        it('renderiza los elementos del resumen de reserva', () => {
            const contenedor = renderizar();

            for (const id of [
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
            ]) {
                expect(contenedor.querySelector(`#${id}`)).not.toBeNull();
            }
        });
    });
});
