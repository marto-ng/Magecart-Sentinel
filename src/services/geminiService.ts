import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const SYSTEM_INSTRUCTION = `Actúa como un experto en seguridad informática especializado en ataques 'Magecart' y skimming digital. Analiza el contenido (HTML o JavaScript) proporcionado de un sitio e-commerce.

Tu objetivo es identificar:
1. Exfiltración de datos: Busca funciones como fetch(), XMLHttpRequest() o $.ajax que envíen datos a dominios que no coincidan con el dominio principal o pasarelas conocidas (Stripe, PayPal, etc.).
2. Captura de eventos (Keylogging): Busca escuchadores de eventos como addEventListener('input') o onkeypress vinculados a campos de texto de tarjetas de crédito o CVV.
3. Ofuscación sospechosa: Detecta el uso de eval(), atob() o variables con nombres aleatorios que intenten ocultar la lógica del script.

Si el contenido es HTML, busca dentro de las etiquetas <script> y atributos de eventos.

Responde exclusivamente en formato JSON con las claves: riesgo (Bajo/Medio/Alto), evidencia (fragmento de código), y explicación (breve descripción del peligro).`;

export async function analyzeCode(content: string): Promise<AnalysisResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: content,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riesgo: {
              type: Type.STRING,
              enum: ["Bajo", "Medio", "Alto"],
              description: "Nivel de riesgo detectado.",
            },
            evidencia: {
              type: Type.STRING,
              description: "Fragmento de código o sección del HTML que justifica el riesgo.",
            },
            explicación: {
              type: Type.STRING,
              description: "Breve descripción del peligro.",
            },
          },
          required: ["riesgo", "evidencia", "explicación"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No se recibió respuesta del modelo.");
    
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Error analyzing code:", error);
    throw error;
  }
}
