const STORAGE_KEYS = {
    airdrops: 'at_airdrops',
    tasks: 'at_tasks',
    wallets: 'at_wallets'
};

const DEFAULT_AIRDROPS = [
    { id: 1, name: 'LayerZero', network: 'Multi-Chain', wallets: 5, status: 'Active', notes: 'Bridge + Swap daily' },
    { id: 2, name: 'zkSync', network: 'ZkSync', wallets: 3, status: 'Active', notes: 'SyncSwap + Mute' },
    { id: 3, name: 'Starknet', network: 'Starknet', wallets: 4, status: 'Active', notes: 'JediSwap + 10K' },
    { id: 4, name: 'Scroll', network: 'Scroll', wallets: 2, status: 'Pending', notes: 'Testnet phase' },
    { id: 5, name: 'Linea', network: 'Linea', wallets: 3, status: 'Active', notes: 'Voyage campaign' },
    { id: 6, name: 'Base', network: 'Base', wallets: 2, status: 'Active', notes: 'Aerodrome + Uniswap' },
    { id: 7, name: 'Cascade', network: 'Multi-Chain', wallets: 1, status: 'Active', notes: 'Private Beta - invite only' },
    { id: 8, name: 'Hyperliquid', network: 'Ethereum', wallets: 1, status: 'Claimed', notes: 'Already claimed' },
    { id: 9, name: 'Grass', network: 'Multi-Chain', wallets: 1, status: 'Active', notes: 'Bandwidth sharing DePIN' },
    { id: 10, name: 'Hivello', network: 'Multi-Chain', wallets: 1, status: 'Pending', notes: 'DePIN mining aggregator' },
];

const DEFAULT_TASKS = [
    { id: 1, text: 'LayerZero - Bridge ETH', completed: false },
    { id: 2, text: 'zkSync - Swap on SyncSwap', completed: false },
    { id: 3, text: 'Starknet - Mint NFT', completed: false },
    { id: 4, text: 'Linea - Complete Voyage task', completed: false },
    { id: 5, text: 'Base - Add liquidity on Aerodrome', completed: false },
    { id: 6, text: 'Scroll - Testnet interaction', completed: false },
    { id: 7, text: 'Cascade - Check invite status', completed: false },
    { id: 8, text: 'Grass - Verify node running', completed: false },
    { id: 9, text: 'Hivello - Check earnings dashboard', completed: false },
    { id: 10, text: 'Check Discord for new opportunities', completed: false },
];

const DEFAULT_WALLETS = [
    { id: 1, name: 'MetaMask Main', address: '0x1234...abcd', icon: '\u{1F98A}' },
    { id: 2, name: 'Phantom SOL', address: '7xKp...mNq2', icon: '\u{1F47B}' },
    { id: 3, name: 'Rabby DeFi', address: '0x5678...efgh', icon: '\u{1F430}' },
    { id: 4, name: 'OKX Wallet', address: '0x9abc...ijkl', icon: '\u{1F535}' },
    { id: 5, name: 'Trust Wallet', address: '0xdef0...mnop', icon: '\u{1F6E1}' },
    { id: 6, name: 'Rainbow ETH', address: '0x1357...qrst', icon: '\u{1F308}' },
];

function loadData(key, defaults) {
    const data = localStorage.getItem(key);
    if (data) return JSON.parse(data);
    saveData(key, defaults);
    return defaults;
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

let airdrops = loadData(STORAGE_KEYS.airdrops, DEFAULT_AIRDROPS);
let tasks = loadData(STORAGE_KEYS.tasks, DEFAULT_TASKS);
let wallets = loadData(STORAGE_KEYS.wallets, DEFAULT_WALLETS);
let currentFilter = 'all';
let editingAirdropId = null;

function init() {
    renderDashboard();
    renderAirdropsTable();
    renderTasks();
    renderWallets();
    setupEventListeners();
}

function setupEventListeners() {
    document.querySelectorAll('.nav-links li').forEach(item => {
        item.addEventListener('click', () => {
            const tab = item.dataset.tab;
            switchTab(tab);
        });
    });

    document.getElementById('addAirdropBtn').addEventListener('click', () => openModal());
    document.getElementById('addTaskBtn').addEventListener('click', () => addTask());
    document.getElementById('addWalletBtn').addEventListener('click', () => addWallet());
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalCancel').addEventListener('click', closeModal);
    document.getElementById('modalSave').addEventListener('click', saveAirdrop);
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModal();
    });

    document.getElementById('searchInput').addEventListener('input', (e) => {
        renderAirdropsTable(e.target.value);
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderAirdropsTable(document.getElementById('searchInput').value);
        });
    });
}

