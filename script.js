// Variables globales
let model = null;
let video = null;
let canvas = null;
let ctx = null;
let isDetecting = false;
let currentStatus = 'neutral';
let confidence = 0;

// Elementos del DOM
const statusIndicator = document.getElementById('status-indicator');
const statusText = document.querySelector('.status-text');
const currentStatusSpan = document.getElementById('currentStatus');
const confidenceSpan = document.getElementById('confidence');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');

// Audio
let gentleMusic = null;
let alarmSound = null;
let isMusicPlaying = false;
let isAlarmPlaying = false;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initializeAudio();
    setupEventListeners();
    loadModel();
});

// Configurar eventos
function setupEventListeners() {
    startBtn.addEventListener('click', startDetection);
    stopBtn.addEventListener('click', stopDetection);
}

// Cargar el modelo de Teachable Machine
async function loadModel() {
    try {
        console.log('Cargando modelo...');
        const modelURL = 'https://teachablemachine.withgoogle.com/models/NOGdaQ-Qc/model.json';
        model = await tf.loadLayersModel(modelURL);
        console.log('Modelo cargado exitosamente');
        updateStatus('Modelo cargado', 'neutral');
    } catch (error) {
        console.error('Error al cargar el modelo:', error);
        updateStatus('Error al cargar modelo', 'error');
    }
}

// Inicializar audio
function initializeAudio() {
    // Crear música suave para ojos abiertos
    gentleMusic = new Audio();
    gentleMusic.loop = true;
    gentleMusic.volume = 0.3;
    
    // Crear alarma para ojos cerrados
    alarmSound = new Audio();
    alarmSound.loop = true;
    alarmSound.volume = 0.8;
    
    // Generar audio sintético
    generateGentleMusic();
    generateAlarmSound();
}

// Generar música suave sintética
function generateGentleMusic() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const sampleRate = audioContext.sampleRate;
    const duration = 2; // 2 segundos que se repetirán
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        // Crear una melodía suave con múltiples frecuencias
        data[i] = (
            Math.sin(2 * Math.PI * 220 * t) * 0.1 + // A3
            Math.sin(2 * Math.PI * 330 * t) * 0.1 + // E4
            Math.sin(2 * Math.PI * 440 * t) * 0.1 + // A4
            Math.sin(2 * Math.PI * 660 * t) * 0.05   // E5
        ) * Math.exp(-t * 0.5); // Decaimiento suave
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    
    // Convertir a blob para usar como audio
    const audioData = audioContext.createBufferSource();
    audioData.buffer = buffer;
    const mediaStreamDestination = audioContext.createMediaStreamDestination();
    audioData.connect(mediaStreamDestination);
    
    // Crear URL del blob (simplificado para demo)
    gentleMusic.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT';
}

// Generar alarma fuerte sintética
function generateAlarmSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const sampleRate = audioContext.sampleRate;
    const duration = 0.5; // 0.5 segundos que se repetirán
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        // Crear una alarma fuerte y aguda
        data[i] = (
            Math.sin(2 * Math.PI * 800 * t) * 0.3 + // Frecuencia alta
            Math.sin(2 * Math.PI * 1200 * t) * 0.2 + // Más alta
            Math.sin(2 * Math.PI * 1600 * t) * 0.1   // Muy alta
        ) * (Math.sin(2 * Math.PI * 4 * t) * 0.5 + 0.5); // Modulación
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    
    // Crear URL del blob (simplificado para demo)
    alarmSound.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT';
}

// Iniciar detección
async function startDetection() {
    try {
        if (!model) {
            alert('El modelo aún no está cargado. Por favor espera un momento.');
            return;
        }
        
        // Solicitar acceso a la cámara
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: 640, 
                height: 480,
                facingMode: 'user'
            } 
        });
        
        video = document.getElementById('video');
        canvas = document.getElementById('canvas');
        ctx = canvas.getContext('2d');
        
        video.srcObject = stream;
        video.play();
        
        // Configurar canvas
        canvas.width = 640;
        canvas.height = 480;
        
        isDetecting = true;
        startBtn.disabled = true;
        stopBtn.disabled = false;
        
        updateStatus('Detectando...', 'neutral');
        
        // Iniciar loop de detección
        detectLoop();
        
    } catch (error) {
        console.error('Error al acceder a la cámara:', error);
        alert('Error al acceder a la cámara. Asegúrate de permitir el acceso.');
    }
}

