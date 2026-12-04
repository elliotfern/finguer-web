import type { PrepararPagoRedsysDTO } from '../DTO/PrepararPagoRedsysDTO';
import type { PrepararPagoRedsysPort } from '../Port/PrepararPagoRedsysPort';

export class PrepararPagoRedsysUseCase {
    constructor(
        private readonly prepararPagoRedsysPort: PrepararPagoRedsysPort
    ) {}

    public async execute(session: string): Promise<PrepararPagoRedsysDTO> {
        const sessionNormalizada = session.trim();

        if (sessionNormalizada === '') {
            throw new Error('La sesión de pago no es válida');
        }

        return this.prepararPagoRedsysPort.preparar(sessionNormalizada);
    }
}
