$(document).ready(function() {
    console.log('servicios.js cargado correctamente');
    
    // Cargar servicios en la página de lista
    if ($('#servicios-grid').length) {
        console.log('Iniciando carga de servicios...');
        cargarServicios();
    }
    
    // Cargar detalle de servicio si estamos en esa página
    if ($('#detalle-container').length) {
        console.log('Cargando detalle de servicio...');
        cargarDetalleServicio();
    }
    
    // Filtros
    $('[data-filter]').on('click', function() {
        const filter = $(this).data('filter');
        $('[data-filter]').removeClass('active');
        $(this).addClass('active');
        filtrarServicios(filter);
    });
    
    async function cargarServicios() {
        try {
            console.log('Haciendo fetch a servicios.json...');
            const response = await fetch('data/servicios.json');
            if (!response.ok) {
                throw new Error('Error al cargar servicios.json');
            }
            const servicios = await response.json();
            console.log('Servicios cargados:', servicios);
            
            const container = $('#servicios-grid');
            container.empty(); // Limpiar el spinner
            
            if (servicios.length === 0) {
                container.html('<div class="col-12 text-center"><p>No hay servicios disponibles</p></div>');
                return;
            }
            
            servicios.forEach(servicio => {
                const card = crearCardServicio(servicio);
                container.append(card);
            });
            
        } catch (error) {
            console.error('Error al cargar servicios:', error);
            $('#servicios-grid').html(`
                <div class="col-12 text-center">
                    <div class="alert alert-danger">
                        <h4>Error al cargar servicios</h4>
                        <p>${error.message}</p>
                        <button class="btn btn-primary mt-2" onclick="location.reload()">Reintentar</button>
                    </div>
                </div>
            `);
        }
    }
    
    function crearCardServicio(servicio) {
        const promoBadge = servicio.enPromocion ? 
            '<span class="badge bg-warning position-absolute top-0 end-0 m-2">PROMOCIÓN</span>' : '';
        
        return `
            <div class="col-md-6 col-lg-4 mb-4 servicio-item" data-promocion="${servicio.enPromocion}">
                <div class="card servicio-card h-100 position-relative">
                    ${promoBadge}
                    <img src="${servicio.imagen}" class="card-img-top" alt="${servicio.nombre}" style="height: 200px; object-fit: cover;">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${servicio.nombre}</h5>
                        <p class="card-text flex-grow-1">${servicio.descripcion.substring(0, 100)}...</p>
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="h5 text-primary mb-0">$${servicio.precio.toLocaleString()}</span>
                                <span class="badge bg-secondary">Disponibles: ${servicio.cantidad}</span>
                            </div>
                            <a href="detalle-servicio.html?id=${servicio.id}" class="btn btn-primary w-100 mt-2">Ver Detalles</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    function filtrarServicios(filter) {
        if (filter === 'all') {
            $('.servicio-item').show();
        } else if (filter === 'promocion') {
            $('.servicio-item').hide();
            $('.servicio-item[data-promocion="true"]').show();
        }
    }
    
    async function cargarDetalleServicio() {
        const urlParams = new URLSearchParams(window.location.search);
        const servicioId = urlParams.get('id');
        
        console.log('ID del servicio:', servicioId);
        
        if (!servicioId) {
            console.log('No se encontró ID, redirigiendo...');
            window.location.href = 'servicios.html';
            return;
        }
        
        try {
            const response = await fetch('data/servicios.json');
            if (!response.ok) {
                throw new Error('Error al cargar servicios.json');
            }
            const servicios = await response.json();
            const servicio = servicios.find(s => s.id == servicioId);
            
            console.log('Servicio encontrado:', servicio);
            
            if (!servicio) {
                console.log('Servicio no encontrado, redirigiendo...');
                window.location.href = 'servicios.html';
                return;
            }
            
            mostrarDetalleServicio(servicio);
        } catch (error) {
            console.error('Error al cargar detalle:', error);
            $('#detalle-container').html(`
                <div class="col-12 text-center">
                    <div class="alert alert-danger">
                        <h4>Error al cargar el servicio</h4>
                        <p>${error.message}</p>
                        <a href="servicios.html" class="btn btn-primary">Volver a Servicios</a>
                    </div>
                </div>
            `);
        }
    }
    
    function mostrarDetalleServicio(servicio) {
        const container = $('#detalle-container');
        const promoBadge = servicio.enPromocion ? 
            '<span class="badge bg-warning fs-6 mb-3">EN PROMOCIÓN</span>' : '';
        
        container.html(`
            <div class="col-md-6 mb-4">
                <img src="${servicio.imagen}" class="img-fluid rounded shadow" alt="${servicio.nombre}" style="max-height: 500px; width: 100%; object-fit: cover;">
            </div>
            <div class="col-md-6 mb-4">
                <nav aria-label="breadcrumb">
                    <ol class="breadcrumb">
                        <li class="breadcrumb-item"><a href="index.html">Inicio</a></li>
                        <li class="breadcrumb-item"><a href="servicios.html">Servicios</a></li>
                        <li class="breadcrumb-item active">${servicio.nombre}</li>
                    </ol>
                </nav>
                
                ${promoBadge}
                <h1 class="display-5 mb-3">${servicio.nombre}</h1>
                <p class="lead mb-4">${servicio.descripcion}</p>
                
                <div class="row mb-4">
                    <div class="col-6">
                        <h3 class="text-primary">$${servicio.precio.toLocaleString()}</h3>
                        <p class="text-muted">Precio</p>
                    </div>
                    <div class="col-6">
                        <h3>${servicio.cantidad}</h3>
                        <p class="text-muted">Disponibles</p>
                    </div>
                </div>
                
                <div class="d-grid gap-2 d-md-flex mb-4">
                    <button class="btn btn-primary btn-lg flex-fill">
                        <i class="fas fa-shopping-cart me-2"></i>Solicitar Servicio
                    </button>
                    <a href="servicios.html" class="btn btn-outline-secondary btn-lg">
                        <i class="fas fa-arrow-left me-2"></i>Volver
                    </a>
                </div>
                
                <div class="mt-4">
                    <h5>Características del Servicio</h5>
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
    }
});