// Detener detección
function stopDetection() {
    isDetecting = false;
    
    if (video && video.srcObject) {
        const tracks = video.srcObject.getTracks();
        tracks.forEach(track => track.stop());
    }
    
    startBtn.disabled = false;
    stopBtn.disabled = true;
    
    stopAllAudio();
    updateStatus('Detenido', 'neutral');
}

// Loop principal de detección
async function detectLoop() {
    if (!isDetecting || !model) return;
    
    try {
        // Capturar frame del video
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        // Preprocesar imagen para el modelo
        const tensor = tf.browser.fromPixels(canvas)
            .resizeNearestNeighbor([224, 224])
            .expandDims(0)
            .div(255.0);
        
        // Realizar predicción
        const predictions = await model.predict(tensor).data();
        tensor.dispose();
        
        // Interpretar resultados
        const eyesOpenConfidence = predictions[0];
        const eyesClosedConfidence = predictions[1];
        
        confidence = Math.max(eyesOpenConfidence, eyesClosedConfidence) * 100;
        
        // Determinar estado basado en confianza
        if (eyesOpenConfidence > eyesClosedConfidence && eyesOpenConfidence > 0.7) {
            handleEyesOpen();
        } else if (eyesClosedConfidence > eyesOpenConfidence && eyesClosedConfidence > 0.7) {
            handleEyesClosed();
        } else {
            handleUncertain();
        }
        
        // Actualizar UI
        updateConfidenceDisplay();
        
    } catch (error) {
        console.error('Error en detección:', error);
    }
    
    // Continuar loop
    setTimeout(detectLoop, 100);
}

// Manejar ojos abiertos
function handleEyesOpen() {
    if (currentStatus !== 'eyes-open') {
        currentStatus = 'eyes-open';
        updateStatus('✅ Ojos Abiertos', 'eyes-open');
        playGentleMusic();
        stopAlarm();
    }
}

// Manejar ojos cerrados
function handleEyesClosed() {
    if (currentStatus !== 'eyes-closed') {
        currentStatus = 'eyes-closed';
        updateStatus('⚠️ Ojos Cerrados', 'eyes-closed');
        playAlarm();
        stopGentleMusic();
    }
}

// Manejar estado incierto
function handleUncertain() {
    if (currentStatus !== 'uncertain') {
        currentStatus = 'uncertain';
        updateStatus('❓ Detectando...', 'neutral');
        stopAllAudio();
    }
}

// Reproducir música suave
function playGentleMusic() {
    if (!isMusicPlaying) {
        isMusicPlaying = true;
        // Crear audio sintético en tiempo real
        createGentleAudio();
    }
}

// Detener música suave
function stopGentleMusic() {
    isMusicPlaying = false;
    if (gentleMusic) {
        gentleMusic.pause();
        gentleMusic.currentTime = 0;
    }
}

// Reproducir alarma
function playAlarm() {
    if (!isAlarmPlaying) {
        isAlarmPlaying = true;
        // Crear alarma sintética en tiempo real
        createAlarmAudio();
    }
}

// Detener alarma
function stopAlarm() {
    isAlarmPlaying = false;
    if (alarmSound) {
        alarmSound.pause();
        alarmSound.currentTime = 0;
    }
}

// Detener todo el audio
function stopAllAudio() {
    stopGentleMusic();
    stopAlarm();
}

// Crear audio suave en tiempo real
function createGentleAudio() {
    if (!isMusicPlaying) return;
    
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    
    oscillator.start();
    
    // Parar después de 2 segundos y repetir si sigue activo
    setTimeout(() => {
        oscillator.stop();
        if (isMusicPlaying) {
            setTimeout(createGentleAudio, 100);
        }
    }, 2000);
}

// Crear alarma en tiempo real
function createAlarmAudio() {
    if (!isAlarmPlaying) return;
    
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.type = 'square';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    
    oscillator.start();
    
    // Parar después de 0.5 segundos y repetir si sigue activo
    setTimeout(() => {
        oscillator.stop();
        if (isAlarmPlaying) {
            setTimeout(createAlarmAudio, 50);
        }
    }, 500);
}

// Actualizar estado visual
function updateStatus(text, status) {
    statusText.textContent = text;
    currentStatusSpan.textContent = text;
    
    // Actualizar clases CSS
    statusIndicator.className = 'status-indicator';
    if (status === 'eyes-open') {
        statusIndicator.classList.add('eyes-open');
    } else if (status === 'eyes-closed') {
        statusIndicator.classList.add('eyes-closed');
    } else {
        statusIndicator.classList.add('neutral');
    }
}

// Actualizar display de confianza
function updateConfidenceDisplay() {
    confidenceSpan.textContent = `${confidence.toFixed(1)}%`;
}
