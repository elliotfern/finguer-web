import type { CarritoPagoDTO } from '../DTO/CarritoPagoDTO';

export interface ObtenerCarritoPagoPort {
    obtener(session: string): Promise<CarritoPagoDTO>;
}
