document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById("loginForm");

    loginForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();

        if (email === '' || password === '') {
            alert("Los campos no pueden estar vacíos");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert("Por favor, ingresa un correo electrónico válido");
            return;
        }

        const loginButton = document.getElementById('login-buttom');
        const originalText = loginButton.textContent;
        loginButton.textContent = 'Iniciando sesión...';
        loginButton.disabled = true;

        try {
            const API_URL = 'http://localhost:8080';

            const response = await fetch(`${API_URL}/api/user/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                alert(errorData.error || 'Credenciales incorrectas');
                return;
            }

            const userDTO = await response.json();

            localStorage.setItem('userId', userDTO.user_id);
            localStorage.setItem('userName', userDTO.user_name);
            localStorage.setItem('userEmail', userDTO.user_email);
            localStorage.setItem('userRole', userDTO.user_rol);

            const userRole = localStorage.getItem('userRole');
            if (userRole === 'admin') {
                window.location.href = '/html/admin.html';
            } else {
                window.location.href = '/html/dashboardUser.html';
            }
        } catch (error) {
            console.error('Error de conexión:', error);
            alert('Error al conectar con el servidor');
        } finally {
            loginButton.textContent = originalText;
            loginButton.disabled = false;
        }
    });
});