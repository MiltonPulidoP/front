$(document).ready(function() {
    // Resaltar enlace activo en navbar
    $('.nav-link').on('click', function() {
        $('.nav-link').removeClass('active');
        $(this).addClass('active');
    });
    
    // Smooth scroll para enlaces internos
    $('a[href^="#"]').on('click', function(e) {
        e.preventDefault();
        const target = $(this.getAttribute('href'));
        if (target.length) {
            $('html, body').animate({
                scrollTop: target.offset().top - 70
            }, 1000);
        }
    });
    
    // Funcionalidad del login
    $('#loginForm').on('submit', function(e) {
        e.preventDefault();
        
        const usuario = $('#usuario').val();
        const password = $('#password').val();
        
        // Validación básica
        if (!usuario || !password) {
            mostrarError('Por favor complete todos los campos');
            return;
        }
        
        // Verificar credenciales
        $.getJSON('data/usuarios.json', function(usuarios) {
            const usuarioValido = usuarios.find(u => u.usuario === usuario && u.password === password);
            
            if (usuarioValido) {
                // Guardar sesión (simulado)
                sessionStorage.setItem('admin', 'true');
                sessionStorage.setItem('usuario', usuario);
                window.location.href = 'admin.html';
            } else {
                mostrarError('Usuario o contraseña incorrectos');
            }
        }).fail(function() {
            mostrarError('Error al cargar los datos de usuarios');
        });
    });
    
    // Toggle visibilidad de contraseña
    $('#togglePassword').on('click', function() {
        const passwordInput = $('#password');
        const type = passwordInput.attr('type') === 'password' ? 'text' : 'password';
        passwordInput.attr('type', type);
        $(this).find('i').toggleClass('fa-eye fa-eye-slash');
    });
    
    function mostrarError(mensaje) {
        $('#error-message').text(mensaje).removeClass('d-none');
    }
    
    // Verificar si ya está autenticado
    if (window.location.pathname.includes('admin.html') && !sessionStorage.getItem('admin')) {
        window.location.href = 'login.html';
    }
});