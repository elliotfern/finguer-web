import type { CotizarCarritoResultDTO } from '../../../../Application/Carrito/DTO/CotizarCarritoDTO';
import type { DatosFormularioCarrito } from './LeerDatosFormularioCarrito';

export type CotizarCarrito = (
    input: DatosFormularioCarrito
) => Promise<CotizarCarritoResultDTO>;
