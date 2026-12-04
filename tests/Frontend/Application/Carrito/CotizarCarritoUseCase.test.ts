import { describe, expect, it } from 'vitest';
import type {
    CotizarCarritoInputDTO,
    CotizarCarritoResultDTO,
} from '../../../../src/frontend/Application/Carrito/DTO/CotizarCarritoDTO';
import type { CotizarCarritoPort } from '../../../../src/frontend/Application/Carrito/Port/CotizarCarritoPort';
import { CotizarCarritoUseCase } from '../../../../src/frontend/Application/Carrito/UseCase/CotizarCarritoUseCase';

describe('CotizarCarritoUseCase', () => {
    const input: CotizarCarritoInputDTO = {
        session: 'test-session',
        tipoReserva: 'diaria',
        limpieza: '1',
        seguroCancelacion: 2,
        fechaEntrada: '2026-12-10 10:00:00',
        fechaSalida: '2026-12-13 10:00:00',
    };

    const resultado: CotizarCarritoResultDTO = {
        diasReserva: 3,
        lineas: [],
        subtotal: 100,
        iva_total: 21,
        total: 121,
        hash: 'test-hash',
    };

    it('devuelve el resultado de la cotización', async () => {
        const carritoPortFake: CotizarCarritoPort = {
            cotizar: async () => resultado,
        };

        const useCase = new CotizarCarritoUseCase(carritoPortFake);

        await expect(useCase.execute(input)).resolves.toEqual(resultado);
    });

    it('envía los datos recibidos al puerto', async () => {
        let inputRecibido: CotizarCarritoInputDTO | null = null;

        const carritoPortFake: CotizarCarritoPort = {
            cotizar: async (datos) => {
                inputRecibido = datos;
                return resultado;
            },
        };

        const useCase = new CotizarCarritoUseCase(carritoPortFake);

        await useCase.execute(input);

        expect(inputRecibido).toEqual(input);
    });

    it('propaga los errores del puerto', async () => {
        const error = new Error('Error al cotizar el carrito');

        const carritoPortFake: CotizarCarritoPort = {
            cotizar: async () => {
                throw error;
            },
        };

        const useCase = new CotizarCarritoUseCase(carritoPortFake);

        await expect(useCase.execute(input)).rejects.toBe(error);
    });
});
