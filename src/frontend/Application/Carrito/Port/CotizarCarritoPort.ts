import {
    CotizarCarritoInputDTO,
    CotizarCarritoResultDTO,
} from '../DTO/CotizarCarritoDTO';

export interface CotizarCarritoPort {
    cotizar(input: CotizarCarritoInputDTO): Promise<CotizarCarritoResultDTO>;
}
