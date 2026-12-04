export interface ApiResponse<T> {
    success: boolean;
    message: string;
    errors: string[];
    meta: Record<string, unknown> | unknown[];
    data: T | null;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isApiResponse<T>(
    value: unknown,
    isData: (data: unknown) => data is T
): value is ApiResponse<T> {
    if (!isRecord(value)) {
        return false;
    }

    return (
        typeof value.success === 'boolean' &&
        typeof value.message === 'string' &&
        Array.isArray(value.errors) &&
        value.errors.every((error: unknown) => typeof error === 'string') &&
        (isRecord(value.meta) || Array.isArray(value.meta)) &&
        (value.data === null || isData(value.data))
    );
}
