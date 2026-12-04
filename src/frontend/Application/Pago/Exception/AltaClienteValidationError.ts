export interface AltaClienteFieldError {
    label: string;
    messages: string[];
}

export type AltaClienteValidationErrors = Record<string, AltaClienteFieldError>;

export class AltaClienteValidationError extends Error {
    constructor(
        message: string,
        public readonly fieldErrors: AltaClienteValidationErrors
    ) {
        super(message);
        this.name = 'AltaClienteValidationError';
    }
}
