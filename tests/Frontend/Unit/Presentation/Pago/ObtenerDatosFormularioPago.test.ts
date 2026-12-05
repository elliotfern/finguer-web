/**
 * @vitest-environment jsdom
 */

import { beforeEach, describe, expect, it } from 'vitest';

import { obtenerDatosFormularioPago } from '../../../../../src/frontend/Presentation/Pago/ObtenerDatosFormularioPago';

describe('obtenerDatosFormularioPago', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <form>
                <input id="nombre" value="  Elliot Developer  ">
                <input id="telefono" value="  +34600111222  ">
                <input id="email" value="  elliot@example.com  ">
                <input id="empresa" value="  Finguer SL  ">
                <input id="nif" value="  B12345678  ">
                <input id="direccion" value="  Calle Mayor 10  ">
                <input id="ciudad" value="  Terrassa  ">
                <input id="codigo_postal" value="  08221  ">
                <select id="pais">
                    <option value="ES" selected>España</option>
                </select>
            </form>
        `;
    });

    it('obtiene todos los datos del formulario', () => {
        expect(obtenerDatosFormularioPago()).toEqual({
            nombre: 'Elliot Developer',
            telefono: '+34600111222',
            email: 'elliot@example.com',
            empresa: 'Finguer SL',
            nif: 'B12345678',
            direccion: 'Calle Mayor 10',
            ciudad: 'Terrassa',
            codigo_postal: '08221',
            pais: 'ES',
        });
    });

    it('elimina los espacios iniciales y finales de todos los valores', () => {
        const datos = obtenerDatosFormularioPago();

        Object.values(datos).forEach((valor) => {
            expect(valor).toBe(valor.trim());
        });
    });

    it('obtiene correctamente los campos de facturación vacíos', () => {
        const campos = [
            'empresa',
            'nif',
            'direccion',
            'ciudad',
            'codigo_postal',
            'pais',
        ];

        campos.forEach((id) => {
            const elemento = document.getElementById(id);

            if (
                elemento instanceof HTMLInputElement ||
                elemento instanceof HTMLSelectElement
            ) {
                elemento.value = '';
            }
        });

        const datos = obtenerDatosFormularioPago();

        expect(datos).toMatchObject({
            empresa: '',
            nif: '',
            direccion: '',
            ciudad: '',
            codigo_postal: '',
            pais: '',
        });
    });

    it('permite obtener los datos cuando los campos son inputs', () => {
        const datos = obtenerDatosFormularioPago();

        expect(datos.nombre).toBe('Elliot Developer');
        expect(datos.telefono).toBe('+34600111222');
        expect(datos.email).toBe('elliot@example.com');
    });

    it('permite obtener el país desde un select', () => {
        const pais = document.querySelector<HTMLSelectElement>('#pais');

        expect(pais).not.toBeNull();
        expect(obtenerDatosFormularioPago().pais).toBe('ES');
    });

    it('lanza un error cuando no existe un campo obligatorio del DTO', () => {
        document.getElementById('nombre')?.remove();

        expect(() => obtenerDatosFormularioPago()).toThrow(
            'No se encuentra el campo del formulario: nombre'
        );
    });

    it('lanza un error cuando un campo no es input ni select', () => {
        const nombre = document.getElementById('nombre');

        nombre?.replaceWith(
            Object.assign(document.createElement('textarea'), {
                id: 'nombre',
                value: 'Elliot Developer',
            })
        );

        expect(() => obtenerDatosFormularioPago()).toThrow(
            'No se encuentra el campo del formulario: nombre'
        );
    });

    it('lanza un error cuando falta un campo de facturación', () => {
        document.getElementById('empresa')?.remove();

        expect(() => obtenerDatosFormularioPago()).toThrow(
            'No se encuentra el campo del formulario: empresa'
        );
    });
});
