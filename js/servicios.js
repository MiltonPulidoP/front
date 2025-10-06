/**
 * ARCHIVO: servicios.js
 * DESCRIPCIÓN: Maneja toda la lógica relacionada con servicios
 * - Carga y muestra lista de servicios
 * - Filtrado de servicios
 * - Detalle individual de servicios
 * - Estadísticas del catálogo
 * 
 * @author Milton Pulido Pulido
 * @version 1.2
 * @date Octubre 2025
 */

// Esperar a que el documento HTML esté completamente cargado
$(document).ready(function() {
    console.log('✅ servicios.js cargado correctamente');
    
    // =========================================================================
    // DETECCIÓN AUTOMÁTICA DE PÁGINA ACTUAL
    // =========================================================================
    
    // Si estamos en la página de lista de servicios, cargarlos
    if ($('#servicios-grid').length) {
        console.log('🔄 Iniciando carga de servicios en página de lista...');
        cargarServicios();
    }
    
    // Si estamos en la página de detalle de servicio, cargar el específico
    if ($('#detalle-container').length) {
        console.log('🔍 Cargando detalle de servicio individual...');
        cargarDetalleServicio();
    }
    
    // =========================================================================
    // CONFIGURACIÓN DE FILTROS
    // =========================================================================
    
    // Event listener para los botones de filtro (Todos, En Promoción)
    $('[data-filter]').on('click', function() {
        // Obtener el tipo de filtro del atributo data-filter
        const filter = $(this).data('filter');
        
        // Quitar clase active de todos los botones
        $('[data-filter]').removeClass('active');
        // Agregar clase active solo al botón clickeado
        $(this).addClass('active');
        
        // Aplicar el filtro seleccionado
        filtrarServicios(filter);
    });
    
    // =========================================================================
    // FUNCIÓN PRINCIPAL: CARGAR LISTA DE SERVICIOS
    // =========================================================================
    
    /**
     * Carga todos los servicios desde el JSON y los muestra en la página
     * @async
     */
    async function cargarServicios() {
        try {
            console.log('📡 Haciendo petición a servicios.json...');
            
            // Hacer petición HTTP para obtener los servicios
            const response = await fetch('data/servicios.json');
            
            // Verificar si la respuesta fue exitosa
            if (!response.ok) {
                throw new Error('Error al cargar el archivo servicios.json');
            }
            
            // Convertir la respuesta a formato JSON
            const servicios = await response.json();
            console.log('📦 Servicios cargados exitosamente:', servicios);
            
            // Obtener el contenedor donde se mostrarán los servicios
            const container = $('#servicios-grid');
            // Limpiar el contenedor (eliminar spinner de carga)
            container.empty();
            
            // Verificar si hay servicios disponibles
            if (servicios.length === 0) {
                container.html(`
                    <div class="col-12 text-center">
                        <p>😞 No hay servicios disponibles en este momento</p>
                    </div>
                `);
                return;
            }
            
            // =============================================================
            // MOSTRAR ESTADÍSTICAS EN CONSOLA (SOLO DESARROLLO)
            // =============================================================
            mostrarEstadisticasServicios(servicios);
            
            // =============================================================
            // CREAR Y MOSTRAR CADA SERVICIO EN FORMATO TARJETA
            // =============================================================
            servicios.forEach(servicio => {
                // Crear el HTML de la tarjeta para este servicio
                const card = crearCardServicio(servicio);
                // Agregar la tarjeta al contenedor
                container.append(card);
            });
            
            console.log('🎉 Todos los servicios mostrados correctamente');
            
        } catch (error) {
            // MANEJO DE ERRORES
            console.error('❌ Error crítico al cargar servicios:', error);
            
            // Mostrar mensaje de error al usuario
            $('#servicios-grid').html(`
                <div class="col-12 text-center">
                    <div class="alert alert-danger">
                        <h4>⚠️ Error al cargar servicios</h4>
                        <p>${error.message}</p>
                        <button class="btn btn-primary mt-2" onclick="location.reload()">
                            🔄 Reintentar
                        </button>
                    </div>
                </div>
            `);
        }
    }
    
    // =========================================================================
    // FUNCIÓN: CREAR TARJETA INDIVIDUAL DE SERVICIO
    // =========================================================================
    
    /**
     * Crea el HTML para una tarjeta de servicio individual
     * @param {Object} servicio - Objeto con datos del servicio
     * @param {number} servicio.id - ID único del servicio
     * @param {string} servicio.nombre - Nombre del servicio
     * @param {string} servicio.descripcion - Descripción del servicio
     * @param {number} servicio.precio - Precio del servicio
     * @param {number} servicio.cantidad - Cantidad disponible
     * @param {string} servicio.imagen - URL de la imagen
     * @param {boolean} servicio.enPromocion - Si está en promoción
     * @returns {string} HTML de la tarjeta del servicio
     */
    function crearCardServicio(servicio) {
        // Crear badge de promoción si el servicio está en promoción
        const promoBadge = servicio.enPromocion ? 
            '<span class="badge bg-warning position-absolute top-0 end-0 m-2">🔥 PROMOCIÓN</span>' : '';
        
        // Retornar el HTML completo de la tarjeta
        return `
            <div class="col-md-6 col-lg-4 mb-4 servicio-item" data-promocion="${servicio.enPromocion}">
                <div class="card servicio-card h-100 position-relative">
                    ${promoBadge}
                    <img src="${servicio.imagen}" 
                         class="card-img-top" 
                         alt="${servicio.nombre}"
                         style="height: 200px; object-fit: cover;">
                    
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${servicio.nombre}</h5>
                        <p class="card-text flex-grow-1">
                            ${servicio.descripcion.substring(0, 100)}...
                        </p>
                        
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="h5 text-primary mb-0">
                                    💰 $${servicio.precio.toLocaleString()}
                                </span>
                                <span class="badge bg-secondary">
                                    📦 ${servicio.cantidad} disponibles
                                </span>
                            </div>
                            <a href="detalle-servicio.html?id=${servicio.id}" 
                               class="btn btn-primary w-100 mt-2">
                                👁️ Ver Detalles
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // =========================================================================
    // FUNCIÓN: FILTRAR SERVICIOS
    // =========================================================================
    
    /**
     * Filtra los servicios según el criterio seleccionado
     * @param {string} filter - Tipo de filtro: 'all' o 'promocion'
     */
    function filtrarServicios(filter) {
        if (filter === 'all') {
            // MOSTRAR TODOS LOS SERVICIOS
            $('.servicio-item').show();
            console.log('👁️ Mostrando todos los servicios');
            
        } else if (filter === 'promocion') {
            // MOSTRAR SOLO SERVICIOS EN PROMOCIÓN
            $('.servicio-item').hide(); // Ocultar todos
            $('.servicio-item[data-promocion="true"]').show(); // Mostrar solo promociones
            
            // Contar cuántos servicios en promoción hay
            const count = $('.servicio-item[data-promocion="true"]').length;
            console.log(`🔥 Filtro activo: ${count} servicios en promoción`);
        }
    }
    
    // =========================================================================
    // FUNCIÓN: CARGAR DETALLE DE SERVICIO INDIVIDUAL
    // =========================================================================
    
    /**
     * Carga y muestra el detalle de un servicio específico
     * @async
     */
    async function cargarDetalleServicio() {
        // Obtener el ID del servicio desde la URL
        // Ejemplo: detalle-servicio.html?id=3
        const urlParams = new URLSearchParams(window.location.search);
        const servicioId = urlParams.get('id');
        
        console.log('🔍 ID del servicio solicitado:', servicioId);
        
        // Validar que se haya proporcionado un ID
        if (!servicioId) {
            console.log('❌ No se encontró ID en la URL, redirigiendo...');
            window.location.href = 'servicios.html';
            return;
        }
        
        try {
            // Cargar todos los servicios
            const response = await fetch('data/servicios.json');
            if (!response.ok) {
                throw new Error('Error al cargar el archivo servicios.json');
            }
            
            const servicios = await response.json();
            // Buscar el servicio específico por ID
            const servicio = servicios.find(s => s.id == servicioId);
            
            console.log('📋 Servicio encontrado:', servicio);
            
            // Validar que el servicio exista
            if (!servicio) {
                console.log('❌ Servicio no encontrado, redirigiendo...');
                window.location.href = 'servicios.html';
                return;
            }
            
            // Mostrar el detalle del servicio
            mostrarDetalleServicio(servicio);
            
        } catch (error) {
            // MANEJO DE ERRORES EN DETALLE
            console.error('❌ Error al cargar detalle del servicio:', error);
            
            $('#detalle-container').html(`
                <div class="col-12 text-center">
                    <div class="alert alert-danger">
                        <h4>⚠️ Error al cargar el servicio</h4>
                        <p>${error.message}</p>
                        <a href="servicios.html" class="btn btn-primary">
                            ↩️ Volver a Servicios
                        </a>
                    </div>
                </div>
            `);
        }
    }
    
    // =========================================================================
    // FUNCIÓN: MOSTRAR DETALLE COMPLETO DE SERVICIO
    // =========================================================================
    
    /**
     * Renderiza el HTML con toda la información detallada del servicio
     * @param {Object} servicio - Objeto con datos completos del servicio
     */
    function mostrarDetalleServicio(servicio) {
        const container = $('#detalle-container');
        
        // Crear badge de promoción si aplica
        const promoBadge = servicio.enPromocion ? 
            '<span class="badge bg-warning fs-6 mb-3">🔥 EN PROMOCIÓN</span>' : '';
        
        // Generar el HTML completo del detalle
        container.html(`
            <!-- COLUMNA IZQUIERDA: IMAGEN -->
            <div class="col-md-6 mb-4">
                <img src="${servicio.imagen}" 
                     class="img-fluid rounded shadow" 
                     alt="${servicio.nombre}"
                     style="max-height: 500px; width: 100%; object-fit: cover;">
            </div>
            
            <!-- COLUMNA DERECHA: INFORMACIÓN -->
            <div class="col-md-6 mb-4">
                <!-- BREADCRUMB DE NAVEGACIÓN -->
                <nav aria-label="breadcrumb">
                    <ol class="breadcrumb">
                        <li class="breadcrumb-item"><a href="index.html">🏠 Inicio</a></li>
                        <li class="breadcrumb-item"><a href="servicios.html">📋 Servicios</a></li>
                        <li class="breadcrumb-item active">${servicio.nombre}</li>
                    </ol>
                </nav>
                
                ${promoBadge}
                
                <!-- NOMBRE Y DESCRIPCIÓN -->
                <h1 class="display-5 mb-3">${servicio.nombre}</h1>
                <p class="lead mb-4">${servicio.descripcion}</p>
                
                <!-- INFORMACIÓN DE PRECIO Y STOCK -->
                <div class="row mb-4">
                    <div class="col-6">
                        <h3 class="text-primary">💰 $${servicio.precio.toLocaleString()}</h3>
                        <p class="text-muted">Precio</p>
                    </div>
                    <div class="col-6">
                        <h3>${servicio.cantidad}</h3>
                        <p class="text-muted">📦 Disponibles</p>
                    </div>
                </div>
                
                <!-- BOTONES DE ACCIÓN -->
                <div class="d-grid gap-2 d-md-flex mb-4">
                    <button class="btn btn-primary btn-lg flex-fill">
                        🛒 Solicitar Servicio
                    </button>
                    <a href="servicios.html" class="btn btn-outline-secondary btn-lg">
                        ↩️ Volver
                    </a>
                </div>
                
                <!-- CARACTERÍSTICAS INCLUIDAS -->
                <div class="mt-4">
                    <h5>✨ Características del Servicio</h5>
                    <ul class="list-unstyled">
                        <li><i class="fas fa-check text-success me-2"></i> Soporte técnico 24/7</li>
                        <li><i class="fas fa-check text-success me-2"></i> Garantía de satisfacción</li>
                        <li><i class="fas fa-check text-success me-2"></i> Actualizaciones gratuitas</li>
                        <li><i class="fas fa-check text-success me-2"></i> Documentación completa</li>
                        <li><i class="fas fa-check text-success me-2"></i> Implementación rápida</li>
                        <li><i class="fas fa-check text-success me-2"></i> Capacitación incluida</li>
                    </ul>
                </div>
            </div>
        `);
        
        console.log('✅ Detalle del servicio mostrado correctamente');
    }

    // =========================================================================
    // FUNCIÓN NUEVA: ESTADÍSTICAS DEL CATÁLOGO
    // =========================================================================
    
    /**
     * Muestra estadísticas del catálogo en la consola (solo desarrollo)
     * @param {Array} servicios - Array con todos los servicios
     */
    function mostrarEstadisticasServicios(servicios) {
        // Cálculo de estadísticas
        const totalServicios = servicios.length;
        const serviciosPromocion = servicios.filter(s => s.enPromocion).length;
        const precioPromedio = servicios.reduce((sum, servicio) => sum + servicio.precio, 0) / totalServicios;
        const totalUnidades = servicios.reduce((sum, servicio) => sum + servicio.cantidad, 0);
        
        // Mostrar estadísticas en consola
        console.log('📊 ========== ESTADÍSTICAS DEL CATÁLOGO ==========');
        console.log(`📦 Total de servicios: ${totalServicios}`);
        console.log(`🔥 Servicios en promoción: ${serviciosPromocion}`);
        console.log(`💰 Precio promedio: $${precioPromedio.toFixed(2)}`);
        console.log(`📈 Unidades totales disponibles: ${totalUnidades}`);
        console.log('📊 ===============================================');
        
        // Estadísticas adicionales para desarrollo
        const servicioMasCaro = servicios.reduce((max, s) => s.precio > max.precio ? s : max);
        const servicioMasBarato = servicios.reduce((min, s) => s.precio < min.precio ? s : min);
        
        console.log(`💎 Servicio más caro: ${servicioMasCaro.nombre} - $${servicioMasCaro.precio}`);
        console.log(`💸 Servicio más económico: ${servicioMasBarato.nombre} - $${servicioMasBarato.precio}`);
    }
    
    // =========================================================================
    // FIN DEL ARCHIVO
    // =========================================================================
    console.log('🎯 Todas las funciones de servicios.js configuradas correctamente');
});

// =============================================================================
// NOTAS ADICIONALES PARA EL DESARROLLADOR:
// =============================================================================

/**
 * ESTRUCTURA DE DATOS ESPERADA EN servicios.json:
 * 
 * [
 *   {
 *     "id": 1,
 *     "nombre": "Nombre del Servicio",
 *     "descripcion": "Descripción completa...",
 *     "precio": 1500.00,
 *     "cantidad": 10,
 *     "imagen": "https://ejemplo.com/imagen.jpg",
 *     "enPromocion": true
 *   }
 * ]
 * 
 * FUNCIONALIDADES IMPLEMENTADAS:
 * ✅ Carga asíncrona de servicios desde JSON
 * ✅ Renderizado dinámico de tarjetas
 * ✅ Filtrado por promociones
 * ✅ Detalle individual de servicios
 * ✅ Manejo robusto de errores
 * ✅ Estadísticas en consola
 * ✅ Diseño responsive
 * ✅ Navegación con parámetros URL
 */

/**
 * PRÓXIMAS MEJORAS SUGERIDAS:
 * 
 * 1. Agregar paginación para muchos servicios
 * 2. Implementar búsqueda por nombre
 * 3. Agregar ordenamiento por precio
 * 4. Implementar carrito de compras
 * 5. Agregar favoritos/localStorage
 * 6. Implementar carga lazy de imágenes
 */