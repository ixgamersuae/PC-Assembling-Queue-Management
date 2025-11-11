// --- 1. CORE DATA STRUCTURES & SETUP ---

const STATUS_COLUMNS = ['Waiting', 'Assembling', 'Windows Installation', 'Completed', 'Packed'];
const WORK_TYPES = ['Gaming PC', 'Office PC', 'Laptop Upgrade', 'PC Repair', 'Other'];

// --- UPDATED USER LISTS ---
const USERS_DEFINITION = [
    // Administrators (Password: G@123)
    { id: 'user-01', username: 'admin', password: 'G@123', role: 'administrator' },
    
    // Technicians (Primary Role)
    // Nikesh and Abdulla appear here, but their IDs will be used to grant Salesman permissions too.
    { id: 'tech-01', username: 'Nikesh', password: '123', role: 'technician' }, // Dual: Tech & Sales
    { id: 'tech-02', username: 'Ashiq', password: '123', role: 'technician' },
    { id: 'tech-03', username: 'Abdulla', password: '123', role: 'technician' }, // Dual: Tech & Sales
    { id: 'tech-04', username: 'Farhan', password: '123', role: 'technician' },
    { id: 'tech-05', username: 'Mashood', password: '123', role: 'technician' },
    { id: 'tech-06', username: 'Adil', password: '123', role: 'technician' },
    
    // Salesmen (Primary Role)
    { id: 'sales-01', username: 'Ashraf', password: '123', role: 'salesman' },
    { id: 'sales-02', username: 'Anwar', password: '123', role: 'salesman' },
    { id: 'sales-03', username: 'Sawad', password: '123', role: 'salesman' },
    { id: 'sales-04', username: 'Shahabaz', password: '123', role: 'salesman' },
    { id: 'sales-05', username: 'Noushad', password: '123', role: 'salesman' },
    { id: 'sales-06', username: 'Jasmir', password: '123', role: 'salesman' },
    { id: 'sales-07', username: 'Nazar', password: '123', role: 'salesman' },
    { id: 'sales-08', username: 'Salma', password: '123', role: 'salesman' },
    { id: 'sales-09', username: 'Nick', password: '123', role: 'salesman' },
    { id: 'sales-12', username: 'Harris', password: '123', role: 'salesman' },
];

// In-memory data store
const APP_DATA = {
    USERS: USERS_DEFINITION,
    ORDERS: [] 
};

let CURRENT_USER = null; 
let timerInterval = null; // Global variable for the live timer

// Helper function to check dual permissions
function hasSalesmanPermissions() {
    if (!CURRENT_USER) return false;
    return CURRENT_USER.role === 'administrator' || 
           CURRENT_USER.role === 'salesman' ||
           CURRENT_USER.username === 'Nikesh' ||
           CURRENT_USER.username === 'Abdulla';
}
function hasTechnicianPermissions() {
    if (!CURRENT_USER) return false;
    return CURRENT_USER.role === 'administrator' || 
           CURRENT_USER.role === 'technician';
}