function switchTab(tab) {
    document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
    document.querySelector(`.nav-links li[data-tab="${tab}"]`).classList.add('active');
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');

    const titles = {
        dashboard: { title: 'Dashboard', subtitle: 'Track your airdrops and daily tasks' },
        airdrops: { title: 'Airdrops', subtitle: 'Manage your airdrop portfolio' },
        tasks: { title: 'Daily Tasks', subtitle: 'Complete your daily airdrop checklist' },
        wallets: { title: 'Wallets', subtitle: 'Manage your connected wallets' }
    };
    document.getElementById('page-title').textContent = titles[tab].title;
    document.getElementById('page-subtitle').textContent = titles[tab].subtitle;
}

function renderDashboard() {
    const activeCount = airdrops.filter(a => a.status === 'Active').length;
    const claimedCount = airdrops.filter(a => a.status === 'Claimed').length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const totalWallets = wallets.length;

    document.getElementById('stat-wallets').textContent = totalWallets;
    document.getElementById('stat-active').textContent = activeCount;
    document.getElementById('stat-tasks').textContent = completedTasks;
    document.getElementById('stat-claimed').textContent = claimedCount;

    const recentList = document.getElementById('recent-activity');
    const recent = airdrops.slice(0, 5);
    document.getElementById('recent-count').textContent = recent.length;
    recentList.innerHTML = recent.map(a => `
        <div class="activity-item">
            <div class="activity-dot ${a.status.toLowerCase()}"></div>
            <div class="activity-info">
                <div class="activity-name">${a.name}</div>
                <div class="activity-meta">${a.network} &bull; ${a.wallets} wallets</div>
            </div>
            <span class="status-badge ${a.status.toLowerCase()}">${a.status}</span>
        </div>
    `).join('');

    const dashboardTasks = document.getElementById('dashboard-tasks');
    const todayTasks = tasks.slice(0, 5);
    const progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
    document.getElementById('task-progress').textContent = `${completedTasks}/${tasks.length}`;
    document.getElementById('task-progress-bar').style.width = `${progress}%`;
    dashboardTasks.innerHTML = todayTasks.map(t => `
        <div class="task-item">
            <div class="task-checkbox ${t.completed ? 'checked' : ''}" onclick="toggleTask(${t.id})"></div>
            <span class="task-text ${t.completed ? 'completed' : ''}">${t.text}</span>
        </div>
    `).join('');
}

