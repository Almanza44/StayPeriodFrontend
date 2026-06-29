// js/dashboardPublication.js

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

    if (userRole === 'rentador') {
        document.getElementById('renterView').style.display = 'block';
        document.getElementById('ownerView').style.display = 'none';
        loadAllPublications();
    } else if (userRole === 'propietario') {
        document.getElementById('renterView').style.display = 'none';
        document.getElementById('ownerView').style.display = 'block';
        loadMyPublications();
        loadRentalsForSelect();
    } else {
        alert('Rol no reconocido: ' + userRole);
        window.location.href = '/index.html';
    }
});

async function loadAllPublications() {
    try {
        const response = await fetch(`${API_URL}/api/publication`);
        if (response.ok) {
            const publications = await response.json();
            displayPublications(publications);
        } else {
            document.getElementById('publicationsContainer').innerHTML = '<p>Error al cargar publicaciones</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('publicationsContainer').innerHTML = '<p>Error de conexión</p>';
    }
}

function displayPublications(publications) {
    const container = document.getElementById('publicationsContainer');
    
    if (!publications || publications.length === 0) {
        container.innerHTML = '<p>No hay publicaciones disponibles</p>';
        return;
    }

    container.innerHTML = publications.map(pub => `
        <div class="card">
            <h3>📢 Publicación #${pub.publication_id || pub.id}</h3>
            <p><strong>📅 Fecha:</strong> ${pub.publication_publicationDate || 'No especificada'}</p>
            <p><strong>👤 Publicador:</strong> ${pub.publication_publisher_name || 'ID: ' + pub.publication_publisher_id || 'N/A'}</p>
            <p><strong>🏠 Alquiler:</strong> ${pub.publication_rental_name || 'ID: ' + pub.publication_rental_id || 'N/A'}</p>
            <div class="card-actions">
                <button class="btn-primary" onclick="viewPublicationDetail(${pub.publication_id || pub.id})">📋 Ver detalles</button>
            </div>
        </div>
    `).join('');
}

async function searchPublications() {
    const searchTerm = document.getElementById('searchPublication').value.trim().toLowerCase();
    const priceMax = document.getElementById('searchPriceMax').value;

    try {
        const response = await fetch(`${API_URL}/api/publication`);
        if (response.ok) {
            let publications = await response.json();
            
            if (searchTerm) {
                const rentalsResponse = await fetch(`${API_URL}/api/rental`);
                if (rentalsResponse.ok) {
                    const rentals = await rentalsResponse.json();
                    publications = publications.filter(pub => {
                        const rental = rentals.find(r => r.rental_id === pub.publication_rental_id);
                        return rental && rental.rental_location && 
                               rental.rental_location.toLowerCase().includes(searchTerm);
                    });
                }
            }
            
            if (priceMax) {
                const rentalsResponse = await fetch(`${API_URL}/api/rental`);
                if (rentalsResponse.ok) {
                    const rentals = await rentalsResponse.json();
                    publications = publications.filter(pub => {
                        const rental = rentals.find(r => r.rental_id === pub.publication_rental_id);
                        return rental && rental.rental_price <= parseFloat(priceMax);
                    });
                }
            }
            
            displayPublications(publications);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al buscar publicaciones');
    }
}

function viewPublicationDetail(publicationId) {
    alert('Ver detalles de publicación ID: ' + publicationId + ' - Función por implementar');
}

async function loadRentalsForSelect() {
    try {
        const ownerId = localStorage.getItem('userId');
        const response = await fetch(`${API_URL}/api/rental/owner/${ownerId}`);
        if (response.ok) {
            const rentals = await response.json();
            const select = document.getElementById('pubRentalId');
            select.innerHTML = '<option value="">Selecciona una vivienda...</option>';
            rentals.forEach(rental => {
                select.innerHTML += `
                    <option value="${rental.rental_id}">${rental.rental_name} - ${rental.rental_location}</option>
                `;
            });
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function loadMyPublications() {
    try {
        const userId = localStorage.getItem('userId');
        const response = await fetch(`${API_URL}/api/publication/search/publisher/${userId}`);
        if (response.ok) {
            const publications = await response.json();
            displayMyPublications(publications);
        } else {
            document.getElementById('myPublicationsContainer').innerHTML = '<p>No tienes publicaciones</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('myPublicationsContainer').innerHTML = '<p>Error al cargar publicaciones</p>';
    }
}

function displayMyPublications(publications) {
    const container = document.getElementById('myPublicationsContainer');
    
    if (!publications || publications.length === 0) {
        container.innerHTML = '<p>No tienes publicaciones</p>';
        return;
    }

    container.innerHTML = publications.map(pub => `
        <div class="card">
            <h3>📢 Publicación #${pub.publication_id || pub.id}</h3>
            <p><strong>📅 Fecha:</strong> ${pub.publication_publicationDate || 'No especificada'}</p>
            <p><strong>🏠 Alquiler:</strong> ${pub.publication_rental_name || 'ID: ' + pub.publication_rental_id || 'N/A'}</p>
            <div class="card-actions">
                <button class="btn-danger" onclick="deleteMyPublication(${pub.publication_id || pub.id})">🗑️ Eliminar</button>
            </div>
        </div>
    `).join('');
}

function showCreatePublication() {
    document.getElementById('createPublicationForm').style.display = 'block';
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('pubDate').value = today;
}

function hideCreatePublication() {
    document.getElementById('createPublicationForm').style.display = 'none';
}

async function savePublication() {
    const rentalId = document.getElementById('pubRentalId').value;
    const publicationDate = document.getElementById('pubDate').value;
    const publisherId = localStorage.getItem('userId');

    if (!rentalId || !publicationDate) {
        alert('Por favor, completa todos los campos');
        return;
    }

    if (!publisherId) {
        alert('Error: Usuario no identificado');
        return;
    }

    const publicationData = {
        publicationDate: publicationDate,
        publisher: { id: parseInt(publisherId) },
        rental: { id: parseInt(rentalId) },
        request: null
    };

    try {
        const response = await fetch(`${API_URL}/api/publication/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(publicationData)
        });

        if (response.status === 201) {
            alert('✅ Publicación creada exitosamente');
            hideCreatePublication();
            loadMyPublications();
        } else {
            const error = await response.text();
            alert('Error al crear publicación: ' + error);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function deleteMyPublication(publicationId) {
    if (!confirm('¿Seguro que quieres eliminar esta publicación?')) return;

    try {
        const response = await fetch(`${API_URL}/api/publication/delete/${publicationId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Publicación eliminada');
            loadMyPublications();
        } else {
            alert('Error al eliminar publicación');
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

function goBack() {
    window.history.back();
}