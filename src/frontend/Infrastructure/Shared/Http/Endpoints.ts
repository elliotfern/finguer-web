// config/endpoints.ts

import { API_URL, API_URL_SYMFONY } from '../Config/Environment';

export const ENDPOINTS = {
    GET: {
        reserves: {
            list: `${API_URL}/intranet/reserves/get?type=list`,
            reservaId: (id: string) =>
                `${API_URL}/reserva/get/reservaId?id=${encodeURIComponent(id)}`,
        },
        areaClient: {
            reservaClient: (email: string) =>
                `${API_URL}/area-client/reservas?type=reservas&cliente=${encodeURIComponent(email)}`,
        },
        clients: {
            dadesClient: (uuid: string) =>
                `${API_URL}/usuaris/get?type=usuarios-get&uuid=${encodeURIComponent(uuid)}`,
            nomUsuari: `${API_URL}/intranet/users/get?type=user`,
        },
        catalogo: {
            configuracionReserva: `${API_URL_SYMFONY}/catalogo/get/configuracion-reserva`,
            horasDisponibles: `${API_URL_SYMFONY}/catalogo/get/horas-disponibles`,
        },
        carrito: {
            obtenerCarrito: `${API_URL_SYMFONY}/carrito/get`,
        },
    },
    POST: {
        auth: {
            login: `${API_URL}/usuaris/login`,
        },
        reserves: {
            updateEstado: `${API_URL_SYMFONY}/reserva/post/actualizar-estado-vehiculo`,
            CrearReserva: `${API_URL_SYMFONY}/reserva/post/alta-reserva`,
            cancelarReserva: `${API_URL_SYMFONY}/reserva/post/cancelar-reserva`,
            crearReservaAnual: `${API_URL_SYMFONY}/reserva/post/alta-reserva-anual`,
        },
        clients: {
            creacioClient: `${API_URL_SYMFONY}/usuaris/post?type=usuarios-create`,
            altaClient: `${API_URL_SYMFONY}/usuaris/alta-client?type=usuarios-create`,
        },
        carrito: {
            guardarCarrito: `${API_URL_SYMFONY}/carrito/post`,
        },
        pago: {
            pagamentRedsysTargeta: `${API_URL_SYMFONY}/pago/post/pagament-redsys-targeta`,
        },
    },
    PUT: {
        clients: {
            updateClient: `${API_URL_SYMFONY}/usuaris/put?type=usuarios-update`,
        },
        reserves: {
            actualizarReservaAnual: `${API_URL_SYMFONY}/reserva/put/actualizar-reserva-anual`,
            actualizarReserva: `${API_URL_SYMFONY}/reserva/put/actualizar-reserva`,
        },
    },
    DELETE: {
        // ...
    },
};
