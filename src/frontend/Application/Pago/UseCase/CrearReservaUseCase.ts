import type {
    CrearReservaDTO,
    CrearReservaResultadoDTO,
} from '../DTO/CrearReservaDTO';

import type { CrearReservaPort } from '../Port/CrearReservaPort';

function validarTexto(
    valor: string,
    campo: string,
    longitudMaxima: number
): void {
    if (valor === '') {
        throw new Error(`El campo ${campo} es obligatorio`);
    }

    if (valor.length > longitudMaxima) {
        throw new Error(`El campo ${campo} supera la longitud permitida`);
    }
}

export class CrearReservaUseCase {
    constructor(private readonly crearReservaPort: CrearReservaPort) {}

    public async execute(
        datos: CrearReservaDTO
    ): Promise<CrearReservaResultadoDTO> {
        const datosNormalizados: CrearReservaDTO = {
            ...datos,
            usuarioUuidHex: datos.usuarioUuidHex.trim(),
            localizador: datos.localizador.trim(),
            session: datos.session.trim(),
            vehiculo: datos.vehiculo.trim(),
            matricula: datos.matricula.trim(),
            vuelo: datos.vuelo.trim(),
        };

        if (!/^[0-9a-f]{32}$/i.test(datosNormalizados.usuarioUuidHex)) {
            throw new Error('El identificador del usuario no es válido');
        }

        validarTexto(datosNormalizados.session, 'sesión', 255);
        validarTexto(datosNormalizados.localizador, 'localizador', 50);
        validarTexto(datosNormalizados.vehiculo, 'vehículo', 100);
        validarTexto(datosNormalizados.matricula, 'matrícula', 20);
        validarTexto(datosNormalizados.vuelo, 'vuelo', 30);

        if (!/^[a-zA-Z0-9\s]+$/.test(datosNormalizados.vehiculo)) {
            throw new Error(
                'El modelo del vehículo contiene caracteres no válidos'
            );
        }

        if (
            !Number.isInteger(datosNormalizados.numeroPersonas) ||
            datosNormalizados.numeroPersonas < 1 ||
            datosNormalizados.numeroPersonas > 9
        ) {
            throw new Error('El número de personas debe estar entre 1 y 9');
        }

        return this.crearReservaPort.crear(datosNormalizados);
    }
}
