/**
 * MERCEDES MANAGER - CORE LOGIC
 */

let state = {
    users: [],
    clients: [],
    vehicles: [],
    orders: [],
    invoices: []
};

let currentView = 'dashboard';//c'est la pages actuelle
let charts = {};//stocke les graphiques Chart.js pour les détruire / recréer

// Initialisation au chargement
window.onload = async function() {
    await initializeData();  //Charger les données
    bindGlobalEvents();  //Attacher les événements
    renderView('dashboard');  //Afficher le dashboard
};

async function initializeData() {
    const saved = localStorage.getItem('mercedes_db');//cherche une base de donnee appele 'mercedes_db'
    if (saved) {
        state = JSON.parse(saved);//si elle existe donc saved!=null on transforme le text json en objet js
    } else {//si =null
        try {
            const response = await fetch('data.json');//il fetch les donne depuis 'data.json'
            state = await response.json();
            saveState();
        } catch (err) {
            console.error("Erreur de chargement JSON:", err);
            // Données par défaut si le fetch échoue
            state = { users: [], clients: [], vehicles: [], orders: [], invoices: [] };
        }
    }
}

function saveState() {
    localStorage.setItem('mercedes_db', JSON.stringify(state));//les donnees restent stockee meme apres rafraîchissement de la page
}

function bindGlobalEvents() {
    // Connexion
    document.getElementById('login-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const u = document.getElementById('username').value;//il prend le username et le stock dans u
        const p = document.getElementById('password').value;//il prend le password et le stock dans p
        if (u === 'admin' && p === 'admin') { //teste si l'identifiant et le mot de passe correspond a 'admin' 'admin'
            document.getElementById('login-section').classList.add('hidden');
            document.getElementById('app-section').classList.remove('hidden');
        } else {
            alert("Accès refusé. Utilisez admin/admin");
        }
    });

    // Navigation Menu SPA
    document.querySelectorAll('.menu-item').forEach(item => {  //selectionne tous les elements du menue et forEach parcour tous les elements
        item.addEventListener('click', function(e) {  //functionne(e) c'est l'evenement du clic
            e.preventDefault();  //empeche le navigateur par defaut de se rafraichir
            document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));//Enlever le style actif de tous les menus
            this.classList.add('active');  //Le menu sélectionné est mis en surbrillance de l'element clique
            renderView(this.dataset.view);  //permet de dire a js quelle page afficher elle est liee a html data-view
        });
    });

    // Sidebar Toggle
    document.getElementById('menu-toggle').onclick = () => {
        document.querySelector('.sidebar').classList.toggle('collapsed');  //Sélectionne le bouton du menu ☰ quand on clic '.onclick' execute classList.toggle('collapsed')
    };

    // Logout
    document.getElementById('btn-logout').onclick = () => location.reload();  //quand on click sur btn_logout il recharge la page 

    // PDF Export
    document.getElementById('btn-pdf').onclick = () => window.print(); //ouvre la fenetre d'inpression du navigateur

    // Modal Close
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.onclick = () => {
            document.getElementById('crud-modal').classList.add('hidden');  //parcour les donnees puis les stock
            document.getElementById('detail-modal').classList.add('hidden');
        };
    });

    // Language
    document.getElementById('lang-toggle').onchange = (e) => {
        const lang = e.target.value;
        document.body.classList.toggle('rtl', lang === 'AR');
    };
}

function renderView(view) {
    currentView = view;
    const container = document.getElementById('view-container');
    const title = document.getElementById('view-title');
    title.innerText = view.toUpperCase();

    if (view === 'dashboard') {
        renderDashboard(container);
    } else {
        renderEntityView(view, container);
    }
}