function loadSampleData() {
    // Sample data updated to use new IDs and demonstrate different stages
    APP_DATA.ORDERS = [
        {
            "id": "ORD-20251109-001",
            "salesman_id": "sales-01", // Ashraf
            "type": "Gaming PC",
            "instructions": "Install RTX 4070, 32GB RAM. Needs full liquid cool loop.",
            "created_at": "2025-11-09T10:30:00+04:00",
            "status": "Waiting",
            "assigned_technician_id": null,
            "history": [
                { "from": "created", "to": "Waiting", "by": "sales-01", "role": "salesman", "at": "2025-11-09T10:30:00+04:00" }
            ]
        },
        {
            "id": "ORD-20251108-002",
            "salesman_id": "sales-02", // Anwar
            "type": "Office PC",
            "instructions": "Standard setup. Basic W11 install.",
            "created_at": "2025-11-08T14:00:00+04:00",
            "status": "Assembling",
            "assigned_technician_id": "tech-01", // Nikesh
            "history": [
                { "from": "created", "to": "Waiting", "by": "sales-02", "role": "salesman", "at": "2025-11-08T14:00:00+04:00" },
                { "from": "Waiting", "to": "Assembling", "by": "tech-01", "role": "technician", "at": "2025-11-08T14:30:00+04:00" }
            ]
        },
        {
            "id": "ORD-20251107-003",
            "salesman_id": "sales-03", // Sawad
            "type": "Laptop Upgrade",
            "instructions": "RAM and SSD replacement. Must backup old data.",
            "created_at": "2025-11-07T09:00:00+04:00",
            "status": "Packed",
            "assigned_technician_id": "tech-03", // Abdulla
            "history": [
                { "from": "created", "to": "Waiting", "by": "sales-03", "role": "salesman", "at": "2025-11-07T09:00:00+04:00" },
                { "from": "Waiting", "to": "Assembling", "by": "tech-03", "role": "technician", "at": "2025-11-07T10:00:00+04:00" },
                { "from": "Assembling", "to": "Windows Installation", "by": "tech-03", "role": "technician", "at": "2025-11-07T11:30:00+04:00" },
                { "from": "Windows Installation", "to": "Completed", "by": "tech-03", "role": "technician", "at": "2025-11-07T12:00:00+04:00" },
                { "from": "Completed", "to": "Packed", "by": "tech-03", "role": "technician", "at": "2025-11-07T12:15:00+04:00" }
            ]
        },
        {
            "id": "ORD-20251110-004",
            "salesman_id": "sales-01",
            "type": "PC Repair",
            "instructions": "Diagnostic needed. No boot.",
            "created_at": "2025-11-10T09:00:00+04:00",
            "status": "Windows Installation",
            "assigned_technician_id": "tech-01",
            "history": [
                { "from": "created", "to": "Waiting", "by": "sales-01", "role": "salesman", "at": "2025-11-10T09:00:00+04:00" },
                { "from": "Waiting", "to": "Assembling", "by": "tech-01", "role": "technician", "at": "2025-11-10T09:10:00+04:00" },
                { "from": "Assembling", "to": "Windows Installation", "by": "tech-01", "role": "technician", "at": "2025-11-10T09:30:00+04:00" }
            ]
        }
    ];
}

// --- 2. AUTHENTICATION & UI SETUP ---

function getUsernameById(userId) {
    const user = APP_DATA.USERS.find(u => u.id === userId);
    return user ? user.username : 'Unknown';
}

function login() {
    const username = document.getElementById('username-input').value;
    const password = document.getElementById('password-input').value;
    const user = APP_DATA.USERS.find(u => u.username === username && u.password === password);

    if (user) {
        CURRENT_USER = user;
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('app-container').style.display = 'block';
        document.getElementById('user-info').textContent = `Logged in as: ${user.username} (${user.role})`;
        
        loadSampleData();
        renderKanban();
        setupPermissions();
        // Start the 1-second interval for the live timer
        startLiveTimer();
    } else {
        document.getElementById('login-message').textContent = 'Invalid credentials. Try admin/G@123.';
    }
}

function logout() {
    CURRENT_USER = null;
    if (timerInterval) clearInterval(timerInterval); // Stop timer on logout
    document.getElementById('app-container').style.display = 'none';
    document.getElementById('login-screen').style.display = 'block';
    document.getElementById('login-message').textContent = '';
}

function setupPermissions() {
    // 1. Reports button visible only for Administrator
    document.getElementById('reports-btn').style.display = 
        (CURRENT_USER.role === 'administrator') ? 'inline-block' : 'none';
    
    // 2. Add Order button visible for Salesman OR Administrator (or dual-role users)
    document.getElementById('add-order-btn').style.display = 
        hasSalesmanPermissions() ? 'inline-block' : 'none';
}

// Function to refresh all data and reports
function refreshData() {
    renderKanban();
    // Re-run generateReport if the modal is open
    if (document.getElementById('reports-modal').style.display === 'block') {
        generateReport();
    }
    // Update timers immediately
    updateLiveTimers();
}

// --- 3. RENDERING AND UTILS ---

