import type { AltaClienteDTO } from '../../Application/Pago/DTO/AltaClienteDTO';

function obtenerValor(id: string): string {
    const elemento = document.getElementById(id);

    if (
        !(elemento instanceof HTMLInputElement) &&
        !(elemento instanceof HTMLSelectElement)
    ) {
        throw new Error(`No se encuentra el campo del formulario: ${id}`);
    }

    return elemento.value.trim();
}

export function obtenerDatosFormularioPago(): AltaClienteDTO {
    return {
        nombre: obtenerValor('nombre'),
        telefono: obtenerValor('telefono'),
        email: obtenerValor('email'),
        empresa: obtenerValor('empresa'),
        nif: obtenerValor('nif'),
        direccion: obtenerValor('direccion'),
        ciudad: obtenerValor('ciudad'),
        codigo_postal: obtenerValor('codigo_postal'),
        pais: obtenerValor('pais'),
    };
}
