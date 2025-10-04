# 👁️ Detector de Vigilancia - Aplicación Web

Una aplicación web que utiliza inteligencia artificial para detectar si tienes los ojos abiertos o cerrados, con señales visuales y sonoras para mantenerte alerta.

## 🚀 Características

- **Detección en tiempo real** usando el modelo de Teachable Machine
- **Señales visuales atractivas** con colores y animaciones
- **Sistema de audio inteligente**:
  - 🎵 Música suave cuando los ojos están abiertos
  - 🚨 Alarma fuerte cuando los ojos están cerrados
- **Interfaz responsiva** que funciona en dispositivos móviles y desktop
- **Indicadores de confianza** para mostrar la precisión de la detección

## 🎯 Cómo usar

1. **Abrir la aplicación**: Simplemente abre `index.html` en tu navegador web
2. **Permitir acceso a la cámara**: La aplicación solicitará acceso a tu cámara web
3. **Iniciar detección**: Haz clic en "Iniciar Detección"
4. **Mantener los ojos abiertos**: 
   - ✅ Verás una señal verde con música suave
   - ⚠️ Si cierras los ojos, aparecerá una alerta roja con alarma fuerte

## 🔧 Requisitos técnicos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Cámara web funcionando
- Conexión a internet (para cargar el modelo de IA)
- Permisos de micrófono para el audio (opcional)

## 🎨 Diseño

La aplicación cuenta con:
- **Gradientes atractivos** en tonos azul y púrpura
- **Animaciones suaves** para transiciones de estado
- **Efectos de cristal** (glassmorphism) en los elementos
- **Responsive design** que se adapta a diferentes tamaños de pantalla
- **Indicadores visuales claros** para cada estado

## 🔍 Funcionamiento técnico

- Utiliza **TensorFlow.js** para ejecutar el modelo de IA en el navegador
- El modelo de **Teachable Machine** detecta patrones faciales
- **Web Audio API** genera sonidos sintéticos en tiempo real
- **Canvas API** procesa las imágenes de la cámara
- **MediaDevices API** accede a la cámara web

## 📱 Compatibilidad

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+
- ✅ Dispositivos móviles con cámara frontal

## 🎵 Audio

- **Música suave**: Tonos relajantes en frecuencias bajas (220Hz, 330Hz, 440Hz)
- **Alarma fuerte**: Sonidos agudos y repetitivos (800Hz, 1200Hz, 1600Hz)
- **Volumen ajustado**: Música suave al 30%, alarma al 80%

¡Disfruta manteniéndote alerta con esta aplicación de detección de ojos! 👁️✨
