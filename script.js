/**
 * CampusCash | Student Money Transfer System
 * Vanilla JavaScript Implementation
 * 
 * "The system uses both modern array methods (map, filter, reduce) as required by the 
 * course notes, and explicit for / for...of loops to demonstrate loop control 
 * structures clearly. This ensures full coverage of JavaScript fundamentals 
 * including iteration, transformation, and aggregation techniques."
 */

// --- 1. State Management (Using Arrays of Objects) ---
let users = [];         
let transactions = [];  
let logs = [];          
let requests = [];      
let currentUser = null; 
let currentView = 'send'; 
let authView = 'signin'; 

// --- 2. Helper Functions ---

const getTimestamp = () => {
    const d = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

/**
 * Calculates service fees based on slab structure
 * Demonstrates: Conditional Statements and Comparison Operators
 */
const calculateFee = (amount) => {
    if (amount < 1) {
        return 0;
    } else if (amount <= 10) {
        return 0.50;
    } else if (amount <= 50) {
        return amount * 0.05;
    } else if (amount <= 200) {
        return amount * 0.04;
    } else {
        let fee = amount * 0.03;
        return Math.min(fee, 15);
    }
};

/**
 * Finds user name by ID or Email
 * Demonstrates: Array .find() method (Section 8.3)
 */
const getUserName = (id) => {
    const u = users.find(u => u.studentId === id || u.email === id);
    return u ? u.name : id;
};

const addLog = (userId, action, details, status) => {
    const user = users.find(u => u.studentId === userId);
    logs.unshift({
        id: Date.now() + Math.random(),
        timestamp: getTimestamp(),
        userId: userId || 'N/A',
        userName: user ? user.name : 'Unknown',
        action,
        details,
        status
    });
    saveData();
};

const saveData = () => {
    localStorage.setItem('cc_users', JSON.stringify(users));
    localStorage.setItem('cc_transactions', JSON.stringify(transactions));
    localStorage.setItem('cc_logs', JSON.stringify(logs));
    localStorage.setItem('cc_requests', JSON.stringify(requests));
};

const loadData = () => {
    const savedUsers = localStorage.getItem('cc_users');
    const savedTx = localStorage.getItem('cc_transactions');
    const savedLogs = localStorage.getItem('cc_logs');
    const savedReq = localStorage.getItem('cc_requests');

    if (!savedUsers) {
        users = [
            { name: 'Admin User', email: 'admin@campus.com', studentId: 'ADMIN001', password: 'admin123', role: 'admin', balance: 0 },
            { name: 'Alice Johnson', email: 'alice@campus.com', studentId: 'STU001', password: 'alice123', role: 'student', balance: 250 },
            { name: 'Bob Smith', email: 'bob@campus.com', studentId: 'STU002', password: 'bob123', role: 'student', balance: 80 },
            { name: 'Carol Davis', email: 'carol@campus.com', studentId: 'STU003', password: 'carol123', role: 'student', balance: 150 }
        ];
    } else {
        users = JSON.parse(savedUsers);
    }

    transactions = savedTx ? JSON.parse(savedTx) : [];
    logs = savedLogs ? JSON.parse(savedLogs) : [];
    requests = savedReq ? JSON.parse(savedReq) : [];

    const session = sessionStorage.getItem('cc_session');
    if (session) {
        currentUser = users.find(u => u.studentId === session);
    }
};

// --- 3. UI Rendering (DOM Manipulation) ---

const render = () => {
    if (!currentUser) {
        renderAuth();
    } else {
        renderApp();
    }
};

const renderAuth = () => {
    const authContainer = document.querySelector('#auth-view-container');
    const appContainer = document.querySelector('#app-main-container');
    
    authContainer.style.display = 'block';
    appContainer.style.display = 'none';

    const signinBox = document.querySelector('#signin-box');
    const signupBox = document.querySelector('#signup-box');

    if (authView === 'signin') {
        signinBox.style.display = 'block';
        signupBox.style.display = 'none';
    } else {
        signinBox.style.display = 'none';
        signupBox.style.display = 'block';
    }
};

const renderApp = () => {
    const authContainer = document.querySelector('#auth-view-container');
    const appContainer = document.querySelector('#app-main-container');
    
    authContainer.style.display = 'none';
    appContainer.style.display = 'block';

    renderNav();

    const sendView = document.querySelector('#view-send');
    const receiveView = document.querySelector('#view-receive');
    const requestsView = document.querySelector('#view-requests');
    const adminView = document.querySelector('#view-admin');

    // Demonstrates: Array .forEach() method (Section 8.3)
    [sendView, receiveView, requestsView, adminView].forEach(v => {
        if (v) v.style.display = 'none';
    });

    if (currentUser.role === 'admin') {
        if (adminView) adminView.style.display = 'block';
        renderAdminDashboard();
    } else {
        if (currentView === 'send') {
            sendView.style.display = 'grid';
            renderSendView();
        } else if (currentView === 'receive') {
            receiveView.style.display = 'grid';
            renderReceiveView();
        } else if (currentView === 'requests') {
            requestsView.style.display = 'grid';
            renderRequestsView();
        }
    }
};

/**
 * Renders Navigation
 * Demonstrates: for...of loop (Section 5.2)
 */
const renderNav = () => {
    const navLinks = document.querySelector('#nav-links');
    if (!navLinks) return;

    navLinks.innerHTML = ''; 
    
    if (currentUser.role === 'student') {
        const views = [
            { id: 'send', label: 'Send Money' },
            { id: 'receive', label: 'Receive History' },
            { id: 'requests', label: 'Requests' }
        ];

        // Explicit Loop for navigation buttons
        for (const v of views) {
            const btn = document.createElement('button');
            btn.className = `btn ${currentView === v.id ? 'btn-primary' : 'btn-outline'}`;
            btn.textContent = v.label;
            btn.addEventListener('click', () => switchView(v.id));
            navLinks.appendChild(btn);
        }
    } else {
        const btn = document.createElement('button');
        btn.className = 'btn btn-primary';
        btn.textContent = 'Admin Panel';
        navLinks.appendChild(btn);
    }

    const logoutBtn = document.createElement('button');
    logoutBtn.className = 'btn btn-outline';
    logoutBtn.textContent = 'Logout';
    logoutBtn.addEventListener('click', logout);
    navLinks.appendChild(logoutBtn);
};

/**
 * Renders Send Money View
 * Demonstrates: Array .filter() and .map() methods (Section 8.3)
 */
const renderSendView = () => {
    document.querySelector('#wallet-balance').textContent = `$${currentUser.balance.toFixed(2)}`;
    document.querySelector('#user-id-display').textContent = currentUser.studentId;

    const outgoingTable = document.querySelector('#outgoing-transactions-body');
    
    // Modern Transformation Technique: filter and map
    const myOutgoing = transactions.filter(tx => tx.senderId === currentUser.studentId && tx.status === 'Success');
    
    if (myOutgoing.length === 0) {
        outgoingTable.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 2rem;">No outgoing transfers yet</td></tr>';
    } else {
        outgoingTable.innerHTML = myOutgoing.map(tx => `
            <tr>
                <td>${getUserName(tx.receiverId)}</td>
                <td style="color: var(--error)">-$${tx.amount.toFixed(2)}</td>
                <td>$${tx.fee.toFixed(2)}</td>
                <td>${tx.timestamp}</td>
            </tr>
        `).join('');
    }
};

/**
 * Renders Receiver History View
 * Demonstrates: Array .reduce() method (Section 8.3)
 */
const renderReceiveView = () => {
    const incomingTable = document.querySelector('#incoming-transactions-body');
    const myIncoming = transactions.filter(tx => tx.receiverId === currentUser.studentId && tx.status === 'Success');
    
    // Modern Aggregation Technique: reduce
    const totalReceived = myIncoming.reduce((sum, tx) => sum + tx.amount, 0);

    document.querySelector('#receive-balance').textContent = `$${currentUser.balance.toFixed(2)}`;
    document.querySelector('#total-received').textContent = `$${totalReceived.toFixed(2)}`;
    document.querySelector('#incoming-count').textContent = myIncoming.length;

    if (myIncoming.length === 0) {
        incomingTable.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 2rem;">No incoming transfers yet</td></tr>';
    } else {
        incomingTable.innerHTML = myIncoming.map(tx => `
            <tr>
                <td>${getUserName(tx.senderId)}</td>
                <td style="color: var(--success); font-weight: 600;">+$${tx.amount.toFixed(2)}</td>
                <td>${tx.timestamp}</td>
                <td><span class="status-pill status-success">Success</span></td>
            </tr>
        `).join('');
    }
};

/**
 * Renders Requests View
 * Demonstrates: Complex iteration using for...of loop
 */
const renderRequestsView = () => {
    const requestsTable = document.querySelector('#requests-table-body');
    requestsTable.innerHTML = ''; 
    
    const myReqs = [];
    // Explicit Loop: for...of
    for (const r of requests) {
        if (r.fromUserId === currentUser.studentId || r.toUserId === currentUser.studentId) {
            myReqs.push(r);
        }
    }

    if (myReqs.length === 0) {
        requestsTable.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">No money requests</td></tr>';
    } else {
        for (const req of myReqs) {
            const isFromMe = req.fromUserId === currentUser.studentId;
            const otherUser = isFromMe ? req.toUserId : req.fromUserId;
            const canAction = !isFromMe && req.status === 'Pending';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${isFromMe ? 'Sent' : 'Received'}</td>
                <td>${getUserName(otherUser)}</td>
                <td>$${req.amount.toFixed(2)}</td>
                <td><span class="status-pill status-${req.status.toLowerCase()}">${req.status}</span></td>
                <td class="action-cell"></td>
            `;

            if (canAction) {
                const cell = tr.querySelector('.action-cell');
                const div = document.createElement('div');
                div.style.display = 'flex';
                div.style.gap = '0.5rem';

                const acceptBtn = document.createElement('button');
                acceptBtn.className = 'btn btn-primary';
                acceptBtn.style.cssText = 'padding: 0.25rem 0.5rem; font-size: 0.7rem;';
                acceptBtn.textContent = 'Accept';
                acceptBtn.addEventListener('click', () => handleRequestAction(req.id, 'Accepted'));

                const declineBtn = document.createElement('button');
                declineBtn.className = 'btn btn-outline';
                declineBtn.style.cssText = 'padding: 0.25rem 0.5rem; font-size: 0.7rem;';
                declineBtn.textContent = 'Decline';
                declineBtn.addEventListener('click', () => handleRequestAction(req.id, 'Declined'));

                div.appendChild(acceptBtn);
                div.appendChild(declineBtn);
                cell.appendChild(div);
            } else {
                tr.querySelector('.action-cell').textContent = '-';
            }
            requestsTable.appendChild(tr);
        }
    }
};

/**
 * Renders Admin Dashboard
 * Demonstrates: Mix of methods and loops
 */
const renderAdminDashboard = () => {
    const successfulTx = transactions.filter(tx => tx.status === 'Success');
    const totalFees = successfulTx.reduce((sum, tx) => sum + tx.fee, 0);
    const students = users.filter(u => u.role === 'student');

    document.querySelector('#admin-total-fees').textContent = `$${totalFees.toFixed(2)}`;
    document.querySelector('#admin-total-users').textContent = `${students.length} Students`;
    document.querySelector('#admin-success-tx').textContent = successfulTx.length;
    document.querySelector('#admin-failed-tx').textContent = transactions.length - successfulTx.length;

    // System Transactions Table: Modern map (Transformation)
    const sysTxBody = document.querySelector('#admin-transactions-body');
    sysTxBody.innerHTML = transactions.map((tx, idx) => `
        <tr>
            <td>${transactions.length - idx}</td>
            <td>${getUserName(tx.senderId)}</td>
            <td>${getUserName(tx.receiverId)}</td>
            <td>$${tx.amount.toFixed(2)}</td>
            <td>$${tx.fee.toFixed(2)}</td>
            <td>$${tx.totalDeducted.toFixed(2)}</td>
            <td><span class="status-pill ${tx.status === 'Success' ? 'status-success' : 'status-failed'}">${tx.status}</span></td>
            <td>${tx.timestamp}</td>
        </tr>
    `).join('');

    // System Logs Table: Standard for loop (Iteration)
    const sysLogsBody = document.querySelector('#admin-logs-body');
    let logsHtml = '';
    for (let i = 0; i < logs.length; i++) {
        const log = logs[i];
        logsHtml += `
            <tr>
                <td>[${log.timestamp}]</td>
                <td>${log.userName}</td>
                <td><strong>${log.action}</strong></td>
                <td>${log.details}</td>
                <td><span class="status-pill ${log.status === 'Success' ? 'status-success' : 'status-failed'}">${log.status}</span></td>
            </tr>
        `;
    }
    sysLogsBody.innerHTML = logsHtml;

    // User Management Table: for...of loop (Iteration)
    const userMgmtBody = document.querySelector('#admin-users-body');
    let usersHtml = '';
    for (const u of students) {
        usersHtml += `
            <tr>
                <td>${u.name}</td>
                <td>${u.studentId}</td>
                <td>${u.email}</td>
                <td style="font-weight: 600;">$${u.balance.toFixed(2)}</td>
            </tr>
        `;
    }
    userMgmtBody.innerHTML = usersHtml;
};

// --- 4. Event Handlers ---

window.switchView = (view) => {
    currentView = view;
    render();
};

window.switchAuthView = (view) => {
    authView = view;
    render();
};

window.logout = () => {
    if (currentUser) {
        addLog(currentUser.studentId, 'LOGOUT', 'User logged out', 'Success');
    }
    currentUser = null;
    sessionStorage.removeItem('cc_session');
    render();
};

window.handleLogin = (e) => {
    e.preventDefault();
    const id = document.querySelector('#login-id').value;
    const password = document.querySelector('#login-password').value;
    const errorEl = document.querySelector('#login-error');
    
    errorEl.textContent = '';
    
    // Explicit Loop: for...of search
    let foundUser = null;
    for (const u of users) {
        if ((u.email === id || u.studentId === id) && u.password === password) {
            foundUser = u;
            break; 
        }
    }

    if (foundUser) {
        currentUser = foundUser;
        sessionStorage.setItem('cc_session', foundUser.studentId);
        addLog(foundUser.studentId, 'LOGIN', 'Login Success', 'Success');
        render();
    } else {
        addLog(id || 'Unknown', 'LOGIN', 'Invalid credentials', 'Failed');
        errorEl.textContent = 'Invalid email/student ID or password';
        errorEl.style.display = 'block';
    }
};

window.handleSignup = (e) => {
    e.preventDefault();
    const name = document.querySelector('#signup-name').value;
    const email = document.querySelector('#signup-email').value;
    const studentId = document.querySelector('#signup-id').value;
    const password = document.querySelector('#signup-password').value;
    const errorEl = document.querySelector('#signup-error');

    errorEl.textContent = '';
    
    // Modern Array Method: .some()
    if (users.some(u => u.email === email || u.studentId === studentId)) {
        errorEl.textContent = 'User already exists';
        errorEl.style.display = 'block';
        return;
    }

    const newUser = { name, email, studentId, password, role: 'student', balance: 100 };
    users.push(newUser);
    saveData();
    addLog(newUser.studentId, 'SIGNUP', 'Account created', 'Success');
    
    currentUser = newUser;
    sessionStorage.setItem('cc_session', newUser.studentId);
    render();
};

window.handleSendMoney = (e) => {
    e.preventDefault();
    const receiverInput = document.querySelector('#send-receiver-id').value;
    const amount = parseFloat(document.querySelector('#send-amount').value);
    const errorEl = document.querySelector('#send-error');
    const successEl = document.querySelector('#send-success');
    
    errorEl.style.display = 'none';
    successEl.style.display = 'none';

    if (amount < 1) {
        showError('send-error', "Minimum $1.00");
        return;
    }

    const receiver = users.find(u => u.email === receiverInput || u.studentId === receiverInput);
    if (!receiver) {
        showError('send-error', "Receiver not found");
        return;
    }

    if (receiver.studentId === currentUser.studentId) {
        showError('send-error', "Self-transfer not allowed");
        return;
    }

    const fee = calculateFee(amount);
    const totalDeduction = amount + fee;

    if (currentUser.balance < totalDeduction) {
        showError('send-error', "Insufficient balance");
        return;
    }

    currentUser.balance -= totalDeduction;
    receiver.balance += amount;

    transactions.unshift({
        id: 'TXN' + Date.now(),
        senderId: currentUser.studentId,
        receiverId: receiver.studentId,
        amount, fee, totalDeducted: totalDeduction,
        status: 'Success',
        timestamp: getTimestamp()
    });

    saveData();
    addLog(currentUser.studentId, 'TRANSFER', `Sent $${amount} to ${receiver.name}`, 'Success');

    successEl.textContent = `Successfully sent $${amount.toFixed(2)}`;
    successEl.style.display = 'block';
    e.target.reset();
    render();
};

window.handleRequestMoney = (e) => {
    e.preventDefault();
    const targetId = document.querySelector('#request-target-id').value;
    const amount = parseFloat(document.querySelector('#request-amount').value);
    
    const target = users.find(u => u.email === targetId || u.studentId === targetId);
    if (!target) {
        showError('request-error', "Target not found");
        return;
    }

    requests.unshift({
        id: 'REQ' + Date.now(),
        fromUserId: currentUser.studentId,
        toUserId: target.studentId,
        amount,
        status: 'Pending',
        timestamp: getTimestamp()
    });

    saveData();
    document.querySelector('#request-success').textContent = "Request sent!";
    document.querySelector('#request-success').style.display = 'block';
    e.target.reset();
    render();
};

window.handleRequestAction = (reqId, newStatus) => {
    const req = requests.find(r => r.id === reqId);
    if (!req) return;

    if (newStatus === 'Accepted') {
        const amount = req.amount;
        const fee = calculateFee(amount);
        const total = amount + fee;

        if (currentUser.balance < total) {
            alert("Insufficient balance!");
            return;
        }

        const receiver = users.find(u => u.studentId === req.fromUserId);
        currentUser.balance -= total;
        receiver.balance += amount;

        transactions.unshift({
            id: 'TXN' + Date.now(),
            senderId: currentUser.studentId,
            receiverId: receiver.studentId,
            amount, fee, totalDeducted: total,
            status: 'Success',
            timestamp: getTimestamp()
        });
        req.status = 'Accepted';
    } else {
        req.status = 'Declined';
    }

    saveData();
    render();
};

const showError = (id, msg) => {
    const el = document.querySelector('#' + id);
    el.textContent = msg;
    el.style.display = 'block';
};

window.updateFeeEstimation = () => {
    const amount = parseFloat(document.querySelector('#send-amount').value) || 0;
    const feeEl = document.querySelector('#fee-estimation');
    if (amount > 0) {
        feeEl.textContent = `Estimated Fee: $${calculateFee(amount).toFixed(2)}`;
        feeEl.style.display = 'block';
    } else {
        feeEl.style.display = 'none';
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    render();

    // Attach Listeners
    const loginForm = document.querySelector('#login-form');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);

    const signupForm = document.querySelector('#signup-form');
    if (signupForm) signupForm.addEventListener('submit', handleSignup);

    const sendForm = document.querySelector('#send-money-form');
    if (sendForm) sendForm.addEventListener('submit', handleSendMoney);

    const requestForm = document.querySelector('#request-money-form');
    if (requestForm) requestForm.addEventListener('submit', handleRequestMoney);

    const toSignup = document.querySelector('#to-signup');
    if (toSignup) toSignup.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthView('signup');
    });

    const toSignin = document.querySelector('#to-signin');
    if (toSignin) toSignin.addEventListener('click', (e) => {
        e.preventDefault();
        switchAuthView('signin');
    });

    const sendAmountInput = document.querySelector('#send-amount');
    if (sendAmountInput) sendAmountInput.addEventListener('input', updateFeeEstimation);
});
