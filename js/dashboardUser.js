// js/dashboardUser.js

const API_URL = 'http://localhost:8080';

document.addEventListener('DOMContentLoaded', function() {
    const userName = localStorage.getItem('userName');
    const userRole = localStorage.getItem('userRole');

    if (!userName || !userRole) {
        alert('Debes iniciar sesión');
        window.location.href = '/index.html';
        return;
    }

    const nameElement = document.getElementById('userName');
    const rolElement = document.getElementById('userRol');
    
    if (nameElement) nameElement.textContent = '👋 Hola, ' + userName;
    if (rolElement) rolElement.textContent = '📌 ' + userRole.toUpperCase();

    if (userRole === 'rentador') {
        const renterSection = document.getElementById('renterSection');
        const ownerSection = document.getElementById('ownerSection');
        if (renterSection) renterSection.style.display = 'block';
        if (ownerSection) ownerSection.style.display = 'none';
        loadAllRentals();
        loadMyRequests();
    } else if (userRole === 'propietario') {
        const renterSection = document.getElementById('renterSection');
        const ownerSection = document.getElementById('ownerSection');
        if (renterSection) renterSection.style.display = 'none';
        if (ownerSection) ownerSection.style.display = 'block';
        loadMyRentals();
        setupPublishForm();
    } else {
        alert('Rol no reconocido: ' + userRole);
        window.location.href = '/index.html';
    }
});

