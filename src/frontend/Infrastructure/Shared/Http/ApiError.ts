export class ApiError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ApiError';
    }
}

export class ApiNetworkError extends ApiError {
    constructor(message = 'No se pudo conectar con el servidor') {
        super(message);
        this.name = 'ApiNetworkError';
    }
}

export class ApiHttpError extends ApiError {
    constructor(
        message: string,
        public readonly status: number,
        public readonly responseData: unknown = null
    ) {
        super(message);
        this.name = 'ApiHttpError';
    }
}

export class ApiInvalidResponseError extends ApiError {
    constructor(
        message = 'El servidor ha devuelto una respuesta JSON inválida'
    ) {
        super(message);
        this.name = 'ApiInvalidResponseError';
    }
}
