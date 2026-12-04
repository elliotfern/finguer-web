export interface ReservaFieldError {
    label: string;
    messages: string[];
}

export type ReservaValidationErrors = Record<string, ReservaFieldError>;

export class ReservaValidationError extends Error {
    constructor(
        message: string,
        public readonly fieldErrors: ReservaValidationErrors
    ) {
        super(message);
        this.name = 'ReservaValidationError';
    }
}
