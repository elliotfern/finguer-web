/**
 * @vitest-environment jsdom
 */

import { beforeEach, describe, expect, it } from 'vitest';

import {
    inicializarValidacionFormularioPago,
    validarFormularioPago,
} from '../../../../../src/frontend/Presentation/Pago/ValidarFormularioPago';

function crearContenedorPago(factura = true): HTMLElement {
    const contenedor = document.createElement('div');

    contenedor.innerHTML = `
        <form>
            <input id="nombre" required value="Elliot Developer">
            <span id="error-nombre"></span>

            <input id="telefono" type="tel" required value="+34600111222">
            <span id="error-telefono"></span>

            <input id="email" type="email" required value="elliot@example.com">
            <span id="error-email"></span>

            <input id="necesita_factura" type="checkbox" ${factura ? 'checked' : ''}>

            <input id="empresa" ${factura ? 'required' : ''} value="Finguer SL">
            <span id="error-empresa"></span>

            <input id="nif" ${factura ? 'required' : ''} value="B12345678">
            <span id="error-nif"></span>

            <input id="direccion" ${factura ? 'required' : ''} value="Calle Mayor 10">
            <span id="error-direccion"></span>

            <input id="ciudad" ${factura ? 'required' : ''} value="Terrassa">
            <span id="error-ciudad"></span>

            <input id="codigo_postal" ${factura ? 'required' : ''} value="08221">
            <span id="error-codigo_postal"></span>

            <select id="pais" ${factura ? 'required' : ''}>
                <option value="ES" selected>España</option>
            </select>
            <span id="error-pais"></span>

            <input id="terminos_condiciones" type="checkbox" required checked>
            <span id="aviso_terminos" style="display: none"></span>
        </form>
    `;

    document.body.appendChild(contenedor);

    return contenedor;
}

function obtenerInput(contenedor: HTMLElement, id: string): HTMLInputElement {
    const elemento = contenedor.querySelector<HTMLInputElement>(`#${id}`);

    if (elemento === null) {
        throw new Error(`No existe el input ${id}`);
    }

    return elemento;
}

function obtenerFeedback(contenedor: HTMLElement, id: string): HTMLElement {
    const elemento = contenedor.querySelector<HTMLElement>(`#error-${id}`);

    if (elemento === null) {
        throw new Error(`No existe el feedback ${id}`);
    }

    return elemento;
}

function emitirEvento(
    elemento: HTMLElement,
    tipo: 'blur' | 'input' | 'change'
): void {
    elemento.dispatchEvent(new Event(tipo, { bubbles: true }));
}

