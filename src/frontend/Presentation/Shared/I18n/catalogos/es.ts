const es = {
    tarifas: {
        finguer: 'Tarifas del parking Finguer Class',
        gold: 'Tarifas del parking Gold Finguer',
        anual: 'Tarifas del parking Anual Finguer',
    },
    reserva: {
        titulo: 'Configura tu reserva',
        tipo: 'Tipo de reserva',
        finguerClass: 'Finguer Class',
        goldFinguer: 'Gold Finguer Class',
        fechas: 'Fechas de reserva',
        abrirCalendario: 'Selecciona las fechas de entrada y salida',
        horaEntrada: 'Hora de entrada',
        horaSalida: 'Hora de salida',
        horaPlaceholder: 'Selecciona una hora:',
        opcionesLimpieza: 'Opciones de limpieza',
        sinLimpieza: 'Sin limpieza',
        limpiezaExterior: 'Limpieza exterior',
        lavadoExterior: 'Lavado exterior e interior',
        lavadoPro: 'Lavado profesional',
        seguroCancelacion: 'Seguro de cancelación',
        opcional: 'Opcional',
        si: 'Sí',
        no: 'No',
        pagar: 'Pagar',
        rangoFechasInvalido: 'Selecciona un rango de fechas válido.',
        fechasHorasInvalidas: 'Fechas u horas no válidas.',
        fechasNoSeleccionadas: 'Selecciona las fechas de la reserva.',
        seguroNoSeleccionado: 'Selecciona si deseas contratar el seguro.',
        seguroInvalido: 'La selección del seguro no es válida.',
        tipoReservaNoSeleccionado: 'Selecciona el tipo de reserva.',
    },
    cotizacion: {
        cargando: 'Cargando presupuesto…',
        duracion: 'Duración de la reserva: {dias} días',
        reserva: 'Reserva',
        seguro: 'Seguro',
        seguroNoContratado: 'Seguro: No contratado',
        limpieza: 'Limpieza',
        limpiezaNoContratada: 'Limpieza: No contratada',
        subtotal: 'Subtotal',
        iva: 'IVA',
        total: 'Total',
        sinIva: 'sin IVA',
        seleccionarHorarios: 'Selecciona las fechas y horas de la reserva',
        errorCalculo: 'No se pudo calcular el presupuesto',
        errorInicioPago:
            'No se ha podido iniciar el pago: carrito no encontrado. Vuelve a seleccionar la reserva.',
    },

    calendario: {
        diaNoDisponible:
            'Este día no se admiten entradas ni salidas (parking cerrado para check-in/check-out).',
    },

    aviso: {
        navidadTitulo: 'Aviso Horarios Navidad',
        navidadHorario: 'Nuestros horarios de apertura serán los siguientes:',
        navidad24: '24 de diciembre',
        navidad24Detalle: 'abierto hasta las 18:00h.',
        navidad25: '25 de diciembre',
        navidad26: '26 de diciembre',
        navidad31: '31 de diciembre',
        navidad1: '1 de enero',
        cerrado: 'párking cerrado.',
    },

    pago: {
        error: 'Error al procesar el pago',
        errorMessage: 'No se ha podido recuperar la información de la reserva.',
        volver: 'Volver al inicio',
        datosCorrectos: 'Datos introducidos correctamente',
        redireccionPago: 'Redirección a la plataforma de pago virtual',
        errorTitulo: '¡Error!',
        cliente: 'Datos del cliente',
        nombre: 'Nombre y apellidos',
        email: 'Correo electrónico',
        telefono: 'Teléfono',
        vehiculo: 'Datos del vehículo',
        matricula: 'Matrícula',
        vuelo: 'Número de vuelo',
        acompanantes: 'Número de personas',
        avisoAcompanantes:
            '*Si vais a ser más de 8 personas, por favor, avisad antes al párking.',
        facturacion: 'Datos de facturación',
        soloFactura: 'Sólo rellene estos datos si necesita la factura.',
        empresa: 'Empresa',
        nif: 'NIF / CIF',
        direccion: 'Dirección',
        ciudad: 'Ciudad',
        codigoPostal: 'Código postal',
        pais: 'País',
        seleccionPais: 'Selecciona un país',
        detallesReserva: 'Detalles de la reserva',
        productos: 'Productos',
        subtotal: 'Subtotal',
        tipoReserva: 'Tipo de reserva:',
        fechaEntrada: 'Fecha de entrada:',
        fechaSalida: 'Fecha de salida:',
        diasReserva: 'Duración:',
        dias: 'días',
        sinIva: 'sin IVA',
        seguroCancelacion: 'Seguro de cancelación',
        limpieza: 'Limpieza',
        iva: 'IVA',
        total: 'Total',
        datosPersonales:
            'He leído y acepto las condiciones de tratamiento de datos personales.',
        terminos: 'Acepto los términos y condiciones',
        aceptacionTerminos:
            'Debes aceptar los términos y condiciones para continuar.',
        pagoTarjeta: 'Pagar con tarjeta',
        necesitasFactura: '¿Necesitas factura?',
    },
};

export type CatalogoTraducciones = {
    [K in keyof typeof es]: {
        [P in keyof (typeof es)[K]]: string;
    };
};

export default es;
