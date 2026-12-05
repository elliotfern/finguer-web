import { describe, expect, it } from 'vitest';

import type { CarritoPagoDTO } from '../../../../src/frontend/Application/Pago/DTO/CarritoPagoDTO';
import type { ObtenerCarritoPagoPort } from '../../../../src/frontend/Application/Pago/Port/ObtenerCarritoPagoPort';
import { ObtenerCarritoPagoUseCase } from '../../../../src/frontend/Application/Pago/UseCase/ObtenerCarritoPagoUseCase';

describe('ObtenerCarritoPagoUseCase', () => {
    const resultado: CarritoPagoDTO = {
        session: 'session-test',
        subtotal: 100,
        iva_total: 21,
        total: 121,
        hash: 'hash-test',
        updated_at: null,
        snapshot: {
            diasReserva: 3,
            lineas: [],
        },
    };

    it('devuelve el carrito de pago', async () => {
        const port: ObtenerCarritoPagoPort = {
            obtener: async () => resultado,
        };

        const useCase = new ObtenerCarritoPagoUseCase(port);

        await expect(useCase.execute('session-test')).resolves.toEqual(
            resultado
        );
    });

    it('elimina los espacios de la sesión antes de llamar al puerto', async () => {
        let sessionRecibida: string | undefined;

        const port: ObtenerCarritoPagoPort = {
            obtener: async (session) => {
                sessionRecibida = session;
                return resultado;
            },
        };

        const useCase = new ObtenerCarritoPagoUseCase(port);

        await useCase.execute('  session-test  ');

        expect(sessionRecibida).toBe('session-test');
    });

    it('rechaza una sesión vacía', async () => {
        let puertoInvocado = false;

        const port: ObtenerCarritoPagoPort = {
            obtener: async () => {
                puertoInvocado = true;
                return resultado;
            },
        };

        const useCase = new ObtenerCarritoPagoUseCase(port);

        await expect(useCase.execute('   ')).rejects.toThrow(
            'La sesión de pago no es válida'
        );

        expect(puertoInvocado).toBe(false);
    });

    it('propaga los errores del puerto', async () => {
        const error = new Error('No se pudo obtener el carrito');

        const port: ObtenerCarritoPagoPort = {
            obtener: async () => {
                throw error;
            },
        };

        const useCase = new ObtenerCarritoPagoUseCase(port);

        await expect(useCase.execute('session-test')).rejects.toBe(error);
    });
});