async function loadAllRentals() {
    try {
        const response = await fetch(`${API_URL}/api/rental`);
        if (response.ok) {
            const rentals = await response.json();
            displayRentals(rentals);
        } else {
            const container = document.getElementById('rentalsContainer');
            if (container) container.innerHTML = '<p>Error al cargar alquileres</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        const container = document.getElementById('rentalsContainer');
        if (container) container.innerHTML = '<p>Error de conexión</p>';
    }
}

function displayRentals(rentals) {
    const container = document.getElementById('rentalsContainer');
    if (!container) return;
    
    if (!rentals || rentals.length === 0) {
        container.innerHTML = '<p>No hay alquileres disponibles</p>';
        return;
    }

    container.innerHTML = rentals.map(rental => `
        <div class="card">
            <h3>${rental.rental_name || 'Sin nombre'}</h3>
            <p><strong>📍 Ubicación:</strong> ${rental.rental_location || 'No especificada'}</p>
            <p><strong>👥 Capacidad:</strong> ${rental.rental_capacity || 0} personas</p>
            <p><strong>💰 Precio por mes:</strong> $${rental.rental_price || 0}</p>
            <p><strong>📝 Detalles:</strong> ${rental.rental_details || 'Sin detalles'}</p>
            <div class="card-actions">
                <button class="btn-primary" onclick="viewRentalDetail(${rental.rental_id})">📋 Ver detalles</button>
                <button class="btn-success" onclick="sendRequest(${rental.rental_id})">📩 Solicitar</button>
            </div>
        </div>
    `).join('');
}

async function searchRentals() {
    const location = document.getElementById('searchLocation');
    const price = document.getElementById('searchPrice');
    const capacity = document.getElementById('searchCapacity');
    
    const locationValue = location ? location.value.trim().toLowerCase() : '';
    const priceValue = price ? price.value : '';
    const capacityValue = capacity ? capacity.value : '';

    try {
        const response = await fetch(`${API_URL}/api/rental`);
        if (response.ok) {
            let rentals = await response.json();
            
            if (locationValue) {
                rentals = rentals.filter(r => 
                    r.rental_location && r.rental_location.toLowerCase().includes(locationValue)
                );
            }
            
            if (priceValue) {
                rentals = rentals.filter(r => r.rental_price <= parseFloat(priceValue));
            }
            
            if (capacityValue) {
                rentals = rentals.filter(r => r.rental_capacity >= parseInt(capacityValue));
            }
            
            displayRentals(rentals);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al buscar alquileres');
    }
}

function viewRentalDetail(rentalId) {
    window.location.href = `dashboardRental.html?id=${rentalId}`;
}

async function sendRequest(rentalId) {
    if (!confirm('¿Quieres solicitar este alquiler?')) return;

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
        rental: { id: rentalId }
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
            loadMyRequests();
        } else {
            const errorText = await response.text();
            alert('Error al enviar solicitud: ' + errorText);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function loadMyRequests() {
    try {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            const container = document.getElementById('requestsContainer');
            if (container) container.innerHTML = '<p>Error: Usuario no identificado</p>';
            return;
        }

        const response = await fetch(`${API_URL}/api/request/applicant/${userId}`);
        
        if (response.status === 204) {
            const container = document.getElementById('requestsContainer');
            if (container) container.innerHTML = '<p>No has enviado solicitudes</p>';
            return;
        }

        if (response.ok) {
            const requests = await response.json();
            displayMyRequests(requests);
        } else {
            const container = document.getElementById('requestsContainer');
            if (container) container.innerHTML = '<p>Error al cargar solicitudes</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        const container = document.getElementById('requestsContainer');
        if (container) container.innerHTML = '<p>Error al cargar solicitudes</p>';
    }
}

function displayMyRequests(requests) {
    const container = document.getElementById('requestsContainer');
    if (!container) return;
    
    if (!requests || requests.length === 0) {
        container.innerHTML = '<p>No has enviado solicitudes</p>';
        return;
    }

    container.innerHTML = requests.map(req => `
        <div class="card">
            <h3>📬 Solicitud #${req.request_id || req.id}</h3>
            <p><strong>📅 Inicio:</strong> ${req.request_startDate || 'No especificada'}</p>
            <p><strong>📅 Fin:</strong> ${req.request_endDate || 'No especificada'}</p>
            <p><strong>🏠 Alquiler:</strong> ${req.request_rental_name || 'ID: ' + req.request_rental_id || 'N/A'}</p>
            <p><strong>📌 Estado:</strong> <span style="color: #f39c12;">${req.request_status || 'Pendiente'}</span></p>
        </div>
    `).join('');
}

function setupPublishForm() {
    const publishForm = document.getElementById('publishForm');
    if (publishForm) {
        publishForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            await publishRental();
        });
    }
}

async function publishRental() {
    const nameInput = document.getElementById('rentalName');
    const locationInput = document.getElementById('rentalLocation');
    const capacityInput = document.getElementById('rentalCapacity');
    const priceInput = document.getElementById('rentalPrice');
    const detailsInput = document.getElementById('rentalDetails');

    if (!nameInput || !locationInput || !capacityInput || !priceInput) {
        alert('Error: El formulario está incompleto');
        return;
    }

    const name = nameInput.value.trim();
    const location = locationInput.value.trim();
    const capacity = parseInt(capacityInput.value);
    const price = parseFloat(priceInput.value);
    const details = detailsInput ? detailsInput.value.trim() : '';

    if (!name || !location || !capacity || !price) {
        alert('Por favor, completa todos los campos obligatorios');
        return;
    }

    const ownerId = localStorage.getItem('userId');
    if (!ownerId) {
        alert('Error: Usuario no identificado');
        return;
    }

    const rentalData = {
        name: name,
        location: location,
        capacity: capacity,
        price: price,
        details: details || 'Sin detalles adicionales',
        owner: { id: parseInt(ownerId) }
    };

    try {
        const rentalResponse = await fetch(`${API_URL}/api/rental/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(rentalData)
        });

        if (rentalResponse.status === 201) {
            const rental = await rentalResponse.json();
            
            const today = new Date().toISOString().split('T')[0];
            const publicationData = {
                publicationDate: today,
                publisher: { id: parseInt(ownerId) },
                rental: { id: rental.rental_id },
                request: null
            };

            const pubResponse = await fetch(`${API_URL}/api/publication/save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(publicationData)
            });

            if (pubResponse.status === 201) {
                alert('✅ Vivienda publicada exitosamente');
                const form = document.getElementById('publishForm');
                if (form) form.reset();
                loadMyRentals();
            } else {
                const errorText = await pubResponse.text();
                alert('Error al publicar: ' + errorText);
            }
        } else if (rentalResponse.status === 409) {
            const errorText = await rentalResponse.text();
            alert(errorText);
        } else {
            const errorText = await rentalResponse.text();
            alert('Error al publicar: ' + errorText);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function loadMyRentals() {
    try {
        const ownerId = localStorage.getItem('userId');
        if (!ownerId) {
            const container = document.getElementById('myRentalsContainer');
            if (container) container.innerHTML = '<p>Error: Usuario no identificado</p>';
            return;
        }

        const response = await fetch(`${API_URL}/api/rental/owner/${ownerId}`);
        
        if (response.status === 204) {
            const container = document.getElementById('myRentalsContainer');
            if (container) container.innerHTML = '<p>No tienes publicaciones</p>';
            return;
        }

        if (response.ok) {
            const rentals = await response.json();
            displayMyRentals(rentals);
        } else {
            const container = document.getElementById('myRentalsContainer');
            if (container) container.innerHTML = '<p>Error al cargar publicaciones</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        const container = document.getElementById('myRentalsContainer');
        if (container) container.innerHTML = '<p>Error al cargar publicaciones</p>';
    }
}

function displayMyRentals(rentals) {
    const container = document.getElementById('myRentalsContainer');
    if (!container) return;
    
    if (!rentals || rentals.length === 0) {
        container.innerHTML = '<p>No tienes publicaciones</p>';
        return;
    }

    container.innerHTML = rentals.map(rental => `
        <div class="card">
            <h3>${rental.rental_name || 'Sin nombre'}</h3>
            <p><strong>📍 Ubicación:</strong> ${rental.rental_location || 'No especificada'}</p>
            <p><strong>👥 Capacidad:</strong> ${rental.rental_capacity || 0} personas</p>
            <p><strong>💰 Precio por mes:</strong> $${rental.rental_price || 0}</p>
            <p><strong>📝 Detalles:</strong> ${rental.rental_details || 'Sin detalles'}</p>
            <div class="card-actions">
                <button class="btn-warning" onclick="editMyRental(${rental.rental_id})">✏️ Editar</button>
                <button class="btn-danger" onclick="deleteMyRental(${rental.rental_id})">🗑️ Eliminar</button>
            </div>
        </div>
    `).join('');
}

async function deleteMyRental(rentalId) {
    if (!confirm('¿Seguro que quieres eliminar esta publicación?')) return;

    try {
        const response = await fetch(`${API_URL}/api/rental/delete/${rentalId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('✅ Publicación eliminada');
            loadMyRentals();
        } else {
            const errorText = await response.text();
            alert('Error al eliminar: ' + errorText);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function editMyRental(rentalId) {
    try {
        const response = await fetch(`${API_URL}/api/rental/${rentalId}`);
        if (!response.ok) {
            alert('Error al cargar los datos del alquiler');
            return;
        }
        
        const rental = await response.json();
        
        const name = prompt('Nombre de la vivienda:', rental.rental_name);
        if (name === null) return;
        
        const location = prompt('Ubicación:', rental.rental_location);
        if (location === null) return;
        
        const capacity = prompt('Capacidad (personas):', rental.rental_capacity);
        if (capacity === null) return;
        
        const price = prompt('Precio por mes ($):', rental.rental_price);
        if (price === null) return;
        
        const details = prompt('Detalles:', rental.rental_details || '');
        if (details === null) return;
        
        const ownerId = localStorage.getItem('userId');
        
        const updatedRental = {
            name: name.trim(),
            location: location.trim(),
            capacity: parseInt(capacity),
            price: parseFloat(price),
            details: details.trim() || 'Sin detalles adicionales',
            owner: { id: parseInt(ownerId) }
        };
        
        const updateResponse = await fetch(`${API_URL}/api/rental/update/${rentalId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedRental)
        });
        
        if (updateResponse.ok) {
            alert('✅ Publicación actualizada');
            loadMyRentals();
        } else {
            const errorText = await updateResponse.text();
            alert('Error al actualizar: ' + errorText);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

function logout() {
    if (confirm('¿Seguro que quieres cerrar sesión?')) {
        localStorage.clear();
        window.location.href = '/index.html';
    }
}