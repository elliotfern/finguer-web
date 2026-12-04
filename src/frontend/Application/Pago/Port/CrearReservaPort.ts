import type {
    CrearReservaDTO,
    CrearReservaResultadoDTO,
} from '../DTO/CrearReservaDTO';

export interface CrearReservaPort {
    crear(datos: CrearReservaDTO): Promise<CrearReservaResultadoDTO>;
}
