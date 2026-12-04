import { CotizarCarritoUseCase } from '../../Application/Carrito/UseCase/CotizarCarritoUseCase';
import { HttpCotizarCarritoAdapter } from '../../Infrastructure/Carrito/Http/HttpCotizarCarritoAdapter';
import { CarritoSessionStorage } from '../../Infrastructure/Carrito/Storage/CarritoSessionStorage';
import type { ObtenerSesionCarrito } from '../../Presentation/Homepage/MotorReserves/Pagament/RedirigirAPagament';
import type { CotizarCarrito } from '../../Presentation/Homepage/MotorReserves/Pressupost/CotizarCarrito';

export interface CarritoDependencies {
    cotizarCarrito: CotizarCarrito;
    obtenerSesionCarrito: ObtenerSesionCarrito;
}

export function crearCotizarCarrito(): CarritoDependencies {
    const carritoSessionStorage = new CarritoSessionStorage();
    const carritoAdapter = new HttpCotizarCarritoAdapter();
    const cotizarCarritoUseCase = new CotizarCarritoUseCase(carritoAdapter);

    const cotizarCarrito: CotizarCarrito = async (input) => {
        const session = carritoSessionStorage.getOrCreate();

        return cotizarCarritoUseCase.execute({
            ...input,
            session,
        });
    };

    const obtenerSesionCarrito: ObtenerSesionCarrito = () => {
        return carritoSessionStorage.get();
    };

    return {
        cotizarCarrito,
        obtenerSesionCarrito,
    };
}
