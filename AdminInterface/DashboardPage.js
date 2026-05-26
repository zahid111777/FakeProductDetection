const API_BASE = `http://${window.location.hostname || 'localhost'}:8001`;

function getToken() {
    return localStorage.getItem("token");
}

function authHeaders() {
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
    };
}

// ── Auth guard ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    if (!getToken() || localStorage.getItem("role") !== "admin") {
        window.location.href = "LoginPage.html";
        return;
    }
    loadDashboard();
    loadManufacturers();
});

// ── Sidebar navigation ─────────────────────────────────────────────
function showSection(sectionId) {
    document.querySelectorAll(".section").forEach((s) => s.classList.remove("active-section"));
    document.getElementById(sectionId).classList.add("active-section");
    document.querySelectorAll(".sidebar li").forEach((li) => li.classList.remove("active"));
    event.target.classList.add("active");
}

// ── Logout ──────────────────────────────────────────────────────────
document.querySelector(".logout-btn").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "LoginPage.html";
});

// ── Dashboard stats ─────────────────────────────────────────────────
async function loadDashboard() {
    try {
        const res = await fetch(`${API_BASE}/api/admin/dashboard`, { headers: authHeaders() });
        if (res.status === 401) { localStorage.clear(); window.location.href = "LoginPage.html"; return; }
        const data = await res.json();
        document.getElementById("totalCount").innerText = data.total_manufacturers;
        document.getElementById("activeCount").innerText = data.active_manufacturers;
        document.getElementById("disabledCount").innerText = data.disabled_manufacturers;
    } catch {
        console.error("Failed to load dashboard stats");
    }
}

// ── Manufacturers list ──────────────────────────────────────────────
async function loadManufacturers() {
    try {
        const res = await fetch(`${API_BASE}/api/admin/manufacturers`, { headers: authHeaders() });
        if (!res.ok) throw new Error();
        renderManufacturerTable(await res.json());
    } catch {
        console.error("Failed to load manufacturers");
    }
}

function renderManufacturerTable(manufacturers) {
    const table = document.getElementById("manufacturerTable");
    while (table.rows.length > 1) table.deleteRow(1);

    manufacturers.forEach((m) => {
        const row = table.insertRow(-1);
        row.insertCell(0).innerText = m.name;
        row.insertCell(1).innerText = m.email;
        row.insertCell(2).innerText = m.status === "active" ? "Active" : "Disabled";

        const actionCell = row.insertCell(3);

        const toggleBtn = document.createElement("button");
        toggleBtn.innerText = m.status === "active" ? "Disable" : "Enable";
        toggleBtn.className = m.status === "active" ? "disable-btn" : "enable-btn";
        toggleBtn.onclick = () =>
            toggleStatus(m.id, m.status === "active" ? "disabled" : "active", m.name);

        const deleteBtn = document.createElement("button");
        deleteBtn.innerText = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => deleteManufacturer(m.id, m.name);

        actionCell.appendChild(toggleBtn);
        actionCell.appendChild(deleteBtn);
    });
}

// ── Toggle enable / disable ─────────────────────────────────────────
function toggleStatus(id, newStatus, name) {
    const label = newStatus === "disabled" ? "disable" : "enable";
    showConfirmModal(`Are you sure to ${label} "${name}"?`, async () => {
        try {
            const res = await fetch(`${API_BASE}/api/admin/manufacturers/${id}/status`, {
                method: "PUT",
                headers: authHeaders(),
                body: JSON.stringify({ status: newStatus }),
            });
            if (!res.ok) throw new Error();
            showSuccessMessage(`Manufacturer "${name}" status updated`);
            loadDashboard();
            loadManufacturers();
        } catch {
            alert("Failed to update status");
        }
    });
}

// ── Delete manufacturer ─────────────────────────────────────────────
function deleteManufacturer(id, name) {
    showConfirmModal(`Are you sure to delete "${name}"?`, async () => {
        try {
            const res = await fetch(`${API_BASE}/api/admin/manufacturers/${id}`, {
                method: "DELETE",
                headers: authHeaders(),
            });
            if (!res.ok) throw new Error();
            showSuccessMessage(`Manufacturer "${name}" deleted`);
            loadDashboard();
            loadManufacturers();
        } catch {
            alert("Failed to delete manufacturer");
        }
    });
}

// ── Create manufacturer ─────────────────────────────────────────────
async function addManufacturer(event) {
    event.preventDefault();
    const name = document.getElementById("manuName").value;
    const email = document.getElementById("manuEmail").value;
    const password = document.getElementById("manuPassword").value;

    try {
        const res = await fetch(`${API_BASE}/api/admin/manufacturers`, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Creation failed");
        document.querySelector(".form-box").reset();
        showCredentialsModal(data.name, data.email, data.plain_password);
        loadDashboard();
        loadManufacturers();
    } catch (err) {
        alert(err.message || "Failed to create manufacturer");
    }
}

// ── UI helpers ──────────────────────────────────────────────────────
function showSuccessMessage(msg) {
    const el = document.getElementById("successMsg");
    el.innerText = msg;
    el.style.display = "block";
    setTimeout(() => { el.style.display = "none"; }, 2500);
}

function showCredentialsModal(name, email, password) {
    const existing = document.getElementById("credentialsModal");
    if (existing) existing.remove();

    const modal = document.createElement("div");
    modal.id = "credentialsModal";
    modal.className = "confirm-popup";
    modal.style.display = "flex";
    modal.innerHTML = `
        <div class="popup-box" style="max-width:420px;text-align:left;">
            <h3 style="margin:0 0 12px;text-align:center;">Manufacturer Created</h3>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Password:</strong>
                <code style="background:#f0f0f0;padding:2px 8px;border-radius:4px;font-size:1.05em;user-select:all;">${password}</code>
            </p>
            <p style="color:#c00;font-size:0.85em;margin-top:8px;">⚠ Save this password — it cannot be retrieved later.</p>
            <button class="yes-btn" style="width:100%;margin-top:10px;" id="closeCredentials">OK</button>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById("closeCredentials").onclick = () => modal.remove();
}

function showConfirmModal(msg, onConfirm) {
    const modal = document.getElementById("confirmModal");
    document.getElementById("confirmText").innerText = msg;
    modal.style.display = "flex";
    document.getElementById("confirmYes").onclick = () => { modal.style.display = "none"; onConfirm(); };
    document.getElementById("confirmNo").onclick = () => { modal.style.display = "none"; };
}