function renderAirdropsTable(searchTerm = '') {
    const tbody = document.getElementById('airdrop-table-body');
    let filtered = airdrops;

    if (currentFilter !== 'all') {
        filtered = filtered.filter(a => a.status === currentFilter);
    }

    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(a =>
            a.name.toLowerCase().includes(term) ||
            a.network.toLowerCase().includes(term)
        );
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 40px; color: var(--text-muted);">
                    No airdrops found. Click "+ Add Airdrop" to get started.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(a => `
        <tr>
            <td>
                <strong>${a.name}</strong>
                ${a.notes ? `<br><small style="color: var(--text-muted)">${a.notes}</small>` : ''}
            </td>
            <td><span class="network-badge">${a.network}</span></td>
            <td>${a.wallets}</td>
            <td><span class="status-badge ${a.status.toLowerCase()}">${a.status}</span></td>
            <td>
                <div class="actions-cell">
                    <button class="btn btn-secondary btn-sm" onclick="editAirdrop(${a.id})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteAirdrop(${a.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderTasks() {
    const list = document.getElementById('task-list');
    if (tasks.length === 0) {
        list.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">No tasks yet. Add your first daily task!</p>';
        return;
    }
    list.innerHTML = tasks.map(t => `
        <div class="task-item">
            <div class="task-checkbox ${t.completed ? 'checked' : ''}" onclick="toggleTask(${t.id})"></div>
            <span class="task-text ${t.completed ? 'completed' : ''}">${t.text}</span>
            <button class="task-delete" onclick="deleteTask(${t.id})">&times;</button>
        </div>
    `).join('');
}

function renderWallets() {
    const grid = document.getElementById('wallet-grid');
    grid.innerHTML = wallets.map(w => `
        <div class="wallet-card">
            <div class="wallet-icon">${w.icon}</div>
            <div class="wallet-name">${w.name}</div>
            <div class="wallet-address">${w.address}</div>
        </div>
    `).join('');
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveData(STORAGE_KEYS.tasks, tasks);
        renderTasks();
        renderDashboard();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveData(STORAGE_KEYS.tasks, tasks);
    renderTasks();
    renderDashboard();
}

function addTask() {
    const text = prompt('Enter task description:');
    if (text && text.trim()) {
        tasks.push({
            id: Date.now(),
            text: text.trim(),
            completed: false
        });
        saveData(STORAGE_KEYS.tasks, tasks);
        renderTasks();
        renderDashboard();
    }
}

function addWallet() {
    const name = prompt('Wallet name:');
    if (!name) return;
    const address = prompt('Wallet address (short):');
    wallets.push({
        id: Date.now(),
        name: name.trim(),
        address: address ? address.trim() : '0x0000...0000',
        icon: '\u{1F4B3}'
    });
    saveData(STORAGE_KEYS.wallets, wallets);
    renderWallets();
    renderDashboard();
}

function openModal(id = null) {
    editingAirdropId = id;
    const modal = document.getElementById('modalOverlay');
    const title = document.getElementById('modalTitle');

    if (id) {
        const airdrop = airdrops.find(a => a.id === id);
        title.textContent = 'Edit Airdrop';
        document.getElementById('airdropName').value = airdrop.name;
        document.getElementById('airdropNetwork').value = airdrop.network;
        document.getElementById('airdropWallets').value = airdrop.wallets;
        document.getElementById('airdropStatus').value = airdrop.status;
        document.getElementById('airdropNotes').value = airdrop.notes || '';
    } else {
        title.textContent = 'Add New Airdrop';
        document.getElementById('airdropName').value = '';
        document.getElementById('airdropNetwork').value = 'Multi-Chain';
        document.getElementById('airdropWallets').value = '1';
        document.getElementById('airdropStatus').value = 'Active';
        document.getElementById('airdropNotes').value = '';
    }

    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    editingAirdropId = null;
}

function saveAirdrop() {
    const name = document.getElementById('airdropName').value.trim();
    const network = document.getElementById('airdropNetwork').value;
    const walletsCount = parseInt(document.getElementById('airdropWallets').value) || 1;
    const status = document.getElementById('airdropStatus').value;
    const notes = document.getElementById('airdropNotes').value.trim();

    if (!name) {
        alert('Please enter an airdrop name');
        return;
    }

    if (editingAirdropId) {
        const airdrop = airdrops.find(a => a.id === editingAirdropId);
        airdrop.name = name;
        airdrop.network = network;
        airdrop.wallets = walletsCount;
        airdrop.status = status;
        airdrop.notes = notes;
    } else {
        airdrops.push({
            id: Date.now(),
            name,
            network,
            wallets: walletsCount,
            status,
            notes
        });
    }

    saveData(STORAGE_KEYS.airdrops, airdrops);
    closeModal();
    renderAirdropsTable();
    renderDashboard();
}

function editAirdrop(id) {
    openModal(id);
}

function deleteAirdrop(id) {
    if (confirm('Are you sure you want to delete this airdrop?')) {
        airdrops = airdrops.filter(a => a.id !== id);
        saveData(STORAGE_KEYS.airdrops, airdrops);
        renderAirdropsTable();
        renderDashboard();
    }
}

document.addEventListener('DOMContentLoaded', init);
