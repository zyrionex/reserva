const tables = Array.from({length: 12}, (_, i) => i + 1);

let reservations = JSON.parse(localStorage.getItem('reservations')) || [];

document.addEventListener('DOMContentLoaded', () => {
    cleanupReservations();
    renderTables();
    setInterval(renderTables, 60000); 
    document.getElementById('reserveButton').addEventListener('click', reserveTable);
    document.getElementById('reportButton').addEventListener('click', generateReport);
    document.getElementById('clearReportButton').addEventListener('click', () => {
        document.getElementById('reportOutput').innerHTML = '';
    });
});

function saveReservations() {
    localStorage.setItem('reservations', JSON.stringify(reservations));
}

function cleanupReservations() {
    const now = new Date().toISOString();
    reservations = reservations.filter(res => res.end >= now);
    saveReservations();
}

function renderTables() {
    const availableTablesDiv = document.getElementById('availableTables');
    const occupiedTablesDiv = document.getElementById('occupiedTables');
    availableTablesDiv.innerHTML = '';
    occupiedTablesDiv.innerHTML = '';
    cleanupReservations();
    const now = new Date();

    tables.forEach(number => {
        const currentRes = reservations.find(res => res.tableNumber === number && new Date(res.start) <= now && now < new Date(res.end));

        
        const tableDiv = document.createElement('div');
        tableDiv.className = 'table';
        tableDiv.innerHTML = `<img src="img/mesas.jpg" alt="mesa ${number}"><div class="table-name">mesa ${number}</div>`;

        if (!currentRes) {
            const reserveButton = document.createElement('button');
            reserveButton.className = 'button';
            reserveButton.textContent = 'reservar';
            reserveButton.onclick = () => reserveTableByNumber(number);
            tableDiv.appendChild(reserveButton);
        }

        availableTablesDiv.appendChild(tableDiv);
    });

    
    reservations.sort((a, b) => a.tableNumber - b.tableNumber || new Date(a.start) - new Date(b.start));
    reservations.forEach(res => {
        const isCurrent = new Date(res.start) <= now && now < new Date(res.end);

        const occupiedDiv = document.createElement('div');
        occupiedDiv.className = 'table';
        occupiedDiv.innerHTML = `
            <img src="img/mesas.jpg" alt="mesa ${res.tableNumber}">
            <div class="table-name">mesa ${res.tableNumber}</div>
            <div class="customer-name" style="position: absolute; top: 5px; left: 5px; background: rgba(255,0,0,0.8); color: white; padding: 3px 6px; border-radius: 3px; font-size: 11px; font-weight: bold;">${res.customer}</div>
            <div style="position: absolute; top: 25px; left: 5px; background: rgba(0,0,0,0.5); color: white; padding: 2px 4px; border-radius: 3px; font-size: 10px;">Desde: ${new Date(res.start).toLocaleString()}</div>
            <div style="position: absolute; top: 45px; left: 5px; background: rgba(0,0,0,0.5); color: white; padding: 2px 4px; border-radius: 3px; font-size: 10px;">Hasta: ${new Date(res.end).toLocaleString()}</div>
        `;
        
        const statusButton = document.createElement('button');
        statusButton.className = 'button';
        statusButton.textContent = isCurrent ? 'Ocupada' : 'Reservada';
        statusButton.style.backgroundColor = isCurrent ? '#dc3545' : '#ffc107';
        statusButton.style.cursor = 'default';
        occupiedDiv.appendChild(statusButton);

        const actionButton = document.createElement('button');
        actionButton.className = 'button';
        actionButton.textContent = isCurrent ? 'Liberar' : 'Cancelar';
        actionButton.style.backgroundColor = 'rgb(138, 44, 226)';
        actionButton.style.position = 'absolute';
        actionButton.style.bottom = '5px';
        actionButton.style.right = '5px';
        actionButton.onclick = () => {
            const index = reservations.findIndex(r => r.tableNumber === res.tableNumber && r.start === res.start && r.end === res.end);
            if (index !== -1) {
                reservations.splice(index, 1);
                saveReservations();
                renderTables();
                alert(`Reservación para mesa ${res.tableNumber} ${isCurrent ? 'liberada' : 'cancelada'}`);
            }
        };
        occupiedDiv.appendChild(actionButton);
        
        occupiedTablesDiv.appendChild(occupiedDiv);
    });
}

