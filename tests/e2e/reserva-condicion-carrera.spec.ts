import { expect, test, type Page } from '@playwright/test';

async function aceptarCookiesSiAparece(page: Page): Promise<void> {
    const botonCookies = page.getByRole('button', {
        name: 'Aceptar cookies',
    });

    if (await botonCookies.isVisible().catch(() => false)) {
        await botonCookies.click();
    }
}

async function seleccionarRangoFechasValido(page: Page): Promise<void> {
    await page.locator('#fecha_reserva + input').click();

    const calendario = page.locator('.flatpickr-calendar.open');
    await expect(calendario).toBeVisible();

    const diasValidos = calendario.locator(
        '.flatpickr-day:not(.flatpickr-disabled):not(.prevMonthDay):not(.nextMonthDay):not(.dia-cierre-especial)'
    );

    const total = await diasValidos.count();

    if (total < 2) {
        throw new Error(
            'No hay suficientes días válidos visibles en el mes actual para formar un rango'
        );
    }

    await diasValidos.nth(0).click();
    await diasValidos.nth(1).click();
}

test.describe('Formulario de reserva - condición de carrera horas/cotizar', () => {
    test('cambiar tipo de reserva con red lenta no debe dejar el botón visible con horas obsoletas', async ({
        page,
    }) => {
        await page.goto('/');
        await aceptarCookiesSiAparece(page);

        // Esperar a que TypeScript genere el formulario.
        await expect(page.locator('#tipo_reserva')).toBeVisible();

        // --- 1. Flujo normal hasta botón visible ---
        await page.locator('#tipo_reserva').selectOption('RESERVA_FINGUER');
        await seleccionarRangoFechasValido(page);

        const horaEntradaSelect = page.locator('#horaEntrada');
        const horaSalidaSelect = page.locator('#horaSalida');

        await expect(horaEntradaSelect.locator('option')).not.toHaveCount(1);
        await expect(horaSalidaSelect.locator('option')).not.toHaveCount(1);

        await horaEntradaSelect.selectOption({ index: 1 });
        await horaSalidaSelect.selectOption({ index: 1 });

        await expect(page.locator('#pagar')).toBeVisible({ timeout: 5000 });

        // --- 2. Interceptar horas-disponibles con retraso artificial ---
        await page.route(
            '**/catalogo/get/horas-disponibles**',
            async (route) => {
                await new Promise((resolve) => setTimeout(resolve, 1500));
                await route.continue();
            }
        );

        // --- 3. Cambiar tipo de reserva: recarga de horas (lenta) + cotizar (rápido) ---
        await page
            .locator('#tipo_reserva')
            .selectOption('RESERVA_FINGUER_GOLD');

        // --- 4. Esperar a que cotizar responda.
        // Debe superar el debounce de 350 ms de schedulePressupost.
        await page.waitForTimeout(600);

        // --- 5. Esperar a que la respuesta lenta llegue y vacíe los selects ---
        await expect(horaEntradaSelect).toHaveValue('', { timeout: 3000 });
        await expect(horaSalidaSelect).toHaveValue('', { timeout: 3000 });

        // --- 6. El botón de pagar no debe estar visible ---
        await expect(page.locator('#pagar')).toBeHidden({ timeout: 1000 });
    });
});
