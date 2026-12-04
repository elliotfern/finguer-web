import type { Traductor } from '../../../Shared/I18n/Traductor';

export const avisEspecialTancamentParking = (
    show: boolean,
    traductor: Traductor
): void => {
    const avisoDiv = document.getElementById('avis_especial');

    if (!show || !avisoDiv) return;

    const t = (
        clave: keyof import('../../../Shared/I18n/catalogos/es').CatalogoTraducciones['aviso']
    ) => traductor.traducir('aviso', clave);

    avisoDiv.innerHTML = `
        <h4><strong>${t('navidadTitulo')}</strong></h4>
        ${t('navidadHorario')}
        <ul>
            <li><strong>${t('navidad24')}:</strong> ${t('navidad24Detalle')}</li>
            <li><strong>${t('navidad25')}:</strong> ${t('cerrado')}</li>
            <li><strong>${t('navidad26')}:</strong> ${t('cerrado')}</li>
            <li><strong>${t('navidad31')}:</strong> ${t('cerrado')}</li>
            <li><strong>${t('navidad1')}:</strong> ${t('cerrado')}</li>
        </ul>
    `;

    avisoDiv.style.display = 'block';

    window.setTimeout(() => {
        avisoDiv.style.opacity = '1';
        avisoDiv.style.transform = 'translateY(0)';
    }, 10);
};
