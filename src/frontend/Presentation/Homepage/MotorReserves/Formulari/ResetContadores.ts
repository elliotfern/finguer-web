export const resetContadores = (): void => {
    const precioTotalElement = document.getElementById('precio_total');
    const numDiasElement = document.getElementById('num_dias');

    const horaEntradaElement = document.getElementById(
        'horaEntrada'
    ) as HTMLSelectElement | null;

    const horaSalidaElement = document.getElementById(
        'horaSalida'
    ) as HTMLSelectElement | null;

    if (precioTotalElement) {
        precioTotalElement.textContent = '0.00';
    }

    if (numDiasElement) {
        numDiasElement.textContent = '0';
    }

    if (horaEntradaElement) {
        horaEntradaElement.value = '';
    }

    if (horaSalidaElement) {
        horaSalidaElement.value = '';
    }
};
