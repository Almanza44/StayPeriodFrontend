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
        loadMyRequests();
    } else if (userRole === 'propietario') {
        document.getElementById('renterView').style.display = 'none';
        document.getElementById('ownerView').style.display = 'block';
        loadReceivedRequests();
    } else {
        alert('Rol no reconocido: ' + userRole);
        window.location.href = '/index.html';
    }
});

async function loadMyRequests() {
    try {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            const container = document.getElementById('myRequestsContainer');
            if (container) container.innerHTML = '<p>Error: Usuario no identificado</p>';
            return;
        }

        const response = await fetch(`${API_URL}/api/request/applicant/${userId}`);
        
        if (response.status === 204) {
            const container = document.getElementById('myRequestsContainer');
            if (container) container.innerHTML = '<p>No has enviado solicitudes</p>';
            return;
        }

        if (response.ok) {
            const requests = await response.json();
            displayMyRequests(requests);
        } else {
            const container = document.getElementById('myRequestsContainer');
            if (container) container.innerHTML = '<p>Error al cargar solicitudes</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        const container = document.getElementById('myRequestsContainer');
        if (container) container.innerHTML = '<p>Error de conexión</p>';
    }
}

function displayMyRequests(requests) {
    const container = document.getElementById('myRequestsContainer');
    if (!container) return;
    
    if (!requests || requests.length === 0) {
        container.innerHTML = '<p>No has enviado solicitudes</p>';
        return;
    }

    container.innerHTML = requests.map(req => `
        <div class="card">
            <h3>📤 Solicitud #${req.request_id || req.id}</h3>
            <p><strong>📅 Inicio:</strong> ${req.request_startDate || 'No especificada'}</p>
            <p><strong>📅 Fin:</strong> ${req.request_endDate || 'No especificada'}</p>
            <p><strong>🏠 Alquiler:</strong> ${req.request_rental_name || 'ID: ' + req.request_rental_id || 'N/A'}</p>
            <p><strong>📌 Estado:</strong> <span style="color: #f39c12;">${req.request_status || 'Pendiente'}</span></p>
            <div class="card-actions">
                <button class="btn-danger" onclick="cancelMyRequest(${req.request_id || req.id})">❌ Cancelar</button>
            </div>
        </div>
    `).join('');
}

function filterMyRequests() {
    const status = document.getElementById('requestFilterStatus');
    const statusValue = status ? status.value : 'todas';
    alert('Filtrar solicitudes por: ' + statusValue + ' - Función por implementar');
    loadMyRequests();
}

async function cancelMyRequest(requestId) {
    if (!confirm('¿Seguro que quieres cancelar esta solicitud?')) return;

    try {
        const response = await fetch(`${API_URL}/api/request/delete/${requestId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Solicitud cancelada');
            loadMyRequests();
        } else {
            alert('Error al cancelar solicitud');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function loadReceivedRequests() {
    try {
        const ownerId = localStorage.getItem('userId');
        if (!ownerId) {
            const container = document.getElementById('receivedRequestsContainer');
            if (container) container.innerHTML = '<p>Error: Usuario no identificado</p>';
            return;
        }

        const response = await fetch(`${API_URL}/api/request/owner/${ownerId}`);
        
        if (response.status === 204) {
            const container = document.getElementById('receivedRequestsContainer');
            if (container) container.innerHTML = '<p>No tienes solicitudes recibidas</p>';
            return;
        }

        if (response.ok) {
            const requests = await response.json();
            displayReceivedRequests(requests);
        } else {
            const container = document.getElementById('receivedRequestsContainer');
            if (container) container.innerHTML = '<p>Error al cargar solicitudes recibidas</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        const container = document.getElementById('receivedRequestsContainer');
        if (container) container.innerHTML = '<p>Error de conexión</p>';
    }
}

function displayReceivedRequests(requests) {
    const container = document.getElementById('receivedRequestsContainer');
    if (!container) return;
    
    if (!requests || requests.length === 0) {
        container.innerHTML = '<p>No tienes solicitudes recibidas</p>';
        return;
    }

    container.innerHTML = requests.map(req => `
        <div class="card">
            <h3>📨 Solicitud #${req.request_id || req.id}</h3>
            <p><strong>📅 Inicio:</strong> ${req.request_startDate || 'No especificada'}</p>
            <p><strong>📅 Fin:</strong> ${req.request_endDate || 'No especificada'}</p>
            <p><strong>👤 Solicitante:</strong> ${req.request_applicant_name || 'ID: ' + req.request_applicant_id || 'N/A'}</p>
            <p><strong>🏠 Alquiler:</strong> ${req.request_rental_name || 'ID: ' + req.request_rental_id || 'N/A'}</p>
            <p><strong>📌 Estado:</strong> <span style="color: #f39c12;">${req.request_status || 'Pendiente'}</span></p>
            <div class="card-actions">
                <button class="btn-success" onclick="acceptRequest(${req.request_id || req.id})">✅ Aceptar</button>
                <button class="btn-danger" onclick="rejectRequest(${req.request_id || req.id})">❌ Rechazar</button>
            </div>
        </div>
    `).join('');
}

function filterReceivedRequests() {
    const status = document.getElementById('receivedFilterStatus');
    const statusValue = status ? status.value : 'todas';
    alert('Filtrar solicitudes por: ' + statusValue + ' - Función por implementar');
    loadReceivedRequests();
}

async function acceptRequest(requestId) {
    if (!confirm('¿Seguro que quieres aceptar esta solicitud?')) return;

    try {
        const response = await fetch(`${API_URL}/api/request/accept/${requestId}`, {
            method: 'PUT'
        });

        if (response.ok) {
            alert('✅ Solicitud aceptada');
            loadReceivedRequests();
        } else {
            alert('Error al aceptar solicitud');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
    }
}

async function rejectRequest(requestId) {
    if (!confirm('¿Seguro que quieres rechazar esta solicitud?')) return;

    try {
        const response = await fetch(`${API_URL}/api/request/reject/${requestId}`, {
            method: 'PUT'
        });

        if (response.ok) {
            alert('❌ Solicitud rechazada');
            loadReceivedRequests();
        } else {
            alert('Error al rechazar solicitud');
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