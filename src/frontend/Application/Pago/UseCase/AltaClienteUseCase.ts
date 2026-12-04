import type {
    AltaClienteDTO,
    AltaClienteResultadoDTO,
} from '../DTO/AltaClienteDTO';
import type { AltaClientePort } from '../Port/AltaClientePort';

function esTelefonoValido(telefono: string): boolean {
    const formatoValido = /^\+?[\d\s().-]+$/.test(telefono);
    const numeroDigitos = telefono.replace(/\D/g, '').length;

    return formatoValido && numeroDigitos >= 7 && numeroDigitos <= 15;
}

export class AltaClienteUseCase {
    constructor(private readonly altaClientePort: AltaClientePort) {}

    public async execute(
        datos: AltaClienteDTO
    ): Promise<AltaClienteResultadoDTO> {
        const datosNormalizados: AltaClienteDTO = {
            ...datos,
            nombre: datos.nombre.trim(),
            telefono: datos.telefono.trim(),
            email: datos.email.trim(),
            empresa: datos.empresa.trim(),
            nif: datos.nif.trim(),
            direccion: datos.direccion.trim(),
            ciudad: datos.ciudad.trim(),
            codigo_postal: datos.codigo_postal.trim(),
            pais: datos.pais.trim(),
        };

        if (
            datosNormalizados.nombre === '' ||
            datosNormalizados.email === '' ||
            datosNormalizados.telefono === ''
        ) {
            throw new Error(
                'El nombre, el email y el teléfono son obligatorios'
            );
        }

        if (!esTelefonoValido(datosNormalizados.telefono)) {
            throw new Error('Introduce un número de teléfono válido');
        }

        const resultado = await this.altaClientePort.crear(datosNormalizados);

        if (!/^[0-9a-f]{32}$/i.test(resultado.usuarioUuidHex)) {
            throw new Error(
                'El servidor ha devuelto un identificador de usuario inválido'
            );
        }

        return resultado;
    }
}
