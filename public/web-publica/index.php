<?php
$reserva = $translations['reserva'] ?? []; ?>

<div class="container" style="margin-bottom:30px">
    <div class="container text-center">

        <h1 class="container justify-content-center" style="margin-top:25px;width:75%">
            <strong><?php echo $reserva['finguer_title']; ?></strong>
        </h1>

        <div class="container justify-content-center" style="max-width:600px">
            <img
                class="img-responsive"
                src="/img/avion-finguer.jpg"
                alt="Finguer, parking aeropuerto de Barcelona"
            >
        </div>

        <p>Finguer, park your problems and fly away</p>
    </div>

    <!-- Las tarjetas de tarifas se generan desde TypeScript -->
    <div id="tarifas-reserva"></div>

    <!-- El formulario de reserva se genera desde TypeScript -->
    <div id="reserva" class="container quadre_reserves" style="margin-top:25px"></div>
</div>


<div class="container text-center" style="margin-top:55px">
    <h2>¿Te imaginas un finguer<br>desde tu parking<br>hasta el aeropuerto El Prat?</h2>

    <p>Llegas al aeropuerto de Barcelona - El Prat, embarcas la maleta, pasas todos los controles, llegas a tu puerta de embarque y rezas muy fuerte: “por favor, que me toque finguer…” Y justo la respuesta a esta plegaria es la diferencia entre que un viaje empiece muy bien o empiece regulín.</p>

    <p>Pues ahora, esa sensación de que te ha tocado finguer, la puedes tener cuando piensas en qué hacer con tu coche cuando vas a viajar en avión. Porque cuando contratas Finguer, aparcas tus problemas y disfrutas más del viaje.</p>

    <img class="img-responsive" src="/img/finguer-park.jpg" alt="Finguer">
</div>

<div class="container text-center" id="servicios" style="margin-top:50px">
    <h2>Nosotros cuidamos de tu coche<br>y tú solo te preocupas de disfrutar del viaje</h2>
    <h4><strong>En Finguer tenemos 3 modalidades de servicio:</strong></h4>

    <div class="row text-center justify-content-center" style="margin-top:20px">
        <div class="col-12 col-md-3 mx-3 finguer1 mb-4" style="background-color:red">
            <h3 class="wp-block-heading"><strong>Finguer Class</strong></h3>
            <img class="img-responsive" src="/img/furgo.svg" alt="Finguer class">
            <hr>
            <p>Esta es la opción para los que quieren llegar en 3 minutos a su terminal. Llegas a Finguer, aparcas tu coche y en 3 minutos te llevamos en nuestro vehículo privado a tu terminal de salida.</p>
            <p>Y a la vuelta de tu viaje, igual de rápido.</p>
            <p>En cuanto salgas de la terminal te estaremos esperando para llevarte de nuevo con<br>tu querido coche.</p>
            <strong>Desde 100 €/día</strong>
        </div>

        <div class="col-12 col-md-3 mx-3 finguer2 mb-4" style="background-color:red">
            <h3><strong>Gold Finguer Class</strong></h3>
            <img class="img-responsive" src="/img/keys.svg" alt="Gold finguer class">
            <hr>
            <p>Este servicio es el que escogería el mismísimo James Bond.</p>
            <p>Con la Gold Finguer Class solo tienes que llegar con tu coche a la terminal que te haya tocado (muy importante que nos avises 20 minutos antes de llegar), darnos las llaves del coche y disfrutar de tu viaje. Y a tu vuelta, pues lo mismo. Llegas, sales de la terminal y allí te estaremos esperando con tu coche.</p>
            <strong>Desde 140 €/día</strong>
        </div>

        <div class="col-12 col-md-3 mx-3 finguer3 mb-4" style="background-color:red">
            <h3><strong>Anual Finguer Class</strong></h3>
            <img class="img-responsive" src="/img/icons-fingueranualclass-gris.svg" height="60" alt="Anual Finguer class">
            <hr>
            <p>Este es el servicio anual de Finguer.</p>
            <p>Con Annual Finguer Class podrás disfrutar de un servicio y una atención completamente personalizada. Aparca tu coche el tiempo y las veces que quieras.</p>
            <p>Para la contratación de este servicio totalmente adaptado a ti, deberás ponerte en contacto con nosotros a través de email para solicitar tu presupuesto sin compromiso.</p>
        </div>
    </div>
