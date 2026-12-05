import { describe, expect, it } from 'vitest';

import {
    AltaClienteValidationError,
    type AltaClienteValidationErrors,
} from '../../../../src/frontend/Application/Pago/Exception/AltaClienteValidationError';
import {
    ReservaValidationError,
    type ReservaValidationErrors,
} from '../../../../src/frontend/Application/Pago/Exception/ReservaValidationError';

describe('AltaClienteValidationError', () => {
    it('conserva el mensaje y los errores de los campos', () => {
        const fieldErrors: AltaClienteValidationErrors = {
            email: {
                label: 'Correo electrónico',
                messages: ['El correo no es válido'],
            },
        };

        const error = new AltaClienteValidationError(
            'Hay errores en los datos del cliente',
            fieldErrors
        );

        expect(error).toBeInstanceOf(Error);
        expect(error.name).toBe('AltaClienteValidationError');
        expect(error.message).toBe('Hay errores en los datos del cliente');
        expect(error.fieldErrors).toEqual(fieldErrors);
    });
});

describe('ReservaValidationError', () => {
    it('conserva el mensaje y los errores de los campos', () => {
        const fieldErrors: ReservaValidationErrors = {
            matricula: {
                label: 'Matrícula',
                messages: ['La matrícula es obligatoria'],
            },
        };

        const error = new ReservaValidationError(
            'Hay errores en los datos de la reserva',
            fieldErrors
        );

        expect(error).toBeInstanceOf(Error);
        expect(error.name).toBe('ReservaValidationError');
        expect(error.message).toBe('Hay errores en los datos de la reserva');
        expect(error.fieldErrors).toEqual(fieldErrors);
    });
});
