// js/dashboardRegister.js

document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById("registerForm");

    registerForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const rol = document.getElementById('rol').value;

        if (name === '' || email === '' || password === '' || rol === '') {
            alert("Todos los campos son obligatorios");
            return;
        }

        if (name.length < 3) {
            alert("El nombre debe tener al menos 3 caracteres");
            return;
        }

        if (password.length < 6) {
            alert("La contraseña debe tener al menos 6 caracteres");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert("Por favor, ingresa un correo electrónico válido");
            return;
        }

        const registerButton = document.getElementById('register-bottom');
        const originalText = registerButton.textContent;
        registerButton.textContent = 'Registrando...';
        registerButton.disabled = true;

        try {
            const API_URL = 'http://localhost:8080';

            const userData = {
                name: name,
                email: email,
                password: password,
                rol: rol
            };

            const response = await fetch(`${API_URL}/api/user/save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            if (response.status === 201) {
                alert('¡Registro exitoso! Ahora puedes iniciar sesión.');
                registerForm.reset();
                window.location.href = '/index.html';
            } else if (response.status === 409) {
                alert('El email ya está registrado');
                document.getElementById('email').focus();
            } else {
                const errorData = await response.text();
                alert('Error al registrar: ' + errorData);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error al conectar con el servidor');
        } finally {
            registerButton.textContent = originalText;
            registerButton.disabled = false;
        }
    });
});