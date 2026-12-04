import { ENDPOINTS } from '../../config/endpoints';

interface ApiFieldError {
    label: string;
    messages: string[];
}

interface ApiResponse {
    success: boolean;
    message: string;
    errors: Record<string, ApiFieldError> | [];
    meta: Record<string, unknown>;
    data: unknown;
}

interface ReservaResult {
    status: 'success' | 'error';
    message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isApiResponse(value: unknown): value is ApiResponse {
    return (
        isRecord(value) &&
        typeof value.success === 'boolean' &&
        typeof value.message === 'string'
    );
}

function getSessionFromUrl(): string | null {
    const parts = window.location.pathname.split('/').filter(Boolean);
    const last = parts[parts.length - 1];

    return last ? decodeURIComponent(last) : null;
}

function hexToUuid(hex: string): string {
    const clean = hex.toLowerCase().replace(/-/g, '');

    return [
        clean.slice(0, 8),
        clean.slice(8, 12),
        clean.slice(12, 16),
        clean.slice(16, 20),
        clean.slice(20, 32),
    ].join('-');
}

function limpiarErrores(): void {
    document.querySelectorAll('.invalid-feedback').forEach((element) => {
        element.textContent = '';
    });

    document.querySelectorAll('.form-control').forEach((element) => {
        element.classList.remove('is-invalid');
    });
}

function mostrarErrores(errors: Record<string, ApiFieldError> | []): void {
    if (Array.isArray(errors)) {
        return;
    }

    for (const [field, error] of Object.entries(errors)) {
        const errorDiv = document.getElementById(`error-${field}`);
        const inputField = document.getElementById(field);

        if (errorDiv) {
            errorDiv.textContent = error.messages.join(', ');
        }

        if (inputField) {
            inputField.classList.add('is-invalid');
        }
    }
}

function mostrarResultado(success: boolean): void {
    const messageError = document.querySelector(
        '#messageErr'
    ) as HTMLElement | null;

    const messageOk = document.querySelector(
        '#messageOk'
    ) as HTMLElement | null;

    if (messageOk) {
        messageOk.style.display = success ? 'block' : 'none';
    }

    if (messageError) {
        messageError.style.display = success ? 'none' : 'block';
    }
}

export const creacioReserva = async (
    usuarioUuidHex: string,
    localizador: string
): Promise<ReservaResult | undefined> => {
    const session = getSessionFromUrl();

    if (!session) {
        return {
            status: 'error',
            message: 'No se pudo determinar la sesión del carrito.',
        };
    }

    const vehiculo =
        (document.getElementById('vehiculo') as HTMLInputElement | null)
            ?.value || '';

    const matricula =
        (document.getElementById('matricula') as HTMLInputElement | null)
            ?.value || '';

    const vuelo =
        (document.getElementById('vuelo') as HTMLInputElement | null)?.value ||
        '';

    const numeroPersonas =
        (document.getElementById('numero_personas') as HTMLInputElement | null)
            ?.value || '';

    const formData = {
        usuario_uuid: hexToUuid(usuarioUuidHex),
        localizador,
        session,
        vehiculo,
        matricula,
        vuelo,
        numeroPersonas,
    };

    try {
        const response = await fetch(ENDPOINTS.POST.reserves.CrearReserva, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(formData),
        });

        const text = await response.text();

        let payload: unknown;

        try {
            payload = JSON.parse(text) as unknown;
        } catch {
            console.error('Respuesta JSON inválida:', text);

            mostrarResultado(false);

            return {
                status: 'error',
                message: 'Respuesta inválida del servidor.',
            };
        }

        if (!isApiResponse(payload)) {
            console.error('Formato de respuesta API inválido:', payload);

            mostrarResultado(false);

            return {
                status: 'error',
                message: 'Formato de respuesta del servidor inválido.',
            };
        }

        limpiarErrores();

        if (!response.ok || !payload.success) {
            mostrarErrores(Array.isArray(payload.errors) ? [] : payload.errors);

            mostrarResultado(false);

            return {
                status: 'error',
                message: payload.message || 'No se pudo crear la reserva.',
            };
        }

        mostrarResultado(true);

        return {
            status: 'success',
            message: payload.message,
        };
    } catch (error) {
        console.error('Error en la solicitud:', error);

        mostrarResultado(false);

        return {
            status: 'error',
            message: 'Error en la solicitud.',
        };
    }
};
