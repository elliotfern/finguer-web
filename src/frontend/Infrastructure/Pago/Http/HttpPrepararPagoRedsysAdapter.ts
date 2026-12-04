import type { PrepararPagoRedsysDTO } from '../../../Application/Pago/DTO/PrepararPagoRedsysDTO';
import type { PrepararPagoRedsysPort } from '../../../Application/Pago/Port/PrepararPagoRedsysPort';
import { apiClient } from '../../Shared/Http/ApiClient';
import { isApiResponse, isRecord } from '../../Shared/Http/ApiResponse';
import { ENDPOINTS } from '../../Shared/Http/Endpoints';

function isPrepararPagoRedsysDTO(
    value: unknown
): value is PrepararPagoRedsysDTO {
    return (
        isRecord(value) &&
        typeof value.params === 'string' &&
        typeof value.signature === 'string' &&
        typeof value.idReserva === 'string'
    );
}

export class HttpPrepararPagoRedsysAdapter implements PrepararPagoRedsysPort {
    public async preparar(session: string): Promise<PrepararPagoRedsysDTO> {
        const response = await apiClient.request(
            ENDPOINTS.POST.pago.pagamentRedsysTargeta,
            {
                method: 'POST',
                body: { session },
            }
        );

        if (!isApiResponse(response, isPrepararPagoRedsysDTO)) {
            throw new Error(
                'El servidor ha devuelto una respuesta inválida al preparar el pago'
            );
        }

        if (!response.success || response.data === null) {
            throw new Error(
                response.errors.join(', ') ||
                    response.message ||
                    'No se pudo preparar el pago con Redsys'
            );
        }

        return response.data;
    }
}
