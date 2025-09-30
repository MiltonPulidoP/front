$(document).ready(function() {
    // Verificar autenticación
    if (!sessionStorage.getItem('admin')) {
        window.location.href = 'login.html';
        return;
    }
    
    // Mostrar nombre de usuario
    const usuario = sessionStorage.getItem('usuario') || 'Administrador';
    $('#nombre-usuario').text(usuario);
    
    // Cargar servicios en la tabla
    cargarServiciosAdmin();
    
    // Configurar formulario
    $('#form-servicio').on('submit', function(e) {
        e.preventDefault();
        guardarServicio();
    });
    
    // Cerrar sesión
    $('#btn-cerrar-sesion').on('click', function() {
        sessionStorage.clear();
        window.location.href = 'login.html';
    });
    
    // Modal para agregar servicio
    $('#btn-agregar').on('click', function() {
        $('#modal-titulo').text('Agregar Nuevo Servicio');
        $('#form-servicio')[0].reset();
        $('#form-servicio').data('editando', false);
    });
    
    async function cargarServiciosAdmin() {
        try {
            const response = await fetch('data/servicios.json');
            const servicios = await response.json();
            const tablaBody = $('#tabla-body');
            
            tablaBody.empty();
            
            servicios.forEach(servicio => {
                const fila = crearFilaServicio(servicio);
                tablaBody.append(fila);
            });
        } catch (error) {
            console.error('Error al cargar servicios:', error);
        }
    }
    
    function crearFilaServicio(servicio) {
        const promoIcon = servicio.enPromocion ? 
            '<i class="fas fa-star text-warning"></i>' : 
            '<i class="far fa-star text-muted"></i>';
        
        return `
            <tr>
                <td>${servicio.id}</td>
                <td>
                    <img src="${servicio.imagen}" alt="${servicio.nombre}" style="width: 50px; height: 50px; object-fit: cover;">
                </td>
                <td>${servicio.nombre}</td>
                <td>$${servicio.precio.toFixed(2)}</td>
                <td>${servicio.cantidad}</td>
                <td>${promoIcon}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-1 btn-editar" data-id="${servicio.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger btn-eliminar" data-id="${servicio.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }
    
    // Delegación de eventos para botones dinámicos
    $(document).on('click', '.btn-editar', function() {
        const id = $(this).data('id');
        editarServicio(id);
    });
    
    $(document).on('click', '.btn-eliminar', function() {
        const id = $(this).data('id');
        eliminarServicio(id);
    });
    
    async function editarServicio(id) {
        try {
            const response = await fetch('data/servicios.json');
            const servicios = await response.json();
            const servicio = servicios.find(s => s.id == id);
            
            if (servicio) {
                $('#modal-titulo').text('Editar Servicio');
                $('#nombre').val(servicio.nombre);
                $('#precio').val(servicio.precio);
                $('#cantidad').val(servicio.cantidad);
                $('#imagen').val(servicio.imagen);
                $('#descripcion').val(servicio.descripcion);
                $('#enPromocion').prop('checked', servicio.enPromocion);
                
                $('#form-servicio').data('editando', true);
                $('#form-servicio').data('id', id);
                
                $('#modalServicio').modal('show');
            }
        } catch (error) {
            console.error('Error al cargar servicio para editar:', error);
        }
    }
    
    function eliminarServicio(id) {
        if (confirm('¿Está seguro de que desea eliminar este servicio?')) {
            // En una implementación real, aquí se haría una petición al servidor
            alert(`Servicio ${id} eliminado (simulado)`);
            cargarServiciosAdmin(); // Recargar la tabla
        }
    }
    
    function guardarServicio() {
        const editando = $('#form-servicio').data('editando');
        const id = editando ? $('#form-servicio').data('id') : Date.now();
        
        const servicio = {
            id: id,
            nombre: $('#nombre').val(),
            precio: parseFloat($('#precio').val()),
            cantidad: parseInt($('#cantidad').val()),
            imagen: $('#imagen').val(),
            descripcion: $('#descripcion').val(),
            enPromocion: $('#enPromocion').is(':checked')
        };
        
        // En una implementación real, aquí se enviaría al servidor
        console.log('Servicio guardado:', servicio);
        alert(`Servicio ${editando ? 'editado' : 'agregado'} correctamente (simulado)`);
        
        $('#modalServicio').modal('hide');
        cargarServiciosAdmin(); // Recargar la tabla
    }
});