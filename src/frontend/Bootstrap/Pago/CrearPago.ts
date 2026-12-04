import { AltaClienteUseCase } from '../../Application/Pago/UseCase/AltaClienteUseCase';
import { CrearReservaUseCase } from '../../Application/Pago/UseCase/CrearReservaUseCase';
import { ObtenerCarritoPagoUseCase } from '../../Application/Pago/UseCase/ObtenerCarritoPagoUseCase';
import { PrepararPagoRedsysUseCase } from '../../Application/Pago/UseCase/PrepararPagoRedsysUseCase';

import { HttpAltaClienteAdapter } from '../../Infrastructure/Pago/Http/HttpAltaClienteAdapter';
import { HttpCrearReservaAdapter } from '../../Infrastructure/Pago/Http/HttpCrearReservaAdapter';
import { HttpObtenerCarritoPagoAdapter } from '../../Infrastructure/Pago/Http/HttpObtenerCarritoPagoAdapter';
import { HttpPrepararPagoRedsysAdapter } from '../../Infrastructure/Pago/Http/HttpPrepararPagoRedsysAdapter';

import { pagoPage } from '../../Presentation/Pago/PagoPage';
import { obtenerIdiomaActual } from '../../Presentation/Shared/I18n/ObtenerIdiomaActual';
import { crearTraductor } from '../I18n/CrearTraductor';

export function crearPago(): void {
    const idioma = obtenerIdiomaActual();
    const traductor = crearTraductor(idioma);

    const altaCliente = new AltaClienteUseCase(new HttpAltaClienteAdapter());

    const crearReserva = new CrearReservaUseCase(new HttpCrearReservaAdapter());

    const obtenerCarritoPago = new ObtenerCarritoPagoUseCase(
        new HttpObtenerCarritoPagoAdapter()
    );

    const prepararPagoRedsys = new PrepararPagoRedsysUseCase(
        new HttpPrepararPagoRedsysAdapter()
    );

    void pagoPage({
        traductor,
        altaCliente,
        crearReserva,
        obtenerCarritoPago,
        prepararPagoRedsys,
    });
}
