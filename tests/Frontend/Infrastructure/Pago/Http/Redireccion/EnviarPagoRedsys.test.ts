import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
    redsysUrl: 'https://redsys.test/pago',
}));

vi.mock(
    '../../../../../../src/frontend/Infrastructure/Shared/Config/Environment',
    () => ({
        get redsysUrl() {
            return mocks.redsysUrl;
        },
    })
);

import { enviarPagoRedsys } from '../../../../../../src/frontend/Infrastructure/Pago/Http/Redireccion/EnviarPagoRedsys';

interface CampoSimulado {
    type: string;
    name: string;
    value: string;
}

interface FormularioSimulado {
    method: string;
    action: string;
    style: {
        display: string;
    };
    appendChild: ReturnType<typeof vi.fn>;
    submit: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
}

describe('enviarPagoRedsys', () => {
    let formulario: FormularioSimulado;

    let documento: {
        createElement: ReturnType<typeof vi.fn>;
        body: {
            appendChild: ReturnType<typeof vi.fn>;
        };
    };

    const datos = {
        params: 'parametros-cifrados',
        signature: 'firma-digital',
    };

    beforeEach(() => {
        mocks.redsysUrl = 'https://redsys.test/pago';

        formulario = {
            method: '',
            action: '',
            style: {
                display: '',
            },
            appendChild: vi.fn(),
            submit: vi.fn(),
            remove: vi.fn(),
        };

        documento = {
            createElement: vi.fn((nombre: string) => {
                if (nombre === 'form') {
                    return formulario;
                }

                return {
                    type: '',
                    name: '',
                    value: '',
                } satisfies CampoSimulado;
            }),
            body: {
                appendChild: vi.fn(),
            },
        };

        vi.stubGlobal('document', documento);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('crea un formulario con método POST y URL de Redsys', () => {
        enviarPagoRedsys(datos);

        expect(documento.createElement).toHaveBeenCalledWith('form');
        expect(formulario.method).toBe('POST');
        expect(formulario.action).toBe('https://redsys.test/pago');
        expect(formulario.style.display).toBe('none');
    });

    it('añade los tres campos ocultos requeridos por Redsys', () => {
        enviarPagoRedsys(datos);

        expect(documento.createElement).toHaveBeenCalledTimes(4);
        expect(formulario.appendChild).toHaveBeenCalledTimes(3);

        const campos: CampoSimulado[] = formulario.appendChild.mock.calls.map(
            (llamada: unknown[]) => llamada[0] as CampoSimulado
        );

        expect(campos).toEqual([
            {
                type: 'hidden',
                name: 'Ds_SignatureVersion',
                value: 'HMAC_SHA256_V1',
            },
            {
                type: 'hidden',
                name: 'Ds_MerchantParameters',
                value: 'parametros-cifrados',
            },
            {
                type: 'hidden',
                name: 'Ds_Signature',
                value: 'firma-digital',
            },
        ]);
    });

    it('inserta el formulario en el documento y ejecuta submit', () => {
        enviarPagoRedsys(datos);

        expect(documento.body.appendChild).toHaveBeenCalledOnce();
        expect(documento.body.appendChild).toHaveBeenCalledWith(formulario);
        expect(formulario.submit).toHaveBeenCalledOnce();
    });

    it('rechaza los parámetros vacíos', () => {
        expect(() => {
            enviarPagoRedsys({
                ...datos,
                params: '   ',
            });
        }).toThrow('Los parámetros de pago de Redsys están incompletos');

        expect(documento.createElement).not.toHaveBeenCalled();
    });

    it('rechaza la firma vacía', () => {
        expect(() => {
            enviarPagoRedsys({
                ...datos,
                signature: '   ',
            });
        }).toThrow('Los parámetros de pago de Redsys están incompletos');

        expect(documento.createElement).not.toHaveBeenCalled();
    });

    it('rechaza una URL de Redsys vacía', () => {
        mocks.redsysUrl = '   ';

        expect(() => {
            enviarPagoRedsys(datos);
        }).toThrow('No está configurada la URL de Redsys');

        expect(documento.createElement).not.toHaveBeenCalled();
    });

    it('elimina el formulario y propaga un error controlado si falla submit', () => {
        const errorOriginal = new Error('Error del navegador');

        formulario.submit.mockImplementation(() => {
            throw errorOriginal;
        });

        expect(() => {
            enviarPagoRedsys(datos);
        }).toThrow(
            expect.objectContaining({
                message: 'No se pudo iniciar el envío del pago a Redsys',
                cause: errorOriginal,
            })
        );

        expect(documento.body.appendChild).toHaveBeenCalledWith(formulario);
        expect(formulario.submit).toHaveBeenCalledOnce();
        expect(formulario.remove).toHaveBeenCalledOnce();
    });
});
