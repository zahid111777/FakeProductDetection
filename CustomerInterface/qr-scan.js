const API_BASE = `http://${window.location.hostname || 'localhost'}:8001`;

let html5Qrcode = null;
let isProcessing = false;
let isCameraRunning = false;
let resultLocked = false;
let currentRequestId = 0;

// Called when a QR code is decoded
function onScanSuccess(decodedText) {
    console.log("[SCAN] onScanSuccess fired, isProcessing=", isProcessing, "resultLocked=", resultLocked);
    if (isProcessing) { console.log("[SCAN] BLOCKED by isProcessing"); return; }
    isProcessing = true;
    resultLocked = false;

    // Assign a unique ID to this request so stale responses are ignored
    currentRequestId++;
    const thisRequestId = currentRequestId;
    console.log("[SCAN] Starting request ID=", thisRequestId);

    const resultContainer = document.getElementById("scan-result");
    resultContainer.innerHTML = '<div class="loading-msg">Verifying product…</div>';

    // Stop the camera
    stopCamera();

    // Call the backend verification API
    fetch(`${API_BASE}/api/customer/verify/${encodeURIComponent(decodedText)}`)
        .then((res) => res.json())
        .then((data) => {
            console.log("[API] Response received, requestId=", thisRequestId, "currentId=", currentRequestId, "resultLocked=", resultLocked, "verified=", data.verified, "already_scanned=", data.already_scanned);
            // If a newer request was made, or result is already locked, ignore this response
            if (thisRequestId !== currentRequestId) { console.log("[API] IGNORED - stale request"); return; }
            if (resultLocked) { console.log("[API] IGNORED - resultLocked"); return; }

            if (data.verified) {
                console.log("[API] Showing GENUINE result");
                resultLocked = true;
                resultContainer.innerHTML = `
                    <div class="success-msg">
                        <strong>✓ Product is Genuine!</strong><br>
                        <strong>Product:</strong> ${data.product_name}<br>
                        <strong>Serial:</strong> ${data.serial_number}<br>
                        <strong>Manufacturer:</strong> ${data.manufacturer_name}<br>
                        <strong>Blockchain Verified:</strong> ${data.blockchain_valid ? "Yes ✓" : "No ✗"}<br>
                        <strong>Registered:</strong> ${data.registered_on}
                    </div>
                `;
            } else if (data.already_scanned) {
                if (resultLocked) return;
                resultContainer.innerHTML = `
                    <div class="error-msg">
                        <strong>⚠ Counterfeit Alert!</strong><br>
                        This QR code has already been scanned before.<br>
                        <strong>Product:</strong> ${data.product_name}<br>
                        <strong>Serial:</strong> ${data.serial_number}<br>
                        This product may be a <strong>counterfeit</strong> copy.
                    </div>
                `;
            } else {
                if (resultLocked) return;
                resultContainer.innerHTML = `
                    <div class="error-msg">
                        <strong>✗ Warning: Counterfeit Risk!</strong><br>
                        ${data.message}
                    </div>
                `;
            }
            resultContainer.innerHTML += `
                <button class="btn-scan-again" onclick="restartScanner()">
                    <i class="fas fa-redo"></i> Scan Again
                </button>
            `;
            if (!data.verified) {
                setTimeout(() => { isProcessing = false; }, 15000);
            }
        })
        .catch(() => {
            if (thisRequestId !== currentRequestId) return;
            if (resultLocked) return;
            resultContainer.innerHTML = `
                <div class="error-msg">
                    <strong>✗ Verification Failed</strong><br>
                    Could not connect to the verification server.
                </div>
                <button class="btn-scan-again" onclick="restartScanner()">
                    <i class="fas fa-redo"></i> Scan Again
                </button>
            `;
            setTimeout(() => { isProcessing = false; }, 15000);
        });
}

