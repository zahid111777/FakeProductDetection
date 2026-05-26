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
    if (!getToken() || localStorage.getItem("role") !== "manufacturer") {
        window.location.href = "LoginManu.html";
        return;
    }
    const nameEl = document.getElementById("manuNameDisplay");
    if (nameEl) {
        nameEl.textContent = localStorage.getItem("manufacturerName") || "Manufacturer";
    }
    loadProducts();
});

// ── Logout ──────────────────────────────────────────────────────────
document.querySelector(".logout-btn").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "LoginManu.html";
});

// ── Load products ───────────────────────────────────────────────────
async function loadProducts() {
    try {
        const res = await fetch(`${API_BASE}/api/manufacturer/products`, {
            headers: authHeaders(),
        });
        if (res.status === 401 || res.status === 403) {
            localStorage.clear();
            window.location.href = "LoginManu.html";
            return;
        }
        if (!res.ok) throw new Error();
        renderTable(await res.json());
    } catch {
        console.error("Failed to load products");
    }
}

// ── Render table ────────────────────────────────────────────────────
function renderTable(products) {
    const tbody = document.getElementById("productsTable").querySelector("tbody");
    tbody.innerHTML = "";
    products.forEach((p) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${p.serial_number}</td>
            <td>${p.name}</td>
            <td class="qr-cell"><img src="${API_BASE}${p.qr_code_url}" width="80" height="80"></td>
            <td><button class="download-btn" onclick="downloadQR('${API_BASE}${p.qr_code_url}', '${p.serial_number}')">Download</button></td>
            <td><button class="delete-btn" onclick="deleteProduct(${p.id}, '${p.name}')">Remove</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// ── Download QR code ────────────────────────────────────────────────
function downloadQR(url, serial) {
    fetch(url)
        .then((res) => res.blob())
        .then((blob) => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `${serial}_QR.png`;
            a.click();
            URL.revokeObjectURL(a.href);
        });
}

// ── Add product ─────────────────────────────────────────────────────
document.getElementById("addProductBtn").addEventListener("click", async () => {
    const name = document.getElementById("productName").value.trim();
    if (!name) {
        alert("Enter product name");
        return;
    }
    try {
        const res = await fetch(`${API_BASE}/api/manufacturer/products`, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({ name }),
        });
        if (!res.ok) {
            const d = await res.json();
            throw new Error(d.detail);
        }
        document.getElementById("productName").value = "";
        loadProducts();
    } catch (err) {
        alert(err.message || "Failed to add product");
    }
});

// ── Delete product ──────────────────────────────────────────────────
async function deleteProduct(id, name) {
    if (!confirm(`Remove product "${name}"?`)) return;
    try {
        const res = await fetch(`${API_BASE}/api/manufacturer/products/${id}`, {
            method: "DELETE",
            headers: authHeaders(),
        });
        if (!res.ok) throw new Error();
        loadProducts();
    } catch {
        alert("Failed to remove product");
    }
}

// ── Consignment detail (manufacturer lookup) ───────────────────────
document.getElementById("viewConsignmentBtn").addEventListener("click", async () => {
    const serial = document.getElementById("searchProduct").value.trim();
    const detailsDiv = document.getElementById("consignmentDetails");
    if (!serial) {
        detailsDiv.innerHTML = "Enter a serial number";
        return;
    }
    try {
        const res = await fetch(`${API_BASE}/api/manufacturer/consignment/${encodeURIComponent(serial)}`, {
            headers: authHeaders(),
        });
        if (res.status === 404) {
            detailsDiv.innerHTML = `<p style="color:#d9534f;">Product not found in your consignment.</p>`;
            return;
        }
        if (!res.ok) throw new Error();
        const data = await res.json();

        const scanBadge = data.scanned
            ? `<span class="scan-badge scanned"><i class="fas fa-exclamation-triangle"></i> Scanned (${data.scan_count} time${data.scan_count > 1 ? 's' : ''})</span>`
            : `<span class="scan-badge not-scanned"><i class="fas fa-clock"></i> Not Scanned Yet</span>`;

        detailsDiv.innerHTML = `
            <h3>Consignment Detail — ${data.serial_number}</h3>
            <p><strong>Name:</strong> ${data.product_name}</p>
            <p><strong>Manufacturer:</strong> ${data.manufacturer_name}</p>
            <p><strong>Scan Status:</strong> ${scanBadge}</p>
            ${data.first_scanned_at ? `<p><strong>First Scanned At:</strong> ${data.first_scanned_at}</p>` : ''}
            <p><strong>Blockchain Hash:</strong> <code>${data.blockchain_hash}</code></p>
            <p><strong>Blockchain Valid:</strong> ${data.blockchain_valid ? "✓ Yes" : "✗ No"}</p>
            <p><strong>Registered:</strong> ${data.registered_on}</p>
        `;
    } catch {
        detailsDiv.innerHTML = "Failed to load consignment detail";
    }
});
