import { describe, expect, it } from 'vitest';

import type { PrepararPagoRedsysDTO } from '../../../../src/frontend/Application/Pago/DTO/PrepararPagoRedsysDTO';
import type { PrepararPagoRedsysPort } from '../../../../src/frontend/Application/Pago/Port/PrepararPagoRedsysPort';
import { PrepararPagoRedsysUseCase } from '../../../../src/frontend/Application/Pago/UseCase/PrepararPagoRedsysUseCase';

describe('PrepararPagoRedsysUseCase', () => {
    const resultado: PrepararPagoRedsysDTO = {
        params: 'redsys-parameters',
        signature: 'redsys-signature',
        idReserva: 'RES-123456',
    };

    it('devuelve los datos de preparación de Redsys', async () => {
        const port: PrepararPagoRedsysPort = {
            preparar: async () => resultado,
        };

        const useCase = new PrepararPagoRedsysUseCase(port);

        await expect(useCase.execute('session-test')).resolves.toEqual(
            resultado
        );
    });

    it('normaliza la sesión antes de llamar al puerto', async () => {
        let sessionRecibida: string | undefined;

        const port: PrepararPagoRedsysPort = {
            preparar: async (session) => {
                sessionRecibida = session;
                return resultado;
            },
        };

        const useCase = new PrepararPagoRedsysUseCase(port);

        await useCase.execute('  session-test  ');

        expect(sessionRecibida).toBe('session-test');
    });

    it('rechaza una sesión vacía', async () => {
        let puertoInvocado = false;

        const port: PrepararPagoRedsysPort = {
            preparar: async () => {
                puertoInvocado = true;
                return resultado;
            },
        };

        const useCase = new PrepararPagoRedsysUseCase(port);

        await expect(useCase.execute('   ')).rejects.toThrow(
            'La sesión de pago no es válida'
        );

        expect(puertoInvocado).toBe(false);
    });

    it('propaga los errores del puerto', async () => {
        const error = new Error('No se pudo preparar el pago');

        const port: PrepararPagoRedsysPort = {
            preparar: async () => {
                throw error;
            },
        };

        const useCase = new PrepararPagoRedsysUseCase(port);

        await expect(useCase.execute('session-test')).rejects.toBe(error);
    });
});
