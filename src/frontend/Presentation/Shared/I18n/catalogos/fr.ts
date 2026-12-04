import type { CatalogoTraducciones } from './es';

const fr = {
    tarifas: {
        finguer: 'Tarifs du parking Finguer Class',
        gold: 'Tarifs du parking Gold Finguer',
        anual: 'Tarifs du parking Annuel Finguer',
    },
    reserva: {
        titulo: 'Configurez votre réservation',
        tipo: 'Type de réservation',
        finguerClass: 'Finguer Class',
        goldFinguer: 'Gold Finguer Class',
        fechas: 'Dates de réservation',
        abrirCalendario: 'Sélectionnez les dates d’arrivée et de départ',
        horaEntrada: 'Heure d’arrivée',
        horaSalida: 'Heure de départ',
        horaPlaceholder: 'Sélectionnez une heure :',
        opcionesLimpieza: 'Options de nettoyage',
        sinLimpieza: 'Sans nettoyage',
        limpiezaExterior: 'Nettoyage extérieur',
        lavadoExterior: 'Lavage extérieur et intérieur',
        lavadoPro: 'Lavage professionnel',
        seguroCancelacion: 'Assurance annulation',
        opcional: 'Facultatif',
        si: 'Oui',
        no: 'Non',
        pagar: 'Payer',
        rangoFechasInvalido: 'Sélectionnez une plage de dates valide.',
        fechasHorasInvalidas: 'Dates ou heures non valides.',
        fechasNoSeleccionadas: 'Sélectionnez les dates de réservation.',
        seguroNoSeleccionado:
            'Indiquez si vous souhaitez souscrire à l’assurance.',
        seguroInvalido: 'La sélection de l’assurance est invalide.',
        tipoReservaNoSeleccionado: 'Sélectionnez le type de réservation.',
    },
    cotizacion: {
        cargando: 'Calcul du devis…',
        duracion: 'Durée de la réservation : {dias} jours',
        reserva: 'Réservation',
        seguro: 'Assurance',
        seguroNoContratado: 'Assurance : Non souscrite',
        limpieza: 'Nettoyage',
        limpiezaNoContratada: 'Nettoyage : Non souscrit',
        subtotal: 'Sous-total',
        iva: 'TVA',
        total: 'Total',
        sinIva: 'hors TVA',
        seleccionarHorarios:
            'Sélectionnez les dates et les heures de réservation',
        errorCalculo: 'Impossible de calculer le devis',
        errorInicioPago:
            'Impossible de démarrer le paiement : panier introuvable. Veuillez sélectionner à nouveau votre réservation.',
    },

    calendario: {
        diaNoDisponible:
            'Aucune entrée ni sortie n’est autorisée ce jour-là (parking fermé pour les arrivées et les départs).',
    },

    aviso: {
        navidadTitulo: 'Avis de Noël',
        navidadHorario: 'Nos horaires d’ouverture seront les suivants :',
        navidad24: '24 décembre',
        navidad24Detalle: 'ouvert jusqu’à 18 h.',
        navidad25: '25 décembre',
        navidad26: '26 décembre',
        navidad31: '31 décembre',
        navidad1: '1er janvier',
        cerrado: 'parking fermé.',
    },
} satisfies CatalogoTraducciones;

export default fr;