</div>

<div class="container text-center" style="background-color:#98b0dc;margin-top:55px;padding:25px;border-radius: 25px;">
    <p><strong>* Escojas la modalidad que escojas es imprescindible reservar con una antelación de 12 horas. Así podemos tenerlo todo listo para cuando te vayas y cuando llegues.</strong></p>

    <p><strong>* Después de las 24h habrá un cargo de 10 euros por cada hora suplementaria.</strong></p>

    <p><strong>* Finguer recomienda a todos sus clientes que a la hora de hacer su reserva prevean un margen de tiempo suficiente para no perder su vuelo. Finguer no se responsabilizará de las pérdidas de vuelos.</strong></p>
</div>

<div class="container" style="margin-top: 55px">
    <h2 class="text-center"><strong>Servicios</strong></h2>

    <div class="row text-center justify-content-center servicios" style="margin-top:20px">
        <div class="col-12 col-md-2 mx-3">
            <img class="img-responsive" src="/img/icons-pago-online.svg" alt="Servicios">
            <p><strong>Pago online</strong><br><strong>seguro</strong></p>
        </div>

        <div class="col-12 col-md-2 mx-3">
            <img class="img-responsive" src="/img/icons-servicio-personalizado.svg" alt="Servicio personalizado" height="140">
            <p><strong>Servicio</strong><br><strong>personalizado</strong></p>
        </div>

        <div class="col-12 col-md-2 mx-3">
            <img class="img-responsive" src="/img/icons-mascarilla.svg" alt="Máxima seguridad e higiene" height="140">
            <p><strong>Máxima seguridad</strong><br><strong>e higiene</strong></p>
        </div>

        <div class="col-12 col-md-2 mx-3">
            <img class="img-responsive" src="/img/icons-parking-lavado.png" alt="Servicios de lavado" height="140">
            <p><strong>Servicio </strong><br><strong>de lavado</strong></p>
        </div>

        <div class="col-12 col-md-2 mx-3">
            <img class="img-responsive" src="/img/icons-parking-vigilado.svg" alt="Vigilado 24h" height="140">
            <p><strong>Parking</strong><br><strong>vigilado 24 h</strong></p>
        </div>
    </div>

    <div class="container text-center bloc1">
        <strong>Finguer es un parking para coches con servicio de traslado y recogida al aeropuerto de Barcelona. Pero nosotros nos consideramos más como un hotel para mascotas. Y es que en Finguer tratamos tu coche como si fuera tu perro o gato: lo vigilamos, lo lavamos, cuidamos que no se pelee con el resto de coches… Y si no tienes mascota, pero te lo estás pensando, los científicos que saben de esto aconsejan el <a href="https://hipertextual.com/2016/07/mascotas-exoticas" target="_blank" rel="noreferrer noopener">ciervo sika</a>, originario de Japón. ???</strong>
    </div>

    <div id="formulario" class="container my-5" style="margin-top:55px;margin-bottom:10px">
        <h2 class="text-center"><strong>Información de contacto</strong></h2>

        <div class="row g-4">

            <!-- MAPA -->
            <div class="col-lg-6">

                <div class="card h-100 shadow-sm">
                    <div class="card-body p-0">

                        <div id="mapa-finguer"></div>

                        <div class="p-5">
                            <p><strong>Nuestro horario de servicio es de</strong><br><strong>7:00 de la mañana a 23:30 de la noche</strong></p>

                            <p id="contacto"><a href="https://www.google.com/maps/dir//41.3077704,2.0662899/@41.307698,2.066425,10z?hl=es" target="_blank" rel="noreferrer noopener">Carrer de l'Alt Camp, 9, 08830</a><br><a href="https://www.google.com/maps/dir//41.3077704,2.0662899/@41.307698,2.066425,10z?hl=es" target="_blank" rel="noreferrer noopener">Sant Boi de Llobregat, Barcelona</a></p>


                            <p><strong>Teléfono y email de contacto</strong><a href="https://wa.link/1qe0pe" target="_blank"></a></p>
                            <p><a href="tel:+34689255821">+34 689 255 821</a><br>
                                <a href="mailto:hello@finguer.com">hello@finguer.com</a>
                            </p>

                        </div>
                    </div>
                </div>

            </div>

            <!-- FORMULARIO -->
            <div class="col-lg-6">

                <div class="card h-100 shadow-sm">
                    <div class="card-body p-4">

                        <h2 class="mb-3">
                            Solicita información
                        </h2>

                        <p class="text-muted mb-4">
                            Déjanos tus datos y te contactaremos en breve. ¿Estás interesado en la tarifa Anual? Deja aquí tu mensaje.
                        </p>

                        <form id="form-anual-class">

                            <div id="formMessageOk" class="alert alert-success d-none mt-3" role="alert"></div>
                            <div id="formMessageErr" class="alert alert-danger d-none mt-3" role="alert"></div>

                            <input type="text" name="website" style="display:none">

                            <div class="mb-3">
                                <label class="form-label">
                                    Nombre y apellidos *
                                </label>
                                <input
                                    type="text"
                                    class="form-control"
                                    id="nombre"
                                    name="nombre"
                                    required>
                            </div>

                            <div class="mb-3">
                                <label class="form-label">
                                    Teléfono *
                                </label>
                                <input
                                    type="tel"
                                    class="form-control"
                                    name="telefono"
                                    id="telefono"
                                    required>
                            </div>

                            <div class="mb-3">
                                <label class="form-label">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    class="form-control"
                                    name="email"
                                    id="email"
                                    required>
                            </div>

                            <div class="mb-4">
                                <label class="form-label">
                                    Mensaje (opcional)
                                </label>

                                <textarea
                                    class="form-control"
                                    name="mensaje"
                                    id="mensaje"
                                    rows="5"></textarea>
                            </div>

                            <div class="form-check mb-4">

                                <input
                                    class="form-check-input"
                                    type="checkbox"
                                    id="privacidad"
                                    name="privacidad"
                                    required>

                                <label class="form-check-label small" for="privacidad">
                                    He leído y acepto la
                                    <a href="/politica-privacidad" target="_blank">
                                        política de privacidad
                                    </a>
                                    y el tratamiento de mis datos para gestionar mi solicitud de información.
                                </label>

                            </div>

                            <button
                                type="submit"
                                class="btn btn-primary w-100">
                                Solicitar información
                            </button>

                        </form>

                    </div>
                </div>

            </div>

        </div>


    </div>
