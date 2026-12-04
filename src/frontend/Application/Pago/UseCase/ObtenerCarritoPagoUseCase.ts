import type { CarritoPagoDTO } from '../DTO/CarritoPagoDTO';
import type { ObtenerCarritoPagoPort } from '../Port/ObtenerCarritoPagoPort';

export class ObtenerCarritoPagoUseCase {
    constructor(
        private readonly obtenerCarritoPagoPort: ObtenerCarritoPagoPort
    ) {}

    public async execute(session: string): Promise<CarritoPagoDTO> {
        const sessionNormalizada = session.trim();

        if (sessionNormalizada === '') {
            throw new Error('La sesión de pago no es válida');
        }

        return this.obtenerCarritoPagoPort.obtener(sessionNormalizada);
    }
}
