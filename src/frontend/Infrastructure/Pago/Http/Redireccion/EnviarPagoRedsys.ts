import { PrepararPagoRedsysDTO } from '../../../../Application/Pago/DTO/PrepararPagoRedsysDTO';
import { redsysUrl } from '../../../Shared/Config/Environment';

export function enviarPagoRedsys(
    datos: Pick<PrepararPagoRedsysDTO, 'params' | 'signature'>
): void {
    if (!datos.params.trim() || !datos.signature.trim()) {
        throw new Error('Los parámetros de pago de Redsys están incompletos');
    }

    if (!redsysUrl.trim()) {
        throw new Error('No está configurada la URL de Redsys');
    }

    const formulario = document.createElement('form');

    formulario.method = 'POST';
    formulario.action = redsysUrl;
    formulario.style.display = 'none';

    const agregarCampo = (nombre: string, valor: string): void => {
        const campo = document.createElement('input');

        campo.type = 'hidden';
        campo.name = nombre;
        campo.value = valor;

        formulario.appendChild(campo);
    };

    agregarCampo('Ds_SignatureVersion', 'HMAC_SHA256_V1');
    agregarCampo('Ds_MerchantParameters', datos.params);
    agregarCampo('Ds_Signature', datos.signature);

    document.body.appendChild(formulario);

    try {
        formulario.submit();
    } catch (error: unknown) {
        formulario.remove();
        throw new Error('No se pudo iniciar el envío del pago a Redsys', {
            cause: error,
        });
    }
}
