import {
    CotizarCarritoInputDTO,
    CotizarCarritoResultDTO,
} from '../DTO/CotizarCarritoDTO';

import { CotizarCarritoPort } from '../Port/CotizarCarritoPort';

export class CotizarCarritoUseCase {
    constructor(private readonly carritoPort: CotizarCarritoPort) {}

    public async execute(
        input: CotizarCarritoInputDTO
    ): Promise<CotizarCarritoResultDTO> {
        return this.carritoPort.cotizar(input);
    }
}
