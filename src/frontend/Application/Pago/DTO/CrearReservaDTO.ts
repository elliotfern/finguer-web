export interface CrearReservaDTO {
    usuarioUuidHex: string;
    localizador: string;
    session: string;
    vehiculo: string;
    matricula: string;
    vuelo: string;
    numeroPersonas: number;
}

export interface CrearReservaResultadoDTO {
    message: string;
}
