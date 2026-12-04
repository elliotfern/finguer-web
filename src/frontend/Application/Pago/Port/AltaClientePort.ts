import type {
    AltaClienteDTO,
    AltaClienteResultadoDTO,
} from '../DTO/AltaClienteDTO';

export interface AltaClientePort {
    crear(datos: AltaClienteDTO): Promise<AltaClienteResultadoDTO>;
}