function reserveTable() {
    const customer = document.getElementById('customer').value.trim();
    const tableNumberInput = document.getElementById('tableNumber');
    const tableNumber = parseInt(tableNumberInput.value);
    const datetime = document.getElementById('reservationDatetime').value;

    if (!customer || isNaN(tableNumber) || tableNumber < 1 || tableNumber > 12) {
        alert('Por favor ingrese un nombre válido y número de mesa entre 1 y 12.');
        return;
    }

    let start;
    if (!datetime) {
        start = new Date();
    } else {
        start = new Date(datetime);
        if (isNaN(start.getTime())) {
            alert('Fecha/hora inválida');
            return;
        }
    }

    if (start < new Date()) {
        alert('No se puede reservar en el pasado');
        return;
    }

    const end = new Date(start.getTime() + 3 * 3600000);

    if (isTableAvailable(tableNumber, start, end)) {
        reservations.push({ tableNumber, customer, start: start.toISOString(), end: end.toISOString() });
        saveReservations();
        renderTables();
        document.getElementById('customer').value = '';
        tableNumberInput.value = '';
        document.getElementById('reservationDatetime').value = '';
        alert(`Mesa ${tableNumber} reservada para ${customer} desde ${start.toLocaleString()} hasta ${end.toLocaleString()}`);
    } else {
        alert('La mesa ya está reservada en ese horario o no existe');
    }
}

function reserveTableByNumber(tableNumber) {
    const customer = document.getElementById('customer').value.trim();
    const datetime = document.getElementById('reservationDatetime').value;

    if (!customer) {
        alert('Por favor ingrese el nombre del cliente antes de reservar');
        return;
    }

    let start;
    if (!datetime) {
        start = new Date();
    } else {
        start = new Date(datetime);
        if (isNaN(start.getTime())) {
            alert('Fecha/hora inválida');
            return;
        }
    }

    if (start < new Date()) {
        alert('No se puede reservar en el pasado');
        return;
    }

    const end = new Date(start.getTime() + 3 * 3600000);

    if (isTableAvailable(tableNumber, start, end)) {
        reservations.push({ tableNumber, customer, start: start.toISOString(), end: end.toISOString() });
        saveReservations();
        renderTables();
        document.getElementById('customer').value = '';
        document.getElementById('reservationDatetime').value = '';
        alert(`Mesa ${tableNumber} reservada para ${customer} desde ${start.toLocaleString()} hasta ${end.toLocaleString()}`);
    } else {
        alert('La mesa ya está reservada en ese horario o no existe');
    }
}

function isTableAvailable(tableNumber, start, end) {
    return !reservations.some(res => res.tableNumber === tableNumber &&
        !(end <= new Date(res.start) || start >= new Date(res.end)));
}

function generateReport() {
    cleanupReservations();
    const reportOutput = document.getElementById('reportOutput');
    let html = '<h3>REPORTE DE RESERVAS</h3>';
    
    const now = new Date();
    const occupiedTables = tables.map(number => {
        const res = reservations.find(r => r.tableNumber === number && new Date(r.start) <= now && now < new Date(r.end));
        return res ? {Number: number, customer: res.customer, start: new Date(res.start).toLocaleString(), end: new Date(res.end).toLocaleString()} : null;
    }).filter(Boolean);
    
    html += '<h4>MESAS OCUPADAS:</h4>';
    if (occupiedTables.length === 0) {
        html += '<p>No hay mesas ocupadas</p>';
    } else {
        html += '<table><thead><tr><th>Mesa</th><th>Cliente</th><th>Desde</th><th>Hasta</th></tr></thead><tbody>';
        occupiedTables.forEach(table => {
            html += `<tr><td>${table.Number}</td><td>${table.customer}</td><td>${table.start}</td><td>${table.end}</td></tr>`;
        });
        html += '</tbody></table>';
    }
    
    html += '<h4>MESAS DISPONIBLES:</h4>';
    const availableCount = tables.length - occupiedTables.length;
    html += `<p>Total de mesas disponibles: ${availableCount}</p>`;
    const availableNumbers = tables.filter(number => !occupiedTables.some(t => t.Number === number));
    html += `<p>Números de mesas disponibles: ${availableNumbers.join(', ')}</p>`;
    
    html += '<h4>RESERVACIONES FUTURAS:</h4>';
    const futureReservations = reservations.filter(res => new Date(res.start) > now)
        .sort((a, b) => new Date(a.start) - new Date(b.start));
    if (futureReservations.length === 0) {
        html += '<p>No hay reservaciones futuras</p>';
    } else {
        html += '<table><thead><tr><th>Mesa</th><th>Cliente</th><th>Desde</th><th>Hasta</th></tr></thead><tbody>';
        futureReservations.forEach(res => {
            const start = new Date(res.start).toLocaleString();
            const end = new Date(res.end).toLocaleString();
            html += `<tr><td>${res.tableNumber}</td><td>${res.customer}</td><td>${start}</td><td>${end}</td></tr>`;
        });
        html += '</tbody></table>';
    }
    
    reportOutput.innerHTML = html;
}
