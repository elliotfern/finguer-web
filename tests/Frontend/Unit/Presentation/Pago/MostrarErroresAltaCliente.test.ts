/**
 * @vitest-environment jsdom
 */

import { beforeEach, describe, expect, it } from 'vitest';

import {
    AltaClienteValidationError,
    type AltaClienteValidationErrors,
} from '../../../../../src/frontend/Application/Pago/Exception/AltaClienteValidationError';
import { mostrarErroresAltaCliente } from '../../../../../src/frontend/Presentation/Pago/MostrarErroresAltaCliente';

describe('mostrarErroresAltaCliente', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <form id="formulario">
                <input id="nombre" class="is-valid">
                <div id="error-nombre"></div>

                <input id="email" class="is-valid">
                <div id="error-email"></div>

                <input id="telefono" class="is-valid">
                <div id="error-telefono"></div>

                <div id="messageErr" class="alert alert-danger d-none">
                    <span id="messageErrText"></span>
                </div>
            </form>
        `;
    });

    function crearError(
        message: string,
        fieldErrors: AltaClienteValidationErrors
    ): AltaClienteValidationError {
        return new AltaClienteValidationError(message, fieldErrors);
    }

    it('marca como inválido un campo con errores', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        const error = crearError('Hay errores en el formulario', {
            nombre: {
                label: 'Nombre y apellidos',
                messages: ['El nombre es obligatorio'],
            },
        });

        mostrarErroresAltaCliente(contenedor, error);

        const nombre = contenedor.querySelector('#nombre');

        expect(nombre?.classList.contains('is-invalid')).toBe(true);
        expect(nombre?.classList.contains('is-valid')).toBe(false);
    });

    it('muestra el mensaje de error del campo', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        const error = crearError('Datos incorrectos', {
            email: {
                label: 'Nombre y apellidos',
                messages: ['El correo electrónico no es válido'],
            },
        });

        mostrarErroresAltaCliente(contenedor, error);

        expect(contenedor.querySelector('#error-email')?.textContent).toBe(
            'El correo electrónico no es válido'
        );
    });

    it('concatena los mensajes de error de un mismo campo', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        const error = crearError('Datos incorrectos', {
            email: {
                label: 'Nombre y apellidos',
                messages: [
                    'El correo electrónico es obligatorio',
                    'El formato del correo electrónico no es válido',
                ],
            },
        });

        mostrarErroresAltaCliente(contenedor, error);

        expect(contenedor.querySelector('#error-email')?.textContent).toBe(
            'El correo electrónico es obligatorio El formato del correo electrónico no es válido'
        );
    });

    it('procesa los errores de varios campos', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        const error = crearError('Hay varios errores', {
            nombre: {
                label: 'Nombre y apellidos',
                messages: ['Nombre obligatorio'],
            },
            email: {
                label: 'Nombre y apellidos',
                messages: ['Correo no válido'],
            },
            telefono: {
                label: 'Nombre y apellidos',
                messages: ['Teléfono no válido'],
            },
        });

        mostrarErroresAltaCliente(contenedor, error);

        ['nombre', 'email', 'telefono'].forEach((campoId) => {
            const campo = contenedor.querySelector(`#${campoId}`);

            expect(campo?.classList.contains('is-invalid')).toBe(true);
            expect(campo?.classList.contains('is-valid')).toBe(false);
        });

        expect(contenedor.querySelector('#error-nombre')?.textContent).toBe(
            'Nombre obligatorio'
        );

        expect(contenedor.querySelector('#error-email')?.textContent).toBe(
            'Correo no válido'
        );

        expect(contenedor.querySelector('#error-telefono')?.textContent).toBe(
            'Teléfono no válido'
        );
    });

    it('ignora los campos que no existen en el formulario', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        const error = crearError('Hay errores', {
            campo_inexistente: {
                label: 'Nombre y apellidos',
                messages: ['Error desconocido'],
            },
        });

        expect(() => {
            mostrarErroresAltaCliente(contenedor, error);
        }).not.toThrow();
    });

    it('no falla cuando el campo existe pero no tiene elemento de feedback', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        contenedor.querySelector('#error-nombre')?.remove();

        const error = crearError('Hay errores', {
            nombre: {
                label: 'Nombre y apellidos',
                messages: ['Nombre obligatorio'],
            },
        });

        expect(() => {
            mostrarErroresAltaCliente(contenedor, error);
        }).not.toThrow();

        expect(
            contenedor
                .querySelector('#nombre')
                ?.classList.contains('is-invalid')
        ).toBe(true);
    });

    it('muestra la alerta general eliminando la clase d-none', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        const error = crearError('No se pudo registrar el cliente', {});

        mostrarErroresAltaCliente(contenedor, error);

        const alerta = contenedor.querySelector('#messageErr');

        expect(alerta?.classList.contains('d-none')).toBe(false);
    });

    it('muestra el mensaje general del error', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        const error = crearError('No se pudo registrar el cliente', {});

        mostrarErroresAltaCliente(contenedor, error);

        expect(contenedor.querySelector('#messageErrText')?.textContent).toBe(
            'No se pudo registrar el cliente'
        );
    });

    it('no falla cuando no existen los elementos de alerta general', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        contenedor.querySelector('#messageErr')?.remove();
        contenedor.querySelector('#messageErrText')?.remove();

        const error = crearError('Error de registro', {});

        expect(() => {
            mostrarErroresAltaCliente(contenedor, error);
        }).not.toThrow();
    });

    it('permite procesar errores sin campos específicos', () => {
        const contenedor = document.getElementById('formulario');

        if (contenedor === null) {
            throw new Error('No existe el formulario');
        }

        const error = crearError('Error general del servidor', {});

        expect(() => {
            mostrarErroresAltaCliente(contenedor, error);
        }).not.toThrow();

        expect(contenedor.querySelector('#messageErrText')?.textContent).toBe(
            'Error general del servidor'
        );
    });
});
