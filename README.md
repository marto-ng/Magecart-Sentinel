# Magecart Sentinel 🛡️

**Magecart Sentinel** es una herramienta avanzada de seguridad informática diseñada para detectar ataques de *Magecart* y *skimming* digital en sitios de comercio electrónico. Utiliza inteligencia artificial de última generación para analizar patrones maliciosos en archivos JavaScript y documentos HTML.

## 🚀 Características

- **Análisis por URL**: Ingresa la dirección de un sitio web y el sistema auditará automáticamente su contenido en busca de scripts maliciosos.
- **Análisis de Snippets**: Pega fragmentos de código específicos para una inspección rápida y detallada.
- **Detección Inteligente**: Impulsado por **Gemini 3 Flash**, capaz de identificar:
  - **Exfiltración de Datos**: Peticiones a dominios no autorizados o sospechosos.
  - **Keylogging**: Captura de eventos en campos de tarjetas de crédito o CVV.
  - **Ofuscación**: Uso de técnicas para ocultar la lógica del script (eval, atob, variables aleatorias).
- **Reportes de Inteligencia**: Clasificación de riesgo (Bajo, Medio, Alto) con evidencia directa y explicaciones técnicas.
- **Interfaz Moderna**: UI oscura y técnica construida con Tailwind CSS, shadcn/ui y animaciones fluidas.

## 🛠️ Tecnologías

- **Frontend**: React 19, Vite, Tailwind CSS 4.
- **Backend**: Express (Node.js) para el proxy de peticiones y evitar bloqueos de CORS.
- **IA**: @google/genai (Gemini 3 Flash Preview).
- **Componentes**: shadcn/ui, Lucide React, Motion.

## ⚙️ Configuración

Para ejecutar este proyecto localmente, asegúrate de configurar las variables de entorno necesarias:

1. Crea un archivo `.env` basado en `.env.example`.
2. Agrega tu clave de API de Gemini:
   ```env
   GEMINI_API_KEY="tu_clave_aqui"
   ```

## 📦 Instalación y Ejecución

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo (Full-stack)
npm run dev

# Construir para producción
npm run build
```

## ⚠️ Aviso Legal

Esta herramienta ha sido creada con fines educativos y de diagnóstico de seguridad. El análisis proporcionado por la IA es una estimación basada en patrones conocidos y no debe considerarse como una auditoría de seguridad definitiva. Utiliza siempre esta herramienta de manera responsable y ética.

---
**Magecart Sentinel** // Unidad de Inteligencia Cibernética 2026
