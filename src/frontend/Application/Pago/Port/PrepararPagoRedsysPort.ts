import type { PrepararPagoRedsysDTO } from '../DTO/PrepararPagoRedsysDTO';

export interface PrepararPagoRedsysPort {
    preparar(session: string): Promise<PrepararPagoRedsysDTO>;
}
