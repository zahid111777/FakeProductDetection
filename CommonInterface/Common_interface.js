document.addEventListener("DOMContentLoaded", function () {

    // Admin Card
    document.getElementById("adminCard").addEventListener("click", function () {
        window.location.href = "../AdminInterface/LoginPage.html";
    });

    // Manufacturer Card
    document.getElementById("manufacturerCard").addEventListener("click", function () {
        window.location.href = "../ManufacturerInterface/LoginManu.html";
    });

    // Customer Card
    document.getElementById("customerCard").addEventListener("click", function () {
        window.location.href = "../CustomerInterface/QrScannerPage2.html";
    });

    // Hero Scan Product button
    document.getElementById("scanProductBtn").addEventListener("click", function () {
        window.location.href = "../CustomerInterface/QrScannerPage2.html";
    });

    // Hero Login as Business button
    document.getElementById("loginBusinessBtn").addEventListener("click", function () {
        window.location.href = "../ManufacturerInterface/LoginManu.html";
    });

    // Mobile menu toggle
    const mobileBtn = document.getElementById("mobileMenuBtn");
    if (mobileBtn) {
        mobileBtn.addEventListener("click", function () {
            const links = document.querySelector(".nav-links");
            links.style.display = links.style.display === "flex" ? "none" : "flex";
            links.style.flexDirection = "column";
            links.style.position = "absolute";
            links.style.top = "64px";
            links.style.left = "0";
            links.style.right = "0";
            links.style.background = "#0f172a";
            links.style.padding = "20px";
            links.style.gap = "16px";
        });
    }
});