describe('validarFormularioPago', () => {
    let contenedor: HTMLElement;

    beforeEach(() => {
        document.body.innerHTML = '';
        contenedor = crearContenedorPago();
    });

    describe('validación general', () => {
        it('acepta un formulario con todos los campos válidos', () => {
            expect(validarFormularioPago(contenedor)).toBe(true);
        });

        it('rechaza un campo obligatorio vacío', () => {
            obtenerInput(contenedor, 'nombre').value = '';

            expect(validarFormularioPago(contenedor)).toBe(false);
        });

        it('marca como inválido un campo obligatorio vacío', () => {
            const nombre = obtenerInput(contenedor, 'nombre');
            nombre.value = '';

            validarFormularioPago(contenedor);

            expect(nombre.classList.contains('is-invalid')).toBe(true);
            expect(nombre.classList.contains('is-valid')).toBe(false);
        });

        it('muestra el mensaje de validación en el feedback', () => {
            const nombre = obtenerInput(contenedor, 'nombre');
            nombre.value = '';

            validarFormularioPago(contenedor);

            expect(obtenerFeedback(contenedor, 'nombre').textContent).toBe(
                nombre.validationMessage
            );
        });

        it('marca como válido un campo obligatorio con contenido correcto', () => {
            const nombre = obtenerInput(contenedor, 'nombre');

            validarFormularioPago(contenedor);

            expect(nombre.classList.contains('is-valid')).toBe(true);
            expect(nombre.classList.contains('is-invalid')).toBe(false);
        });

        it('elimina el feedback cuando un campo vuelve a ser válido', () => {
            const nombre = obtenerInput(contenedor, 'nombre');
            const feedback = obtenerFeedback(contenedor, 'nombre');

            nombre.value = '';
            validarFormularioPago(contenedor);

            expect(feedback.textContent).not.toBe('');

            nombre.value = 'Elliot Developer';
            validarFormularioPago(contenedor);

            expect(feedback.textContent).toBe('');
            expect(nombre.classList.contains('is-valid')).toBe(true);
        });

        it('pone el foco en el primer campo inválido', () => {
            const nombre = obtenerInput(contenedor, 'nombre');
            const telefono = obtenerInput(contenedor, 'telefono');

            nombre.value = '';
            telefono.value = '';

            validarFormularioPago(contenedor);

            expect(document.activeElement).toBe(nombre);
        });

        it('no marca como inválidos los campos opcionales vacíos', () => {
            const contenedorSinFactura = crearContenedorPago(false);
            const empresa = obtenerInput(contenedorSinFactura, 'empresa');

            empresa.value = '';

            expect(validarFormularioPago(contenedorSinFactura)).toBe(true);
            expect(empresa.classList.contains('is-invalid')).toBe(false);
        });
    });

    describe('validación del teléfono', () => {
        it.each([
            '+34600111222',
            '600111222',
            '600 111 222',
            '+34 600 111 222',
            '(600) 111-222',
        ])('acepta el teléfono %s', (telefono) => {
            const campo = obtenerInput(contenedor, 'telefono');
            campo.value = telefono;

            expect(validarFormularioPago(contenedor)).toBe(true);
            expect(campo.validity.valid).toBe(true);
        });

        it.each([
            '12345',
            'abcdefghi',
            '600111222abc',
            '1234567890123456',
            '+',
        ])('rechaza el teléfono %s', (telefono) => {
            const campo = obtenerInput(contenedor, 'telefono');
            campo.value = telefono;

            expect(validarFormularioPago(contenedor)).toBe(false);
            expect(campo.validity.valid).toBe(false);
            expect(campo.validationMessage).toBe(
                'Introduce un número de teléfono válido'
            );
        });

        it('rechaza un teléfono vacío', () => {
            const campo = obtenerInput(contenedor, 'telefono');
            campo.value = '';

            expect(validarFormularioPago(contenedor)).toBe(false);
            expect(campo.validationMessage).toBe(
                'Introduce un número de teléfono válido'
            );
        });
    });

    describe('términos y condiciones', () => {
        it('rechaza los términos cuando no están aceptados', () => {
            const terminos = obtenerInput(contenedor, 'terminos_condiciones');

            terminos.checked = false;

            expect(validarFormularioPago(contenedor)).toBe(false);
        });

        it('marca los términos como inválidos cuando no se aceptan', () => {
            const terminos = obtenerInput(contenedor, 'terminos_condiciones');

            terminos.checked = false;

            validarFormularioPago(contenedor);

            expect(terminos.classList.contains('is-invalid')).toBe(true);
            expect(terminos.classList.contains('is-valid')).toBe(false);
        });

        it('muestra el aviso cuando los términos no están aceptados', () => {
            const terminos = obtenerInput(contenedor, 'terminos_condiciones');
            const aviso =
                contenedor.querySelector<HTMLElement>('#aviso_terminos');

            terminos.checked = false;

            validarFormularioPago(contenedor);

            expect(aviso?.style.display).toBe('block');
        });

        it('oculta el aviso cuando los términos están aceptados', () => {
            const aviso =
                contenedor.querySelector<HTMLElement>('#aviso_terminos');

            validarFormularioPago(contenedor);

            expect(aviso?.style.display).toBe('none');
        });

        it('permite validar el formulario cuando no existe el checkbox de términos', () => {
            contenedor.querySelector('#terminos_condiciones')?.remove();

            expect(validarFormularioPago(contenedor)).toBe(true);
        });

        it('pone el foco en los términos cuando son el único campo inválido', () => {
            const terminos = obtenerInput(contenedor, 'terminos_condiciones');

            terminos.checked = false;

            validarFormularioPago(contenedor);

            expect(document.activeElement).toBe(terminos);
        });
    });

    describe('inicialización y eventos', () => {
        it('no muestra errores antes de visitar un campo', () => {
            const nombre = obtenerInput(contenedor, 'nombre');

            inicializarValidacionFormularioPago(contenedor);

            nombre.value = '';

            emitirEvento(nombre, 'input');

            expect(nombre.classList.contains('is-invalid')).toBe(false);
        });

        it('valida un campo cuando pierde el foco', () => {
            const nombre = obtenerInput(contenedor, 'nombre');

            inicializarValidacionFormularioPago(contenedor);

            nombre.value = '';

            emitirEvento(nombre, 'blur');

            expect(nombre.classList.contains('is-invalid')).toBe(true);
        });

        it('actualiza la validación al escribir después de visitar el campo', () => {
            const nombre = obtenerInput(contenedor, 'nombre');

            inicializarValidacionFormularioPago(contenedor);

            nombre.value = '';
            emitirEvento(nombre, 'blur');

            expect(nombre.classList.contains('is-invalid')).toBe(true);

            nombre.value = 'Elliot Developer';
            emitirEvento(nombre, 'input');

            expect(nombre.classList.contains('is-valid')).toBe(true);
            expect(nombre.classList.contains('is-invalid')).toBe(false);
        });

        it('actualiza la validación al cambiar un campo visitado', () => {
            const nombre = obtenerInput(contenedor, 'nombre');

            inicializarValidacionFormularioPago(contenedor);

            nombre.value = '';
            emitirEvento(nombre, 'blur');

            nombre.value = 'Elliot Developer';
            emitirEvento(nombre, 'change');

            expect(nombre.classList.contains('is-valid')).toBe(true);
        });

        it('valida el campo de teléfono al perder el foco', () => {
            const telefono = obtenerInput(contenedor, 'telefono');

            inicializarValidacionFormularioPago(contenedor);

            telefono.value = '12345';
            emitirEvento(telefono, 'blur');

            expect(telefono.classList.contains('is-invalid')).toBe(true);
            expect(telefono.validationMessage).toBe(
                'Introduce un número de teléfono válido'
            );
        });

        it('elimina los estados de validación de facturación al desactivar la factura', () => {
            const necesitaFactura = obtenerInput(
                contenedor,
                'necesita_factura'
            );
            const empresa = obtenerInput(contenedor, 'empresa');

            inicializarValidacionFormularioPago(contenedor);

            empresa.value = '';
            emitirEvento(empresa, 'blur');

            expect(empresa.classList.contains('is-invalid')).toBe(true);

            necesitaFactura.checked = false;
            emitirEvento(necesitaFactura, 'change');

            expect(empresa.classList.contains('is-invalid')).toBe(false);
            expect(empresa.classList.contains('is-valid')).toBe(false);
            expect(obtenerFeedback(contenedor, 'empresa').textContent).toBe('');
        });

        it('valida los campos de facturación visitados al activar la factura', () => {
            const contenedorSinFactura = crearContenedorPago(false);
            const necesitaFactura = obtenerInput(
                contenedorSinFactura,
                'necesita_factura'
            );
            const empresa = obtenerInput(contenedorSinFactura, 'empresa');

            inicializarValidacionFormularioPago(contenedorSinFactura);

            // El campo se visita mientras la factura está desactivada.
            empresa.value = '';
            emitirEvento(empresa, 'blur');

            expect(empresa.classList.contains('is-invalid')).toBe(false);

            // Simulamos el cambio de required que realiza el renderizado del formulario.
            necesitaFactura.checked = true;
            empresa.required = true;

            emitirEvento(necesitaFactura, 'change');

            expect(empresa.classList.contains('is-invalid')).toBe(true);
            expect(empresa.classList.contains('is-valid')).toBe(false);
        });

        it('no muestra errores de facturación no visitados al activar la factura', () => {
            const necesitaFactura = obtenerInput(
                contenedor,
                'necesita_factura'
            );
            const empresa = obtenerInput(contenedor, 'empresa');

            inicializarValidacionFormularioPago(contenedor);

            empresa.value = '';
            necesitaFactura.checked = false;
            emitirEvento(necesitaFactura, 'change');

            necesitaFactura.checked = true;
            emitirEvento(necesitaFactura, 'change');

            expect(empresa.classList.contains('is-invalid')).toBe(false);
        });

        it('valida los términos al perder el foco', () => {
            const terminos = obtenerInput(contenedor, 'terminos_condiciones');

            inicializarValidacionFormularioPago(contenedor);

            terminos.checked = false;
            emitirEvento(terminos, 'blur');

            expect(terminos.classList.contains('is-invalid')).toBe(true);
        });

        it('actualiza los términos al cambiarlos después de visitarlos', () => {
            const terminos = obtenerInput(contenedor, 'terminos_condiciones');

            inicializarValidacionFormularioPago(contenedor);

            terminos.checked = false;
            emitirEvento(terminos, 'blur');

            expect(terminos.classList.contains('is-invalid')).toBe(true);

            terminos.checked = true;
            emitirEvento(terminos, 'change');

            expect(terminos.classList.contains('is-valid')).toBe(true);
            expect(terminos.classList.contains('is-invalid')).toBe(false);
        });
    });
});
