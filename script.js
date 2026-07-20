const videoElement = document.getElementById('webcam');
const hiddenCanvas = document.getElementById('hiddenCanvas');
const statusBadge = document.getElementById('statusBadge');

let isCapturing = false;
let currentPhotoIndex = 0;

// 1. Inisialisasi Deteksi Tangan (MediaPipe Hands)
const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});

hands.onResults(onResults);

// Setup Kamera Resolusi Tinggi
const camera = new Camera(videoElement, {
  onFrame: async () => { await hands.send({ image: videoElement }); },
  width: 1280, height: 960
});
camera.start();

// 2. Logika Deteksi Gesture Peace ✌️
function onResults(results) {
  if (isCapturing) return;

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];
    
    const isIndexUp = landmarks[8].y < landmarks[6].y;
    const isMiddleUp = landmarks[12].y < landmarks[10].y;
    const isRingDown = landmarks[16].y > landmarks[14].y;
    const isPinkyDown = landmarks[20].y > landmarks[18].y;

    if (isIndexUp && isMiddleUp && isRingDown && isPinkyDown) {
      triggerAutoCapture();
    }
  }
}

// 3. Eksekusi Ambil Foto dengan Jeda 0.5 Detik (Tanpa Menampilkan Angka)
async function triggerAutoCapture() {
  isCapturing = true;
  statusBadge.innerText = "✌️ Gesture Terdeteksi!";
  videoElement.classList.add('video-blur');

  // Jeda 0.5 detik (500 milidetik) dijalankan diam-diam tanpa memunculkan overlay angka di layar
  await new Promise(r => setTimeout(r, 500)); 

  // Efek Flash Kamera
  videoElement.classList.remove('video-blur');
  videoElement.classList.add('flash-active');

  // Ambil Gambar
  captureFrame(currentPhotoIndex);
  currentPhotoIndex = (currentPhotoIndex + 1) % 4;
  
  setTimeout(() => {
    videoElement.classList.remove('flash-active');
    statusBadge.innerText = "Mencari gesture ✌️...";
    isCapturing = false;
  }, 1500);
}

// Capture tanpa Mirror di Hasil Cetakan
function captureFrame(index) {
  const ctx = hiddenCanvas.getContext('2d');
  hiddenCanvas.width = videoElement.videoWidth || 1280;
  hiddenCanvas.height = videoElement.videoHeight || 960;
  
  // Filter blur estetik disimpan permanen pada file hasil cetak foto
  ctx.filter = 'blur(8px) contrast(1.15) brightness(0.95)';
  ctx.drawImage(videoElement, 0, 0, hiddenCanvas.width, hiddenCanvas.height);

  const photoUrl = hiddenCanvas.toDataURL('image/png');
  const container = document.getElementById(`slotCont${index}`);
  
  // Masukkan gambar asli
  container.innerHTML = `<img src="${photoUrl}" alt="Pose ${index + 1}">`;
}

// 4. Kustomisasi Studio, Motif & Musik
function setPattern(patternType, btn) {
  document.querySelectorAll('#patternGroup .btn-opt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  let patternStyle = 'none';

  if (patternType === 'checkerboard') {
    patternStyle = 'repeating-conic-gradient(rgba(0,0,0,0.06) 0% 25%, transparent 0% 50%) 50% / 20px 20px';
  } else if (patternType === 'dots') {
    patternStyle = 'radial-gradient(rgba(0,0,0,0.12) 15%, transparent 16%) 0 0 / 16px 16px';
  } else if (patternType === 'stripes') {
    patternStyle = 'repeating-linear-gradient(45deg, rgba(0,0,0,0.05), rgba(0,0,0,0.05) 10px, transparent 10px, transparent 20px)';
  } else if (patternType === 'gradient') {
    patternStyle = 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #feada6 100%)';
  }

  document.documentElement.style.setProperty('--frame-pattern', patternStyle);
}

function setFrameColor(color, el) {
  document.documentElement.style.setProperty('--frame-color', color);
  document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
  el.classList.add('active');
  document.documentElement.style.setProperty('--text-color', color === '#222222' ? '#ffffff' : '#333333');
}

function setLayout(type, btn) {
  document.querySelectorAll('#layoutGroup .btn-opt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const strip = document.getElementById('photostrip');
  strip.className = type === 'grid' ? 'photostrip-container layout-grid' : 'photostrip-container layout-strip';
}

function updateCaption() {
  document.getElementById('captionText').innerText = document.getElementById('captionInput').value;
}

// Pemutar Musik Background
const music = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicToggle');
musicBtn.addEventListener('click', () => {
  if (music.paused) {
    music.play();
    musicBtn.innerText = "⏸ Pause Lagu";
  } else {
    music.pause();
    musicBtn.innerText = "🎵 Mainkan Lagu (Berganti - Nadhif)";
  }
});

// Proses download Photostrip (html2canvas)
function downloadPhoto() {
  const element = document.getElementById('photostrip');
  
  html2canvas(element, {
    scale: 2, 
    useCORS: true,
    backgroundColor: null
  }).then(canvas => {
    const link = document.createElement('a');
    link.download = 'foto-kita-blur-' + Date.now() + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });
}