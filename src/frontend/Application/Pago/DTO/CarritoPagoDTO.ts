export interface CarritoPagoLineaDTO {
    codigo: string;
    descripcion: string;
    cantidad: number;
    iva_percent: number;
    base: number;
    iva: number;
    total: number;
}

export interface CarritoPagoSeleccionDTO {
    tipoReserva?: string;
    limpieza?: string;
    seguroCancelacion?: string | number | boolean;
    fechaEntrada?: string;
    fechaSalida?: string;
}

export interface CarritoPagoTotalesDTO {
    subtotal_sin_iva?: number;
    iva_total?: number;
    total_con_iva?: number;
}

export interface CarritoPagoSnapshotDTO {
    diasReserva?: number;
    seleccion?: CarritoPagoSeleccionDTO;
    lineas?: CarritoPagoLineaDTO[];
    totales?: CarritoPagoTotalesDTO;
}

export interface CarritoPagoDTO {
    session: string;
    subtotal: number;
    iva_total: number;
    total: number;
    hash: string;
    updated_at: string | null;
    snapshot: CarritoPagoSnapshotDTO;
}
