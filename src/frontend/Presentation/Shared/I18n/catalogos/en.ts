import type { CatalogoTraducciones } from './es';

const en = {
    tarifas: {
        finguer: 'Finguer Class parking rates',
        gold: 'Gold Finguer parking rates',
        anual: 'Annual Finguer parking rates',
    },
    reserva: {
        titulo: 'Configure your reservation',
        tipo: 'Reservation type',
        finguerClass: 'Finguer Class',
        goldFinguer: 'Gold Finguer Class',
        fechas: 'Reservation dates',
        abrirCalendario: 'Select your arrival and departure dates',
        horaEntrada: 'Arrival time',
        horaSalida: 'Departure time',
        horaPlaceholder: 'Select a time:',
        opcionesLimpieza: 'Cleaning options',
        sinLimpieza: 'No cleaning',
        limpiezaExterior: 'Exterior cleaning',
        lavadoExterior: 'Exterior and interior wash',
        lavadoPro: 'Professional wash',
        seguroCancelacion: 'Cancellation insurance',
        opcional: 'Optional',
        si: 'Yes',
        no: 'No',
        pagar: 'Pay',
        rangoFechasInvalido: 'Select a valid date range.',
        fechasHorasInvalidas: 'Invalid dates or times.',
        fechasNoSeleccionadas: 'Select the reservation dates.',
        seguroNoSeleccionado:
            'Please select whether you want cancellation insurance.',
        seguroInvalido: 'The insurance selection is invalid.',
        tipoReservaNoSeleccionado: 'Select the reservation type.',
    },
    cotizacion: {
        cargando: 'Calculating your quote…',
        duracion: 'Reservation duration: {dias} days',
        reserva: 'Reservation',
        seguro: 'Insurance',
        seguroNoContratado: 'Insurance: Not selected',
        limpieza: 'Cleaning',
        limpiezaNoContratada: 'Cleaning: Not selected',
        subtotal: 'Subtotal',
        iva: 'VAT',
        total: 'Total',
        sinIva: 'excluding VAT',
        seleccionarHorarios: 'Select the reservation dates and times',
        errorCalculo: 'The quote could not be calculated',
        errorInicioPago:
            'Unable to start payment: cart not found. Please select your reservation again.',
    },

    calendario: {
        diaNoDisponible:
            'No arrivals or departures are allowed on this day (parking closed for check-in/check-out).',
    },

    aviso: {
        navidadTitulo: 'Christmas notice',
        navidadHorario: 'Our opening hours will be as follows:',
        navidad24: 'December 24',
        navidad24Detalle: 'open until 6:00 PM.',
        navidad25: 'December 25',
        navidad26: 'December 26',
        navidad31: 'December 31',
        navidad1: 'January 1',
        cerrado: 'parking closed.',
    },
} satisfies CatalogoTraducciones;

export default en;
