// js/admin.js

const API_URL = 'http://localhost:8080';

document.addEventListener('DOMContentLoaded', function() {
    const userRole = localStorage.getItem('userRole');
    const userName = localStorage.getItem('userName');

    if (!userName || !userRole || userRole !== 'admin') {
        alert('Acceso no autorizado');
        window.location.href = '/index.html';
        return;
    }

    document.getElementById('userName').textContent = '👋 Hola, ' + userName;

    loadAllUsers();
    loadAllRentals();
    loadAllPublications();
    loadAllRequests();
    loadSummary();
    setupRentalForm();
});

async function loadAllUsers() {
    try {
        const response = await fetch(`${API_URL}/api/user`);
        if (response.ok) {
            const users = await response.json();
            displayUsers(users);
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('usersContainer').innerHTML = '<p>Error al cargar usuarios</p>';
    }
}

function displayUsers(users) {
    const container = document.getElementById('usersContainer');
    
    if (!users || users.length === 0) {
        container.innerHTML = '<p>No hay usuarios registrados</p>';
        return;
    }

    container.innerHTML = users.map(user => `
        <div class="card">
            <h3>${user.user_name || 'Sin nombre'}</h3>
            <p><strong>📧 Email:</strong> ${user.email || user.user_email || 'No disponible'}</p>
            <p><strong>👤 Rol:</strong> ${user.user_rol || 'Sin rol'}</p>
            <p><strong>🆔 ID:</strong> ${user.user_id || user.id}</p>
            <div class="card-actions">
                <button class="btn-danger" onclick="deleteUser(${user.user_id || user.id})">🗑️ Eliminar</button>
            </div>
        </div>
    `).join('');
}

async function searchUsers() {
    const searchTerm = document.getElementById('searchUser').value.trim().toLowerCase();
    const rolFilter = document.getElementById('searchRol').value;

    try {
        const response = await fetch(`${API_URL}/api/user`);
        if (response.ok) {
            let users = await response.json();
            
            if (searchTerm) {
                users = users.filter(u => 
                    (u.user_name && u.user_name.toLowerCase().includes(searchTerm)) ||
                    (u.user_email && u.user_email.toLowerCase().includes(searchTerm))
                );
            }
            
            if (rolFilter) {
                users = users.filter(u => u.user_rol === rolFilter);
            }
            
            displayUsers(users);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al buscar usuarios');
    }
}

async function deleteUser(userId) {
    if (!confirm('¿Seguro que quieres eliminar este usuario?')) return;

    try {
        const response = await fetch(`${API_URL}/api/user/delete/${userId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Usuario eliminado');
            loadAllUsers();
            loadSummary();
        } else {
            alert('Error al eliminar usuario');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

function setupRentalForm() {
    const rentalForm = document.getElementById('rentalForm');
    if (rentalForm) {
        rentalForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            await saveRental();
        });
    }
}

async function loadAllRentals() {
    try {
        const response = await fetch(`${API_URL}/api/rental`);
        if (response.ok) {
            const rentals = await response.json();
            displayRentals(rentals);
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('rentalsContainer').innerHTML = '<p>Error al cargar alquileres</p>';
    }
}

function displayRentals(rentals) {
    const container = document.getElementById('rentalsContainer');
    
    if (!rentals || rentals.length === 0) {
        container.innerHTML = '<p>No hay alquileres registrados</p>';
        return;
    }

    container.innerHTML = rentals.map(rental => `
        <div class="card">
            <h3>${rental.rental_name || 'Sin nombre'}</h3>
            <p><strong>📍 Ubicación:</strong> ${rental.rental_location || 'No especificada'}</p>
            <p><strong>👥 Capacidad:</strong> ${rental.rental_capacity || 0} personas</p>
            <p><strong>💰 Precio:</strong> $${rental.rental_price || 0}</p>
            <p><strong>📝 Detalles:</strong> ${rental.rental_details || 'Sin detalles'}</p>
            <div class="card-actions">
                <button class="btn-danger" onclick="deleteRental(${rental.rental_id})">🗑️ Eliminar</button>
            </div>
        </div>
    `).join('');
}

async function saveRental() {
    const name = document.getElementById('rentalName').value.trim();
    const location = document.getElementById('rentalLocation').value.trim();
    const capacity = parseInt(document.getElementById('rentalCapacity').value);
    const price = parseFloat(document.getElementById('rentalPrice').value);
    const details = document.getElementById('rentalDetails').value.trim();

    if (!name || !location || !capacity || !price) {
        alert('Por favor, completa todos los campos obligatorios');
        return;
    }

    const rentalData = {
        name: name,
        location: location,
        capacity: capacity,
        price: price,
        details: details || 'Sin detalles adicionales',
        owner: { id: 1 } // Admin como owner por defecto
    };

    try {
        const response = await fetch(`${API_URL}/api/rental/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(rentalData)
        });

        if (response.status === 201) {
            alert('✅ Alquiler creado exitosamente');
            document.getElementById('rentalForm').reset();
            loadAllRentals();
            loadSummary();
        } else {
            const error = await response.text();
            alert('Error al crear: ' + error);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function searchRentals() {
    const searchTerm = document.getElementById('searchRental').value.trim().toLowerCase();
    const priceMax = document.getElementById('searchPriceMax').value;

    try {
        const response = await fetch(`${API_URL}/api/rental`);
        if (response.ok) {
            let rentals = await response.json();
            
            if (searchTerm) {
                rentals = rentals.filter(r => 
                    (r.rental_name && r.rental_name.toLowerCase().includes(searchTerm)) ||
                    (r.rental_location && r.rental_location.toLowerCase().includes(searchTerm))
                );
            }
            
            if (priceMax) {
                rentals = rentals.filter(r => r.rental_price <= parseFloat(priceMax));
            }
            
            displayRentals(rentals);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al buscar alquileres');
    }
}

async function deleteRental(rentalId) {
    if (!confirm('¿Seguro que quieres eliminar este alquiler?')) return;

    try {
        const response = await fetch(`${API_URL}/api/rental/delete/${rentalId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Alquiler eliminado');
            loadAllRentals();
            loadSummary();
        } else {
            alert('Error al eliminar alquiler');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function loadAllPublications() {
    try {
        const response = await fetch(`${API_URL}/api/publication`);
        if (response.ok) {
            const publications = await response.json();
            displayPublications(publications);
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('publicationsContainer').innerHTML = '<p>Error al cargar publicaciones</p>';
    }
}

function displayPublications(publications) {
    const container = document.getElementById('publicationsContainer');
    
    if (!publications || publications.length === 0) {
        container.innerHTML = '<p>No hay publicaciones registradas</p>';
        return;
    }

    container.innerHTML = publications.map(pub => `
        <div class="card">
            <h3>📢 Publicación #${pub.publication_id || pub.id}</h3>
            <p><strong>📅 Fecha:</strong> ${pub.publication_publicationDate || 'No especificada'}</p>
            <p><strong>👤 Publicador ID:</strong> ${pub.publication_publisher_id || 'N/A'}</p>
            <p><strong>🏠 Alquiler ID:</strong> ${pub.publication_rental_id || 'N/A'}</p>
            <div class="card-actions">
                <button class="btn-danger" onclick="deletePublication(${pub.publication_id || pub.id})">🗑️ Eliminar</button>
            </div>
        </div>
    `).join('');
}

async function searchPublications() {
    const date = document.getElementById('searchDate').value;
    const publisher = document.getElementById('searchPublisher').value.trim().toLowerCase();

    try {
        const response = await fetch(`${API_URL}/api/publication`);
        if (response.ok) {
            let publications = await response.json();
            
            if (date) {
                publications = publications.filter(p => 
                    p.publication_publicationDate === date
                );
            }
            
            if (publisher) {
                publications = publications.filter(p => 
                    p.publication_publisher_id && 
                    p.publication_publisher_id.toString().includes(publisher)
                );
            }
            
            displayPublications(publications);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al buscar publicaciones');
    }
}

async function deletePublication(publicationId) {
    if (!confirm('¿Seguro que quieres eliminar esta publicación?')) return;

    try {
        const response = await fetch(`${API_URL}/api/publication/delete/${publicationId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Publicación eliminada');
            loadAllPublications();
            loadSummary();
        } else {
            alert('Error al eliminar publicación');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function loadAllRequests() {
    try {
        const response = await fetch(`${API_URL}/api/request`);
        if (response.ok) {
            const requests = await response.json();
            displayRequests(requests);
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('requestsContainer').innerHTML = '<p>Error al cargar solicitudes</p>';
    }
}

function displayRequests(requests) {
    const container = document.getElementById('requestsContainer');
    
    if (!requests || requests.length === 0) {
        container.innerHTML = '<p>No hay solicitudes registradas</p>';
        return;
    }

    container.innerHTML = requests.map(req => `
        <div class="card">
            <h3>📬 Solicitud #${req.request_id || req.id}</h3>
            <p><strong>📅 Inicio:</strong> ${req.request_startDate || 'No especificada'}</p>
            <p><strong>📅 Fin:</strong> ${req.request_endDate || 'No especificada'}</p>
            <p><strong>👤 Solicitante:</strong> ${req.request_applicant_name || 'ID: ' + req.request_applicant_id || 'N/A'}</p>
            <p><strong>🏠 Alquiler:</strong> ${req.request_rental_name || 'ID: ' + req.request_rental_id || 'N/A'}</p>
            <p><strong>📌 Estado:</strong> <span style="color: #f39c12;">${req.request_status || 'Pendiente'}</span></p>
            <div class="card-actions">
                <button class="btn-danger" onclick="deleteRequest(${req.request_id || req.id})">🗑️ Eliminar</button>
            </div>
        </div>
    `).join('');
}

async function filterRequests() {
    const startDate = document.getElementById('filterDateStart').value;
    const endDate = document.getElementById('filterDateEnd').value;
    const status = document.getElementById('filterStatus').value;

    try {
        const response = await fetch(`${API_URL}/api/request`);
        if (response.ok) {
            let requests = await response.json();
            
            if (startDate) {
                requests = requests.filter(r => r.request_startDate >= startDate);
            }
            
            if (endDate) {
                requests = requests.filter(r => r.request_endDate <= endDate);
            }
            
            if (status) {
                requests = requests.filter(r => r.request_status === status);
            }
            
            displayRequests(requests);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al filtrar solicitudes');
    }
}

async function deleteRequest(requestId) {
    if (!confirm('¿Seguro que quieres eliminar esta solicitud?')) return;

    try {
        const response = await fetch(`${API_URL}/api/request/delete/${requestId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Solicitud eliminada');
            loadAllRequests();
            loadSummary();
        } else {
            alert('Error al eliminar solicitud');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function loadSummary() {
    try {
        const usersRes = await fetch(`${API_URL}/api/user`);
        const users = await usersRes.json();
        document.getElementById('totalUsers').textContent = users ? users.length : 0;

        const rentalsRes = await fetch(`${API_URL}/api/rental`);
        const rentals = await rentalsRes.json();
        document.getElementById('totalRentals').textContent = rentals ? rentals.length : 0;

        const pubsRes = await fetch(`${API_URL}/api/publication`);
        const pubs = await pubsRes.json();
        document.getElementById('totalPublications').textContent = pubs ? pubs.length : 0;

        const reqsRes = await fetch(`${API_URL}/api/request`);
        const reqs = await reqsRes.json();
        document.getElementById('totalRequests').textContent = reqs ? reqs.length : 0;

    } catch (error) {
        console.error('Error:', error);
    }
}

function logout() {
    if (confirm('¿Seguro que quieres cerrar sesión?')) {
        localStorage.clear();
        window.location.href = '/index.html';
    }
}