// --- Rendu Dashboard ---
function renderDashboard(container) {
    const totalRev = state.orders.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    
    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <i class="fas fa-users"></i>
                <div class="stat-box">
                    <span class="stat-val">${state.clients.length}</span>
                    <span class="stat-label">Clients</span>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-car"></i>
                <div class="stat-box">
                    <span class="stat-val">${state.vehicles.length}</span>
                    <span class="stat-label">Véhicules</span>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-shopping-cart"></i>
                <div class="stat-box">
                    <span class="stat-val">${state.orders.length}</span>
                    <span class="stat-label">Commandes</span>
                </div>
            </div>
            <div class="stat-card">
                <i class="fas fa-coins"></i>
                <div class="stat-box">
                    <span class="stat-val">${totalRev.toLocaleString()}€</span>
                    <span class="stat-label">Revenus</span>
                </div>
            </div>
        </div>

        <div class="charts-grid">
            <div class="chart-box"><h3>Répartition Ventes</h3><canvas id="ch-bar"></canvas></div>
            <div class="chart-box"><h3>Évolution Revenu</h3><canvas id="ch-line"></canvas></div>
            <div class="chart-box"><h3>Stock par Status</h3><canvas id="ch-pie"></canvas></div>
            <div class="chart-box"><h3>Commandes par Type</h3><canvas id="ch-donut"></canvas></div>
            <div class="chart-box full-row"><h3>Distribution Prix/Modèle</h3><canvas id="ch-scatter"></canvas></div>
        </div>
    `;

    initCharts();
}

function initCharts() {
    // Nettoyage si graphiques existent déjà
    Object.values(charts).forEach(c => c.destroy());

    const ctxBar = document.getElementById('ch-bar').getContext('2d');
    charts.bar = new Chart(ctxBar, {
        type: 'bar',
        data: { labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai'], datasets: [{ label: 'Ventes', data: [12, 19, 3, 5, 2], backgroundColor: '#000' }] }
    });

    const ctxLine = document.getElementById('ch-line').getContext('2d');
    charts.line = new Chart(ctxLine, {
        type: 'line',
        data: { labels: ['S1', 'S2', 'S3', 'S4'], datasets: [{ label: 'Profit', data: [1500, 2300, 1800, 4200], borderColor: '#34495e', tension: 0.3 }] }
    });

    const ctxPie = document.getElementById('ch-pie').getContext('2d');
    charts.pie = new Chart(ctxPie, {
        type: 'pie',
        data: { labels: ['Libre', 'Vendu', 'Réservé'], datasets: [{ data: [15, 10, 5], backgroundColor: ['#27ae60', '#c0392b', '#f39c12'] }] }
    });

    const ctxDonut = document.getElementById('ch-donut').getContext('2d');
    charts.donut = new Chart(ctxDonut, {
        type: 'doughnut',
        data: { labels: ['Online', 'Showroom'], datasets: [{ data: [70, 30], backgroundColor: ['#2c3e50', '#95a5a6'] }] }
    });

    const ctxScatter = document.getElementById('ch-scatter').getContext('2d');
    charts.scatter = new Chart(ctxScatter, {
        type: 'scatter',
        data: { datasets: [{ label: 'Véhicules (Année/Prix)', data: state.vehicles.map(v => ({ x: v.year, y: v.price })), backgroundColor: '#000' }] }
    });
}

// --- Rendu Entités (CRUD) ---
function renderEntityView(entity, container) {
    const data = state[entity];
    const columns = data.length > 0 ? Object.keys(data[0]) : [];

    container.innerHTML = `
        <div class="table-ctrl">
            <input type="text" placeholder="Rechercher..." id="table-search" class="search-box">
            <div style="display:flex; gap:10px">
                <button class="btn-action btn-add" id="btn-add-record"><i class="fas fa-plus"></i> Nouveau</button>
                <button class="btn-action btn-csv" id="btn-export-csv"><i class="fas fa-file-csv"></i> CSV</button>
            </div>
        </div>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        ${columns.map(c => `<th onclick="sortTable('${entity}', '${c}')">${c.toUpperCase()}</th>`).join('')}
                        <th>ACTIONS</th>
                    </tr>
                </thead>
                <tbody id="table-body">
                    ${renderTableRows(entity, data)}
                </tbody>
            </table>
        </div>
    `;

    document.getElementById('btn-add-record').onclick = () => openForm(entity);
    document.getElementById('btn-export-csv').onclick = () => exportCSV(entity);
    document.getElementById('table-search').oninput = (e) => filterTable(entity, e.target.value);
}

function renderTableRows(entity, data) {
    if (data.length === 0) return '<tr><td colspan="100" style="text-align:center">Aucune donnée</td></tr>';
    return data.map(item => `
        <tr>
            ${Object.values(item).map(val => `<td>${val}</td>`).join('')}
            <td class="row-actions">
                <button class="action-icon" onclick="viewDetails('${entity}', '${item.id}')"><i class="fas fa-eye"></i></button>
                <button class="action-icon" onclick="openForm('${entity}', '${item.id}')"><i class="fas fa-pen"></i></button>
                <button class="action-icon text-danger" onclick="deleteRecord('${entity}', '${item.id}')"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

// CRUD Logic
window.deleteRecord = function(entity, id) {
    if (confirm("Supprimer définitivement cet élément ?")) {
        state[entity] = state[entity].filter(i => i.id !== id);
        saveState();
        renderView(entity);
    }
};

window.viewDetails = function(entity, id) {
    const item = state[entity].find(i => i.id === id);
    const content = document.getElementById('detail-content');
    content.innerHTML = `
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            ${Object.entries(item).map(([k, v]) => `
                <div class="detail-group">
                    <label style="display:block; font-size:10px; text-transform:uppercase; color:#999; font-weight:bold">${k}</label>
                    <p style="font-size:16px; font-weight:500">${v}</p>
                </div>
            `).join('')}
        </div>
    `;
    document.getElementById('detail-modal').classList.remove('hidden');
};

window.openForm = function(entity, id = null) {
    const isEdit = id !== null;
    const item = isEdit ? state[entity].find(i => i.id === id) : {};
    const schema = state[entity].length > 0 ? Object.keys(state[entity][0]) : ['id', 'name'];

    const form = document.getElementById('data-form');
    document.getElementById('modal-label').innerText = isEdit ? "Modifier l'enregistrement" : "Nouvel enregistrement";

    form.innerHTML = `
        ${schema.map(key => `
            <div class="input-group">
                <label>${key.toUpperCase()}</label>
                <input type="text" name="${key}" value="${item[key] || ''}" ${key === 'id' && isEdit ? 'readonly' : ''} required>
            </div>
        `).join('')}
        <button type="submit" class="btn-primary full-width">Enregistrer</button>
    `;

    document.getElementById('crud-modal').classList.remove('hidden');

    form.onsubmit = function(e) {
        e.preventDefault();
        const fd = new FormData(form);
        const obj = Object.fromEntries(fd.entries());

        if (isEdit) {
            state[entity] = state[entity].map(i => i.id === id ? obj : i);
        } else {
            state[entity].push(obj);
        }

        saveState();
        document.getElementById('crud-modal').classList.add('hidden');
        renderView(entity);
    };
};

// Utilities
function filterTable(entity, term) {
    const filtered = state[entity].filter(item => 
        Object.values(item).some(v => String(v).toLowerCase().includes(term.toLowerCase()))
    );
    document.getElementById('table-body').innerHTML = renderTableRows(entity, filtered);
}

window.sortTable = function(entity, key) {
    state[entity].sort((a, b) => String(a[key]).localeCompare(String(b[key])));
    renderView(entity);
};

function exportCSV(entity) {
    const data = state[entity];
    const header = Object.keys(data[0]).join(',');
    const rows = data.map(obj => Object.values(obj).join(',')).join('\n');
    const csv = header + '\n' + rows;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entity}_export.csv`;
    a.click();
}