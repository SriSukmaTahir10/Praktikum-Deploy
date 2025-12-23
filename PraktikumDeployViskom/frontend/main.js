// --- GANTI URL DI BAWAH INI DENGAN URL HUGGING FACE KAMU ---
// Contoh: const API_URL = "https://srisukma-praktikum-viskom.hf.space/predict";
const API_URL = "https://srisukma-praktikum-viskom.hf.space/predict"; 

const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const statusText = document.getElementById('status');

// 1. Menyalakan Kamera
async function setupCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 640, height: 480 } 
        });
        video.srcObject = stream;
        
        return new Promise((resolve) => {
            video.onloadedmetadata = () => {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                resolve(video);
            };
        });
    } catch (err) {
        statusText.innerText = "Gagal akses kamera: " + err.message;
    }
}

// 2. Mengirim Gambar ke Backend (Fungsi Predict)
async function detectFrame() {
    if (!video.videoWidth) return requestAnimationFrame(detectFrame);

    // Ambil gambar dari video
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    tempCanvas.getContext('2d').drawImage(video, 0, 0);

    // Ubah ke format Blob (file gambar)
    tempCanvas.toBlob(async (blob) => {
        if (!blob) return;

        const formData = new FormData();
        formData.append("file", blob, "frame.jpg");

        try {
            statusText.innerText = "Mendeteksi...";
            const response = await fetch(API_URL, {
                method: "POST",
                body: formData
            });

            if (response.ok) {
                const data = await response.json();
                console.log("Response API:", data);

                if (!data.detections || data.detections.length === 0) {
                    statusText.innerText = "Objek tidak terdeteksi";
                } else {
                    statusText.innerText = "Objek terdeteksi!";
                    drawBoxes(data.detections);
                }

            } else {
                console.error("Error API:", response.status);
            }
        } catch (err) {
            console.error("Gagal connect:", err);
        }
        
        // Loop: Kirim frame berikutnya (beri jeda sedikit agar tidak lag)
        setTimeout(detectFrame, 500); // 500ms = 2 FPS (sesuai saran modul)
    }, 'image/jpeg', 0.8);
}

// 3. Menggambar Kotak (Bounding Box)
function drawBoxes(detections) {
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Bersihkan canvas
    
    detections.forEach(det => {
        const [x1, y1, x2, y2] = det.box;
        const label = `${det.class} (${Math.round(det.confidence * 100)}%)`;

        // Gambar Kotak
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 2;
        ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

        // Gambar Teks Background
        ctx.fillStyle = '#00FF00';
        const textWidth = ctx.measureText(label).width;
        ctx.fillRect(x1, y1 - 20, textWidth + 10, 20);

        // Tulisan Label
        ctx.fillStyle = '#000000';
        ctx.font = '16px Arial';
        ctx.fillText(label, x1 + 5, y1 - 5);
    });
}

// Jalankan aplikasi
setupCamera().then(() => {
    statusText.innerText = "Kamera siap! Memulai deteksi...";
    detectFrame();
});