</div>

<script>
    document.addEventListener('DOMContentLoaded', () => {

        const parkingCoords = [41.30760669361178, 2.0662375088392118];
        const aeropuertoCoords = [41.2974, 2.0833];

        const mapa = L.map('mapa-finguer');

        L.tileLayer(
            'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap'
            }
        ).addTo(mapa);

        const parking = L.marker(parkingCoords)
            .addTo(mapa)
            .bindPopup(
                '<strong>Parking Finguer</strong><br>Carrer de l\'Alt Camp, 9'
            )
            .bindTooltip('Finguer', {
                permanent: true,
                direction: 'top',
                offset: [0, -10]
            });

        const aeropuerto = L.marker(aeropuertoCoords)
            .addTo(mapa)
            .bindPopup(
                '<strong>Aeropuerto Barcelona-El Prat</strong>'
            )
            .bindTooltip('Aeropuerto', {
                permanent: true,
                direction: 'top',
                offset: [0, -10]
            });

        // Línea entre ambos puntos
        L.polyline(
            [parkingCoords, aeropuertoCoords], {
                weight: 4,
                opacity: 0.7
            }
        ).addTo(mapa);

        const grupo = L.featureGroup([
            parking,
            aeropuerto
        ]);

        mapa.fitBounds(grupo.getBounds().pad(0.30));

    });
</script>
