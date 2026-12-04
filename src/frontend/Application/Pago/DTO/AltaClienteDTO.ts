export interface AltaClienteDTO {
    nombre: string;
    telefono: string;
    email: string;
    empresa: string;
    nif: string;
    direccion: string;
    ciudad: string;
    codigo_postal: string;
    pais: string;
}

export interface AltaClienteResultadoDTO {
    usuarioUuidHex: string;
}
