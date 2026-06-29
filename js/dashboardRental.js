// js/dashboardRental.js

const API_URL = 'http://localhost:8080';

document.addEventListener('DOMContentLoaded', function() {
    const userName = localStorage.getItem('userName');
    const userRole = localStorage.getItem('userRole');

    if (!userName || !userRole) {
        alert('Debes iniciar sesión');
        window.location.href = '/index.html';
        return;
    }

    document.getElementById('userName').textContent = '👋 Hola, ' + userName;
    document.getElementById('userRol').textContent = '📌 ' + userRole.toUpperCase();

    const urlParams = new URLSearchParams(window.location.search);
    const rentalId = urlParams.get('id');
    
    if (!rentalId) {
        alert('No se especificó el alquiler');
        window.location.href = 'dashboardUser.html';
        return;
    }

    loadRentalDetails(rentalId);

    if (userRole === 'rentador') {
        document.getElementById('renterActions').style.display = 'block';
        document.getElementById('ownerActions').style.display = 'none';
    } else if (userRole === 'propietario') {
        document.getElementById('renterActions').style.display = 'none';
        document.getElementById('ownerActions').style.display = 'block';
    }
});

async function loadRentalDetails(rentalId) {
    try {
        const response = await fetch(`${API_URL}/api/rental/${rentalId}`);
        if (response.ok) {
            const rental = await response.json();
            displayRentalDetails(rental);
        } else {
            alert('Error al cargar los detalles del alquiler');
            window.location.href = 'dashboardUser.html';
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión');
        window.location.href = 'dashboardUser.html';
    }
}

function displayRentalDetails(rental) {
    document.getElementById('rentalNameDisplay').textContent = rental.rental_name || 'Sin nombre';
    document.getElementById('rentalLocationDisplay').textContent = rental.rental_location || 'No especificada';
    document.getElementById('rentalCapacityDisplay').textContent = rental.rental_capacity || 0;
    document.getElementById('rentalPriceDisplay').textContent = rental.rental_price || 0;
    document.getElementById('rentalDetailsDisplay').textContent = rental.rental_details || 'Sin detalles';
}

async function requestRental() {
    const urlParams = new URLSearchParams(window.location.search);
    const rentalId = urlParams.get('id');
    const userId = localStorage.getItem('userId');

    if (!userId) {
        alert('Error: Usuario no identificado');
        return;
    }

    const startDate = prompt('📅 Fecha de inicio (YYYY-MM-DD):');
    if (!startDate) return;
    
    const endDate = prompt('📅 Fecha de fin (YYYY-MM-DD):');
    if (!endDate) return;

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
        alert('Formato de fecha incorrecto. Usa YYYY-MM-DD');
        return;
    }

    const requestData = {
        startDate: startDate,
        endDate: endDate,
        applicant: { id: parseInt(userId) },
        rental: { id: parseInt(rentalId) }
    };

    try {
        const response = await fetch(`${API_URL}/api/request/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });

        if (response.status === 201) {
            alert('✅ Solicitud enviada exitosamente');
        } else {
            const error = await response.text();
            alert('Error al enviar solicitud: ' + error);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function editRental() {
    const urlParams = new URLSearchParams(window.location.search);
    const rentalId = urlParams.get('id');

    const name = prompt('Nombre de la vivienda:', document.getElementById('rentalNameDisplay').textContent);
    if (name === null) return;
    
    const location = prompt('Ubicación:', document.getElementById('rentalLocationDisplay').textContent);
    if (location === null) return;
    
    const capacity = prompt('Capacidad (personas):', document.getElementById('rentalCapacityDisplay').textContent);
    if (capacity === null) return;
    
    const price = prompt('Precio por mes ($):', document.getElementById('rentalPriceDisplay').textContent);
    if (price === null) return;

    const ownerId = localStorage.getItem('userId');

    const rentalData = {
        name: name.trim(),
        location: location.trim(),
        capacity: parseInt(capacity),
        price: parseFloat(price),
        details: prompt('Detalles:', document.getElementById('rentalDetailsDisplay').textContent) || 'Sin detalles',
        owner: { id: parseInt(ownerId) }
    };

    try {
        const response = await fetch(`${API_URL}/api/rental/update/${rentalId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(rentalData)
        });

        if (response.ok) {
            alert('✅ Alquiler actualizado');
            loadRentalDetails(rentalId);
        } else {
            alert('Error al actualizar alquiler');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function deleteRental() {
    const urlParams = new URLSearchParams(window.location.search);
    const rentalId = urlParams.get('id');

    if (!confirm('¿Seguro que quieres eliminar este alquiler?')) return;

    try {
        const response = await fetch(`${API_URL}/api/rental/delete/${rentalId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Alquiler eliminado');
            window.location.href = 'dashboardUser.html';
        } else {
            alert('Error al eliminar alquiler');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

function goBack() {
    window.history.back();
}

function logout() {
    if (confirm('¿Seguro que quieres cerrar sesión?')) {
        localStorage.clear();
        window.location.href = '/index.html';
    }
}