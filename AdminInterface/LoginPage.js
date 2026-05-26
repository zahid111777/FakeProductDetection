const API_BASE = `http://${window.location.hostname || 'localhost'}:8001`;

document.getElementById("adminLoginForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const errorMsg = document.getElementById("error-msg");
    errorMsg.textContent = "";

    try {
        const res = await fetch(`${API_BASE}/api/auth/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (res.ok) {
            localStorage.setItem("token", data.access_token);
            localStorage.setItem("role", data.role);
            window.location.href = "DashboardPage.html";
        } else {
            errorMsg.textContent = data.detail || "Invalid credentials";
        }
    } catch {
        errorMsg.textContent = "Cannot connect to server. Is the backend running?";
    }
});
