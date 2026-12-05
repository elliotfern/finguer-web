import { describe, expect, it } from 'vitest';

import type {
    AltaClienteDTO,
    AltaClienteResultadoDTO,
} from '../../../../src/frontend/Application/Pago/DTO/AltaClienteDTO';
import type { AltaClientePort } from '../../../../src/frontend/Application/Pago/Port/AltaClientePort';
import { AltaClienteUseCase } from '../../../../src/frontend/Application/Pago/UseCase/AltaClienteUseCase';

describe('AltaClienteUseCase', () => {
    const datos: AltaClienteDTO = {
        nombre: 'Elliot Example',
        telefono: '+34 600 123 456',
        email: 'elliot@example.com',
        empresa: '',
        nif: '',
        direccion: '',
        ciudad: '',
        codigo_postal: '',
        pais: '',
    };

    const resultado: AltaClienteResultadoDTO = {
        usuarioUuidHex: '0123456789abcdef0123456789abcdef',
    };

    it('devuelve el resultado del alta del cliente', async () => {
        const port: AltaClientePort = {
            crear: async () => resultado,
        };

        const useCase = new AltaClienteUseCase(port);

        await expect(useCase.execute(datos)).resolves.toEqual(resultado);
    });

    it('normaliza los espacios de todos los campos antes de llamar al puerto', async () => {
        let datosRecibidos: AltaClienteDTO | undefined;

        const port: AltaClientePort = {
            crear: async (datosCliente) => {
                datosRecibidos = datosCliente;
                return resultado;
            },
        };

        const useCase = new AltaClienteUseCase(port);

        await useCase.execute({
            nombre: '  Elliot Example  ',
            telefono: '  +34 600 123 456  ',
            email: '  elliot@example.com  ',
            empresa: '  Finguer  ',
            nif: '  B12345678  ',
            direccion: '  Calle Mayor 1  ',
            ciudad: '  Terrassa  ',
            codigo_postal: '  08221  ',
            pais: '  España  ',
        });

        expect(datosRecibidos).toEqual({
            nombre: 'Elliot Example',
            telefono: '+34 600 123 456',
            email: 'elliot@example.com',
            empresa: 'Finguer',
            nif: 'B12345678',
            direccion: 'Calle Mayor 1',
            ciudad: 'Terrassa',
            codigo_postal: '08221',
            pais: 'España',
        });
    });

    it.each([
        ['nombre', { nombre: '   ' }],
        ['email', { email: '   ' }],
        ['teléfono', { telefono: '   ' }],
    ] as const)(
        'rechaza cuando el campo obligatorio %s está vacío',
        async (_campo, modificacion) => {
            let puertoInvocado = false;

            const port: AltaClientePort = {
                crear: async () => {
                    puertoInvocado = true;
                    return resultado;
                },
            };

            const useCase = new AltaClienteUseCase(port);

            await expect(
                useCase.execute({ ...datos, ...modificacion })
            ).rejects.toThrow(
                'El nombre, el email y el teléfono son obligatorios'
            );

            expect(puertoInvocado).toBe(false);
        }
    );

    it.each(['123456', '1234567890123456', 'abc1234567', '123 45'])(
        'rechaza el teléfono inválido "%s"',
        async (telefono) => {
            const port: AltaClientePort = {
                crear: async () => resultado,
            };

            const useCase = new AltaClienteUseCase(port);

            await expect(
                useCase.execute({ ...datos, telefono })
            ).rejects.toThrow('Introduce un número de teléfono válido');
        }
    );

    it('acepta un teléfono con siete dígitos', async () => {
        const port: AltaClientePort = {
            crear: async () => resultado,
        };

        const useCase = new AltaClienteUseCase(port);

        await expect(
            useCase.execute({ ...datos, telefono: '1234567' })
        ).resolves.toEqual(resultado);
    });

    it('acepta un teléfono con quince dígitos', async () => {
        const port: AltaClientePort = {
            crear: async () => resultado,
        };

        const useCase = new AltaClienteUseCase(port);

        await expect(
            useCase.execute({ ...datos, telefono: '123456789012345' })
        ).resolves.toEqual(resultado);
    });

    it('rechaza un UUID devuelto por el servidor que no tenga 32 caracteres hexadecimales', async () => {
        const port: AltaClientePort = {
            crear: async () => ({
                usuarioUuidHex: 'uuid-invalido',
            }),
        };

        const useCase = new AltaClienteUseCase(port);

        await expect(useCase.execute(datos)).rejects.toThrow(
            'El servidor ha devuelto un identificador de usuario inválido'
        );
    });

    it('acepta UUID hexadecimal en mayúsculas', async () => {
        const port: AltaClientePort = {
            crear: async () => ({
                usuarioUuidHex: 'ABCDEF0123456789ABCDEF0123456789',
            }),
        };

        const useCase = new AltaClienteUseCase(port);

        await expect(useCase.execute(datos)).resolves.toEqual({
            usuarioUuidHex: 'ABCDEF0123456789ABCDEF0123456789',
        });
    });

    it('propaga los errores del puerto', async () => {
        const error = new Error('Error al crear el cliente');

        const port: AltaClientePort = {
            crear: async () => {
                throw error;
            },
        };

        const useCase = new AltaClienteUseCase(port);

        await expect(useCase.execute(datos)).rejects.toBe(error);
    });
});
