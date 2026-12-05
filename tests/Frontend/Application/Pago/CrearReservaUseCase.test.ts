import { describe, expect, it } from 'vitest';

import type {
    CrearReservaDTO,
    CrearReservaResultadoDTO,
} from '../../../../src/frontend/Application/Pago/DTO/CrearReservaDTO';
import type { CrearReservaPort } from '../../../../src/frontend/Application/Pago/Port/CrearReservaPort';
import { CrearReservaUseCase } from '../../../../src/frontend/Application/Pago/UseCase/CrearReservaUseCase';

describe('CrearReservaUseCase', () => {
    const datos: CrearReservaDTO = {
        usuarioUuidHex: '0123456789abcdef0123456789abcdef',
        localizador: 'RES-123456',
        session: 'session-test',
        vehiculo: 'Toyota Corolla',
        matricula: '1234ABC',
        vuelo: 'VY1234',
        numeroPersonas: 2,
    };

    const resultado: CrearReservaResultadoDTO = {
        message: 'Reserva creada correctamente',
    };

    it('devuelve el resultado de la creación de la reserva', async () => {
        const port: CrearReservaPort = {
            crear: async () => resultado,
        };

        const useCase = new CrearReservaUseCase(port);

        await expect(useCase.execute(datos)).resolves.toEqual(resultado);
    });

    it('normaliza los campos de texto antes de llamar al puerto', async () => {
        let datosRecibidos: CrearReservaDTO | undefined;

        const port: CrearReservaPort = {
            crear: async (datosReserva) => {
                datosRecibidos = datosReserva;
                return resultado;
            },
        };

        const useCase = new CrearReservaUseCase(port);

        await useCase.execute({
            ...datos,
            usuarioUuidHex: `  ${datos.usuarioUuidHex}  `,
            localizador: '  RES-123456  ',
            session: '  session-test  ',
            vehiculo: '  Toyota Corolla  ',
            matricula: '  1234ABC  ',
            vuelo: '  VY1234  ',
        });

        expect(datosRecibidos).toEqual(datos);
    });

    it('rechaza un UUID de usuario inválido', async () => {
        const port: CrearReservaPort = {
            crear: async () => resultado,
        };

        const useCase = new CrearReservaUseCase(port);

        await expect(
            useCase.execute({ ...datos, usuarioUuidHex: 'uuid-invalido' })
        ).rejects.toThrow('El identificador del usuario no es válido');
    });

    it.each([
        ['sesión', { session: '   ' }],
        ['localizador', { localizador: '   ' }],
        ['vehículo', { vehiculo: '   ' }],
        ['matrícula', { matricula: '   ' }],
        ['vuelo', { vuelo: '   ' }],
    ] as const)(
        'rechaza cuando el campo %s está vacío',
        async (_campo, modificacion) => {
            const port: CrearReservaPort = {
                crear: async () => resultado,
            };

            const useCase = new CrearReservaUseCase(port);

            await expect(
                useCase.execute({ ...datos, ...modificacion })
            ).rejects.toThrow();
        }
    );

    it.each([
        ['sesión', { session: 's'.repeat(256) }],
        ['localizador', { localizador: 'L'.repeat(51) }],
        ['vehículo', { vehiculo: 'V'.repeat(101) }],
        ['matrícula', { matricula: 'M'.repeat(21) }],
        ['vuelo', { vuelo: 'F'.repeat(31) }],
    ] as const)(
        'rechaza el campo %s cuando supera su longitud máxima',
        async (_campo, modificacion) => {
            const port: CrearReservaPort = {
                crear: async () => resultado,
            };

            const useCase = new CrearReservaUseCase(port);

            await expect(
                useCase.execute({ ...datos, ...modificacion })
            ).rejects.toThrow('supera la longitud permitida');
        }
    );

    it.each([
        'Toyota-Corolla',
        'Toyota/Corolla',
        'Toyota_Corolla',
        'Toyota.Corolla',
    ])(
        'rechaza un modelo de vehículo con caracteres no permitidos: %s',
        async (vehiculo) => {
            const port: CrearReservaPort = {
                crear: async () => resultado,
            };

            const useCase = new CrearReservaUseCase(port);

            await expect(
                useCase.execute({ ...datos, vehiculo })
            ).rejects.toThrow(
                'El modelo del vehículo contiene caracteres no válidos'
            );
        }
    );

    it('acepta un modelo de vehículo con letras, números y espacios', async () => {
        const port: CrearReservaPort = {
            crear: async () => resultado,
        };

        const useCase = new CrearReservaUseCase(port);

        await expect(
            useCase.execute({ ...datos, vehiculo: 'Volkswagen Golf 8' })
        ).resolves.toEqual(resultado);
    });

    it.each([0, -1, 10, 1.5, Number.NaN])(
        'rechaza un número de personas inválido: %s',
        async (numeroPersonas) => {
            const port: CrearReservaPort = {
                crear: async () => resultado,
            };

            const useCase = new CrearReservaUseCase(port);

            await expect(
                useCase.execute({ ...datos, numeroPersonas })
            ).rejects.toThrow('El número de personas debe estar entre 1 y 9');
        }
    );

    it.each([1, 2, 9])(
        'acepta un número de personas válido: %s',
        async (numeroPersonas) => {
            const port: CrearReservaPort = {
                crear: async () => resultado,
            };

            const useCase = new CrearReservaUseCase(port);

            await expect(
                useCase.execute({ ...datos, numeroPersonas })
            ).resolves.toEqual(resultado);
        }
    );

    it('no llama al puerto cuando los datos no son válidos', async () => {
        let puertoInvocado = false;

        const port: CrearReservaPort = {
            crear: async () => {
                puertoInvocado = true;
                return resultado;
            },
        };

        const useCase = new CrearReservaUseCase(port);

        await expect(
            useCase.execute({ ...datos, numeroPersonas: 0 })
        ).rejects.toThrow();

        expect(puertoInvocado).toBe(false);
    });

    it('propaga los errores del puerto', async () => {
        const error = new Error('Error al crear la reserva');

        const port: CrearReservaPort = {
            crear: async () => {
                throw error;
            },
        };

        const useCase = new CrearReservaUseCase(port);

        await expect(useCase.execute(datos)).rejects.toBe(error);
    });
});