function formatDuration(ms) {
    if (ms < 0 || isNaN(ms)) return 'N/A';
    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / (3600 * 24));
    const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    let parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`); 
    if (days === 0 && hours === 0 && minutes < 5) { // Show seconds only for short durations
         parts.push(`${seconds}s`);
    } else if (parts.length === 0) {
        parts.push(`${seconds}s`); // If total duration is less than a minute
    }

    return parts.join(' ');
}

function calculateTimeInCurrentStage(order) {
    const lastHistory = order.history[order.history.length - 1];
    if (!lastHistory) return 'N/A';
    
    const startTime = new Date(lastHistory.at);
    const now = new Date();
    const durationMs = now - startTime;
    
    return formatDuration(durationMs);
}

// Function to update the elapsed time displayed on all cards (runs every 1 second)
function startLiveTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateLiveTimers, 1000);
}

function updateLiveTimers() {
    const cards = document.querySelectorAll('.order-card');
    cards.forEach(card => {
        const orderId = card.getAttribute('data-order-id');
        const order = APP_DATA.ORDERS.find(o => o.id === orderId);
        if (order) {
            const timeElement = card.querySelector('.card-time');
            if (timeElement) {
                timeElement.innerHTML = `Time in Stage: **${calculateTimeInCurrentStage(order)}**`;
            }
        }
    });
}

function renderOrderCard(order) {
    const isTechnicianActionable = hasTechnicianPermissions();
    const isSalesmanViewOnly = CURRENT_USER.role === 'salesman' && !hasTechnicianPermissions(); // Salesman only (not Nikesh/Abdulla/Admin)
    
    // Salesmen (View Only) can see all orders now, no filter needed here.

    const salesmanName = getUsernameById(order.salesman_id);
    const assignedTech = order.assigned_technician_id ? getUsernameById(order.assigned_technician_id) : 'Unassigned';

    const card = document.createElement('div');
    card.className = 'order-card';
    card.setAttribute('data-order-id', order.id);
    
    // Dragging only allowed for Technicians/Admins
    card.setAttribute('draggable', isTechnicianActionable); 

    card.onclick = (e) => { 
        if (!e.target.classList.contains('process-btn')) {
            viewOrderDetails(order.id);
        }
    };

    if (isTechnicianActionable) {
        card.ondragstart = (e) => {
            e.dataTransfer.setData('text/plain', order.id);
        };
    }

    // Initial time rendering (will be updated by the live timer)
    const timeInStage = calculateTimeInCurrentStage(order);
    
    card.innerHTML = `
        <div class="card-ref">${order.id} - ${order.type}</div>
        <div style="font-size:0.9em;">Sales: ${salesmanName} | Tech: ${assignedTech}</div>
        <div class="card-time">Time in Stage: **${timeInStage}**</div>
        <div style="font-size:0.8em; margin-bottom:5px;">${order.instructions.substring(0, 40)}...</div>
        ${isTechnicianActionable && order.status !== 'Packed' ? `<button class="process-btn" onclick="processOrder('${order.id}')">Process →</button>` : ''}
    `;

    return card;
}

function renderKanban() {
    const board = document.getElementById('kanban-board');
    board.innerHTML = ''; 

    STATUS_COLUMNS.forEach(status => {
        const column = document.createElement('div');
        column.className = 'kanban-column';
        column.setAttribute('data-status', status);

        const isTechnicianActionable = hasTechnicianPermissions();

        if (isTechnicianActionable) {
            column.ondragover = (e) => e.preventDefault();
            column.ondrop = (e) => {
                e.preventDefault();
                const orderId = e.dataTransfer.getData('text/plain');
                changeOrderStatus(orderId, status);
            };
        }

        column.innerHTML = `<div class="column-header">${status}</div>`;

        const ordersInStatus = APP_DATA.ORDERS.filter(o => o.status === status);
        
        ordersInStatus.forEach(order => {
            const card = renderOrderCard(order);
            if (card) column.appendChild(card);
        });

        board.appendChild(column);
    });
}

// --- 4. ORDER MANAGEMENT & LOGGING ---

function logStatusChange(order, newStatus, note = '') {
    const currentStatus = order.status;
    
    if (currentStatus === newStatus) return false;

    order.status = newStatus;
    order.history.push({
        from: currentStatus,
        to: newStatus,
        by: CURRENT_USER.id,
        role: CURRENT_USER.role,
        at: new Date().toISOString(),
        note: note
    });

    if (newStatus === 'Assembling' && !order.assigned_technician_id && CURRENT_USER.role === 'technician') {
        order.assigned_technician_id = CURRENT_USER.id;
    }
    
    return true;
}

function changeOrderStatus(orderId, newStatus) {
    const order = APP_DATA.ORDERS.find(o => o.id === orderId);
    if (!order) return;
    
    if (!hasTechnicianPermissions()) {
        alert("Permission denied. Only Technicians or Administrators can move orders.");
        return;
    }

    if (logStatusChange(order, newStatus)) {
        renderKanban(); 
    }
}

function processOrder(orderId) {
    const order = APP_DATA.ORDERS.find(o => o.id === orderId);
    if (!order || order.status === 'Packed') return;

    const currentStatusIndex = STATUS_COLUMNS.indexOf(order.status);
    const nextStatus = STATUS_COLUMNS[currentStatusIndex + 1];

    if (nextStatus) {
        changeOrderStatus(orderId, nextStatus);
    }
}

// --- 5. MODAL LOGIC (ADD ORDER) ---

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'block';

    if (modalId === 'order-modal') {
        populateOrderForm();
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function populateOrderForm() {
    const salesmanSelect = document.getElementById('salesman-select');
    salesmanSelect.innerHTML = '';
    
    // Filter users who have salesman permissions (Salesmen + Admin + Nikesh/Abdulla)
    const relevantUsers = APP_DATA.USERS.filter(u => 
        u.role === 'salesman' || 
        u.role === 'administrator' ||
        u.username === 'Nikesh' ||
        u.username === 'Abdulla'
    );
    
    relevantUsers.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.username;
        if (user.id === CURRENT_USER.id) {
            option.selected = true; 
        }
        salesmanSelect.appendChild(option);
    });

    const workTypeSelect = document.getElementById('work-type');
    workTypeSelect.innerHTML = WORK_TYPES.map(type => `<option value="${type}">${type}</option>`).join('');

    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const count = APP_DATA.ORDERS.filter(o => o.id.includes(dateStr)).length + 1;
    document.getElementById('order-ref').value = `ORD-${dateStr}-${String(count).padStart(3, '0')}`;
}

document.getElementById('order-form').onsubmit = function(e) {
    e.preventDefault();
    
    const salesmanId = document.getElementById('salesman-select').value;
    const orderRef = document.getElementById('order-ref').value;
    const workType = document.getElementById('work-type').value;
    const instructions = document.getElementById('order-notes').value;
    const now = new Date().toISOString();

    if (APP_DATA.ORDERS.some(o => o.id === orderRef)) {
        alert("Order Reference already exists. Please choose a different one.");
        return;
    }

    const newOrder = {
        id: orderRef,
        salesman_id: salesmanId,
        type: workType,
        instructions: instructions,
        created_at: now,
        status: 'Waiting',
        assigned_technician_id: null,
        history: [{
            from: "created",
            to: "Waiting",
            by: CURRENT_USER.id,
            role: CURRENT_USER.role,
            at: now
        }]
    };

    APP_DATA.ORDERS.unshift(newOrder); 
    closeModal('order-modal');
    renderKanban();
    
    document.getElementById('order-form').reset();
};

// --- 6. DETAILS AND REPORTING ---

function viewOrderDetails(orderId) {
    const order = APP_DATA.ORDERS.find(o => o.id === orderId);
    if (!order) return;

    const detailContent = document.getElementById('detail-content');
    
    // All users can see details since they can see the Kanban board.
    
    detailContent.innerHTML = `
        <h3>Order: ${order.id} (${order.status})</h3>
        <p><strong>Salesman:</strong> ${getUsernameById(order.salesman_id)}</p>
        <p><strong>Assigned Tech:</strong> ${order.assigned_technician_id ? getUsernameById(order.assigned_technician_id) : 'N/A'}</p>
        <p><strong>Type:</strong> ${order.type}</p>
        <p><strong>Instructions:</strong> ${order.instructions}</p>
        
        <h4>Audit Log / History</h4>
        <div style="max-height: 200px; overflow-y: auto;">
        <table style="width:100%; font-size: 0.9em; border-collapse: collapse;">
            <thead><tr style="background-color: #eee;"><th>From</th><th>To</th><th>By</th><th>Time</th></tr></thead>
            <tbody>
                ${order.history.slice().reverse().map(h => `
                    <tr style="border-top: 1px solid #eee;">
                        <td>${h.from}</td>
                        <td>${h.to}</td>
                        <td>${getUsernameById(h.by)} (${h.role})</td>
                        <td>${new Date(h.at).toLocaleString()}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        </div>
    `;
    openModal('detail-modal');
}

function calculateStageDurations(order) {
    const durations = {};
    const history = order.history;
    
    if (history.length < 2) return durations; 

    for (let i = 0; i < history.length - 1; i++) {
        const entryEvent = history[i];
        const exitEvent = history[i + 1];
        
        const stage = entryEvent.to;
        
        const startTime = new Date(entryEvent.at);
        const endTime = new Date(exitEvent.at);
        const durationMs = endTime - startTime;
        
        if (stage !== 'created') {
            durations[stage] = (durations[stage] || 0) + durationMs;
        }
    }
    
    return durations;
}

function openReports() {
    if (CURRENT_USER.role !== 'administrator') {
        // Report button is now only visible to admin, but this safety check remains.
        alert("Access denied. Only Admins can view reports.");
        return;
    }
    
    const reportsContent = document.getElementById('reports-content');
    
    let reportHtml = `
        <h3>Report Filters</h3>
        <div style="display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap;">
            <div>
                <label for="report-technician-filter">Technician:</label>
                <select id="report-technician-filter" style="padding: 5px;">
                    <option value="">All Technicians</option>
                    ${APP_DATA.USERS.filter(u => u.role === 'technician').map(u => `<option value="${u.id}">${u.username}</option>`).join('')}
                </select>
            </div>
            <div>
                <label for="report-salesman-filter">Salesman:</label>
                <select id="report-salesman-filter" style="padding: 5px;">
                    <option value="">All Salesmen</option>
                    ${APP_DATA.USERS.filter(u => u.role === 'salesman' || u.username === 'Nikesh' || u.username === 'Abdulla').map(u => `<option value="${u.id}">${u.username}</option>`).join('')}
                </select>
            </div>
            <div>
                <label for="report-date-start">Start Date:</label>
                <input type="date" id="report-date-start" style="padding: 5px;">
            </div>
            <div>
                <label for="report-date-end">End Date:</label>
                <input type="date" id="report-date-end" style="padding: 5px;">
            </div>
            <button onclick="generateReport()" style="padding: 8px 15px; margin-top: 18px;">Generate Report</button>
        </div>
        <hr>
        <div id="report-table-container">
            <h4>Aggregated Per-Technician Stage Duration (Default View)</h4>
        </div>
    `;

    reportsContent.innerHTML = reportHtml;
    openModal('reports-modal');
    
    generateReport(); 
}

function generateReport() {
    
    const container = document.getElementById('report-table-container');
    const technicianFilter = document.getElementById('report-technician-filter').value;
    const salesmanFilter = document.getElementById('report-salesman-filter').value;
    const startDateFilter = document.getElementById('report-date-start').value;
    const endDateFilter = document.getElementById('report-date-end').value;

    let filteredOrders = APP_DATA.ORDERS.filter(order => {
        let passes = true;
        
        if (technicianFilter && order.assigned_technician_id !== technicianFilter) passes = false;
        if (salesmanFilter && order.salesman_id !== salesmanFilter) passes = false;
        
        // Basic date range filter on creation date
        if (startDateFilter) {
             const start = new Date(startDateFilter);
             start.setHours(0, 0, 0, 0);
             if (new Date(order.created_at) < start) passes = false;
        }
        if (endDateFilter) {
             const end = new Date(endDateFilter);
             end.setHours(23, 59, 59, 999);
             if (new Date(order.created_at) > end) passes = false;
        }
        
        return passes;
    });

    const technicianStats = {};

    filteredOrders.forEach(order => {
        // Identify the technician responsible for the first assembly step
        const firstAssembly = order.history.find(h => h.to === 'Assembling' && h.role === 'technician');
        const technicianId = firstAssembly ? firstAssembly.by : null;

        if (!technicianId) return; 

        if (!technicianStats[technicianId]) {
            technicianStats[technicianId] = {
                username: getUsernameById(technicianId),
                orders: 0,
                totalDurations: {}
            };
            STATUS_COLUMNS.forEach(s => technicianStats[technicianId].totalDurations[s] = 0);
        }
        
        technicianStats[technicianId].orders++;
        
        const durations = calculateStageDurations(order); 
        
        Object.keys(durations).forEach(stage => {
            technicianStats[technicianId].totalDurations[stage] += durations[stage];
        });
    });

    let reportTableHtml = `
        <table border="1" style="width:100%; margin-top:15px; border-collapse: collapse;">
            <thead>
                <tr style="background-color: #f2f2f2;">
                    <th>Technician</th>
                    <th>Orders Count</th>
                    ${STATUS_COLUMNS.map(s => `<th>Avg. ${s}</th>`).join('')}
                    <th>Total Avg. Time</th>
                </tr>
            </thead>
            <tbody>
                ${Object.keys(technicianStats).map(techId => {
                    const data = technicianStats[techId];
                    let totalMs = 0;
                    const avgDurationsHtml = STATUS_COLUMNS.map(stage => {
                        const avgMs = data.totalDurations[stage] / data.orders;
                        totalMs += avgMs;
                        return `<td>${formatDuration(avgMs)}</td>`;
                    }).join('');
                    
                    return `
                        <tr>
                            <td>${data.username}</td>
                            <td>${data.orders}</td>
                            ${avgDurationsHtml}
                            <td>**${formatDuration(totalMs)}**</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;

    if (Object.keys(technicianStats).length === 0) {
        reportTableHtml = `<p>No data available or no orders found matching the selected filters.</p>`;
    }

    container.innerHTML = `<h4>Report for ${filteredOrders.length} Orders</h4>` + reportTableHtml;
}