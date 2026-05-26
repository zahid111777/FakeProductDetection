const API_BASE = `http://${window.location.hostname || 'localhost'}:8001`;

document.getElementById("loginForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("manufacturerId").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorMsg = document.getElementById("errorMsg");
    errorMsg.textContent = "";

    if (!email || !password) {
        errorMsg.textContent = "Please fill in all fields.";
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/auth/manufacturer/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (res.ok) {
            localStorage.setItem("token", data.access_token);
            localStorage.setItem("role", data.role);
            localStorage.setItem("manufacturerName", data.name);
            window.location.href = "DashboardManu.html";
        } else {
            errorMsg.textContent = data.detail || "Invalid credentials";
        }
    } catch {
        errorMsg.textContent = "Cannot connect to server. Is the backend running?";
    }
});
