import type { CatalogoTraducciones } from './es';

const ca = {
    tarifas: {
        finguer: 'Tarifes del pàrquing Finguer Class',
        gold: 'Tarifes del pàrquing Gold Finguer',
        anual: 'Tarifes del pàrquing Anual Finguer',
    },
    reserva: {
        titulo: 'Configura la teva reserva',
        tipo: 'Tipus de reserva',
        finguerClass: 'Finguer Class',
        goldFinguer: 'Gold Finguer Class',
        fechas: 'Dates de la reserva',
        abrirCalendario: 'Selecciona les dates d’entrada i sortida',
        horaEntrada: 'Hora d’entrada',
        horaSalida: 'Hora de sortida',
        horaPlaceholder: 'Selecciona una hora:',
        opcionesLimpieza: 'Opcions de neteja',
        sinLimpieza: 'Sense neteja',
        limpiezaExterior: 'Neteja exterior',
        lavadoExterior: 'Rentat exterior i interior',
        lavadoPro: 'Rentat professional',
        seguroCancelacion: 'Assegurança de cancel·lació',
        opcional: 'Opcional',
        si: 'Sí',
        no: 'No',
        pagar: 'Pagar',
        rangoFechasInvalido: 'Selecciona un interval de dates vàlid.',
        fechasHorasInvalidas: 'Dates o hores no vàlides.',
        fechasNoSeleccionadas: 'Selecciona les dates de la reserva.',
        seguroNoSeleccionado: 'Selecciona si vols contractar l’assegurança.',
        seguroInvalido: 'La selecció de l’assegurança no és vàlida.',
        tipoReservaNoSeleccionado: 'Selecciona el tipus de reserva.',
    },
    cotizacion: {
        cargando: 'Calculant pressupost…',
        duracion: 'Durada de la reserva: {dias} dies',
        reserva: 'Reserva',
        seguro: 'Assegurança',
        seguroNoContratado: 'Assegurança: No contractada',
        limpieza: 'Neteja',
        limpiezaNoContratada: 'Neteja: No contractada',
        subtotal: 'Subtotal',
        iva: 'IVA',
        total: 'Total',
        sinIva: 'sense IVA',
        seleccionarHorarios: 'Selecciona les dates i les hores de la reserva',
        errorCalculo: 'No s’ha pogut calcular el pressupost',
        errorInicioPago:
            "No s'ha pogut iniciar el pagament: no s'ha trobat el carret. Torna a seleccionar la reserva.",
    },

    calendario: {
        diaNoDisponible:
            'Aquest dia no s’admeten entrades ni sortides (pàrquing tancat per a check-in/check-out).',
    },

    aviso: {
        navidadTitulo: 'Avís horaris de Nadal',
        navidadHorario: 'Els nostres horaris d’obertura seran els següents:',
        navidad24: '24 de desembre',
        navidad24Detalle: 'obert fins a les 18:00 h.',
        navidad25: '25 de desembre',
        navidad26: '26 de desembre',
        navidad31: '31 de desembre',
        navidad1: '1 de gener',
        cerrado: 'pàrquing tancat.',
    },
} satisfies CatalogoTraducciones;

export default ca;