function stopCamera() {
    if (html5Qrcode && isCameraRunning) {
        html5Qrcode.stop().then(() => {
            isCameraRunning = false;
            html5Qrcode.clear();
        }).catch(() => {
            isCameraRunning = false;
        });
    }
}

function restartScanner() {
    console.log("[RESTART] restartScanner called", new Error().stack);
    isProcessing = false;
    resultLocked = false;
    document.getElementById("scan-result").innerHTML = "";
    startCamera();
}

// Start camera directly using Html5Qrcode API (not the widget)
function startCamera() {
    const qrReaderEl = document.getElementById("qr-reader");
    qrReaderEl.innerHTML = "";

    const startBtn = document.getElementById("start-scan-btn");
    const statusEl = document.getElementById("camera-status");

    if (startBtn) startBtn.style.display = "none";
    if (statusEl) {
        statusEl.style.display = "block";
        statusEl.textContent = "Starting camera…";
    }

    html5Qrcode = new Html5Qrcode("qr-reader");

    const config = {
        fps: 20,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        disableFlip: false,
        experimentalFeatures: {
            useBarCodeDetectorIfSupported: true
        }
    };

    html5Qrcode.start(
        { facingMode: "environment" },
        config,
        onScanSuccess,
        () => {} // Ignore scan failures (no QR found in frame)
    ).then(() => {
        isCameraRunning = true;
        if (statusEl) {
            statusEl.textContent = "Camera active — point at a QR code";
            statusEl.style.color = "#22c55e";
        }
    }).catch((err) => {
        // If back camera fails, try any camera
        html5Qrcode.start(
            { facingMode: "user" },
            config,
            onScanSuccess,
            () => {}
        ).then(() => {
            isCameraRunning = true;
            if (statusEl) {
                statusEl.textContent = "Camera active — point at a QR code";
                statusEl.style.color = "#22c55e";
            }
        }).catch((err2) => {
            if (statusEl) {
                statusEl.textContent = "Could not access camera. Please allow camera permission.";
                statusEl.style.color = "#ef4444";
            }
            if (startBtn) startBtn.style.display = "inline-flex";
        });
    });
}

// Exit Scanner
const exitButton = document.getElementById("end-scan-btn");
exitButton.addEventListener("click", function () {
    stopCamera();
    window.location.href = "LandingPage1.html";
});

// Start Camera button
const startBtn = document.getElementById("start-scan-btn");
if (startBtn) {
    startBtn.addEventListener("click", startCamera);
}

// File upload scanning
const fileInput = document.getElementById("qr-file-input");
if (fileInput) {
    fileInput.addEventListener("change", function (e) {
        const file = e.target.files[0];
        if (!file) return;

        // Reset locks so a new upload can proceed even after a genuine result
        isProcessing = false;
        resultLocked = false;

        stopCamera();
        const resultContainer = document.getElementById("scan-result");
        resultContainer.innerHTML = '<div class="loading-msg">Reading QR code from image…</div>';

        const fileScanner = new Html5Qrcode("qr-reader-file");
        fileScanner
            .scanFile(file, true)
            .then((decodedText) => {
                onScanSuccess(decodedText);
            })
            .catch(() => {
                resultContainer.innerHTML = `
                    <div class="error-msg">
                        <strong>✗ Could not read QR code</strong><br>
                        Make sure the image contains a clear QR code.
                    </div>
                `;
                setTimeout(() => { restartScanner(); }, 15000);
            });
        fileInput.value = "";
    });
}

// Auto-start camera on page load
startCamera();

// Watch scan-result div for any external changes
const _observer = new MutationObserver((mutations) => {
    mutations.forEach((m) => {
        console.log("[OBSERVER] scan-result changed! type=", m.type, "resultLocked=", resultLocked, "new content=", document.getElementById("scan-result").innerHTML.substring(0, 80), new Error().stack);
    });
});
_observer.observe(document.getElementById("scan-result"), { childList: true, subtree: true, characterData: true });