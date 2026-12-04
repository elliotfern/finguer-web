import {
    ApiHttpError,
    ApiInvalidResponseError,
    ApiNetworkError,
} from './ApiError';

export type ApiHttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequestOptions {
    method?: ApiHttpMethod;
    body?: unknown;
    headers?: HeadersInit;
    credentials?: RequestCredentials;
    signal?: AbortSignal;
}

export class ApiClient {
    public async request(
        url: string,
        options: ApiRequestOptions = {}
    ): Promise<unknown> {
        const method = options.method ?? 'GET';

        const headers = new Headers(options.headers);
        headers.set('Accept', 'application/json');

        const requestOptions: RequestInit = {
            method,
            headers,
            credentials: options.credentials ?? 'include',
            signal: options.signal,
        };

        if (options.body !== undefined) {
            const serializedBody = JSON.stringify(options.body);

            if (serializedBody === undefined) {
                throw new TypeError(
                    'No se pudo serializar el cuerpo de la petición'
                );
            }

            headers.set('Content-Type', 'application/json');
            requestOptions.body = serializedBody;
        }

        let response: Response;

        try {
            response = await fetch(url, requestOptions);
        } catch {
            throw new ApiNetworkError();
        }

        if (response.status === 204) {
            if (!response.ok) {
                throw new ApiHttpError(
                    `Error HTTP ${response.status}`,
                    response.status
                );
            }

            return null;
        }

        const responseText = await response.text();

        let responseData: unknown = null;

        if (responseText.trim() !== '') {
            try {
                responseData = JSON.parse(responseText);
            } catch {
                if (response.ok) {
                    throw new ApiInvalidResponseError();
                }

                throw new ApiHttpError(
                    `Error HTTP ${response.status}`,
                    response.status,
                    responseText
                );
            }
        }

        if (!response.ok) {
            throw new ApiHttpError(
                `Error HTTP ${response.status}`,
                response.status,
                responseData
            );
        }

        if (responseText.trim() === '') {
            throw new ApiInvalidResponseError(
                'El servidor ha devuelto una respuesta vacía'
            );
        }

        return responseData;
    }
}

export const apiClient = new ApiClient();
