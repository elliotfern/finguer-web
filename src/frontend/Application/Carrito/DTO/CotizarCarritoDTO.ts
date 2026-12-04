export interface CotizarLineaDTO {
    codigo: string;
    descripcion: string;
    cantidad: number;
    iva_percent: number;
    base: number;
    iva: number;
    total: number;
}

export interface CotizarCarritoInputDTO {
    session: string;
    tipoReserva: string;
    limpieza: string;
    seguroCancelacion: 1 | 2;
    fechaEntrada: string;
    fechaSalida: string;
}

export interface CotizarCarritoResultDTO {
    diasReserva: number;
    lineas: CotizarLineaDTO[];
    subtotal: number;
    iva_total: number;
    total: number;
    hash: string;
}
