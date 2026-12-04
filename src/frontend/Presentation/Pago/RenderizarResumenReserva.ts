import type {
    CarritoPagoDTO,
    CarritoPagoLineaDTO,
} from '../../Application/Pago/DTO/CarritoPagoDTO';

function obtenerElemento(id: string): HTMLElement | null {
    return document.getElementById(id);
}

function establecerTexto(id: string, valor: string): void {
    const elemento = obtenerElemento(id);

    if (elemento) {
        elemento.textContent = valor;
    }
}

function formatearImporte(importe: number): string {
    return `${importe.toFixed(2).replace('.', ',')} €`;
}

function formatearFechaHora(valor: string | undefined): {
    fecha: string;
    hora: string;
} {
    if (!valor) {
        return { fecha: '', hora: '' };
    }

    const partes = valor.trim().split(/\s+/);
    const fechaOriginal = partes[0] ?? '';
    const horaOriginal = partes[1] ?? '';

    const componentesFecha = fechaOriginal.split('-');

    if (componentesFecha.length !== 3) {
        return { fecha: fechaOriginal, hora: horaOriginal.slice(0, 5) };
    }

    const [anyo, mes, dia] = componentesFecha;

    return {
        fecha: `${dia}/${mes}/${anyo}`,
        hora: horaOriginal.slice(0, 5),
    };
}

function obtenerLinea(
    lineas: CarritoPagoLineaDTO[],
    prefijo: string
): CarritoPagoLineaDTO | undefined {
    return lineas.find((linea) =>
        linea.codigo.toUpperCase().startsWith(prefijo)
    );
}

export function renderizarResumenReserva(carrito: CarritoPagoDTO): void {
    const snapshot = carrito.snapshot;
    const seleccion = snapshot.seleccion;
    const lineas = snapshot.lineas ?? [];

    const lineaReserva = obtenerLinea(lineas, 'RESERVA');
    const lineaLimpieza =
        obtenerLinea(lineas, 'LIMPIEZA') ?? obtenerLinea(lineas, 'LAVADO');
    const lineaSeguro = obtenerLinea(lineas, 'SEGURO');

    const entrada = formatearFechaHora(seleccion?.fechaEntrada);
    const salida = formatearFechaHora(seleccion?.fechaSalida);

    const tipoReserva =
        lineaReserva?.descripcion ?? seleccion?.tipoReserva ?? '';

    const subtotal = snapshot.totales?.subtotal_sin_iva ?? carrito.subtotal;

    const iva = snapshot.totales?.iva_total ?? carrito.iva_total;

    const total = snapshot.totales?.total_con_iva ?? carrito.total;

    establecerTexto('tipoReserva', tipoReserva);
    establecerTexto('fechaEntrada', entrada.fecha);
    establecerTexto('horaEntrada', entrada.hora);
    establecerTexto('fechaSalida', salida.fecha);
    establecerTexto('horaSalida', salida.hora);

    establecerTexto('diasReserva', String(snapshot.diasReserva ?? ''));

    establecerTexto('precioReserva', formatearImporte(lineaReserva?.base ?? 0));

    establecerTexto('seguroCancelacion', lineaSeguro ? 'Contratado' : 'No');

    establecerTexto('costeSeguro2', formatearImporte(lineaSeguro?.base ?? 0));

    establecerTexto('tipoLimpieza2', lineaLimpieza?.descripcion ?? 'No');

    establecerTexto(
        'costeLimpieza',
        formatearImporte(lineaLimpieza?.base ?? 0)
    );

    establecerTexto('costeSubTotal', formatearImporte(subtotal));
    establecerTexto('costeIva', formatearImporte(iva));
    establecerTexto('costeTotal', formatearImporte(total));
    establecerTexto('costeTotal2', formatearImporte(total));
    establecerTexto('costeTotal3', formatearImporte(total));
}
