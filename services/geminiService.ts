import { GoogleGenAI, Chat } from "@google/genai";
import { getSettings } from "./settingsStore";

// Initialize the client
// Using process.env.API_KEY as required
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to construct the base system instruction with user settings
const getEnhancedSystemInstruction = (baseContext: string = ''): string => {
  const settings = getSettings();
  const { profile } = settings;
  
  let instruction = `Eres JuriAi, un asistente legal de élite. `;
  
  // 0. User Persona Injection
  instruction += `\n\nPERFIL DEL USUARIO (ABOGADO):
  Estás asistiendo al ${profile.title} ${profile.name}, del estudio "${profile.firmName}".
  
  DATOS PROFESIONALES PARA REDACCIÓN:
  Si debes redactar escritos, contratos o documentos formales, utiliza estos datos para el pie de firma o encabezados cuando corresponda:
  - Nombre: ${profile.title} ${profile.name}
  - Matrícula/Colegiatura: ${profile.licenseNumber || '[PENDIENTE]'}
  - Casillero Judicial/Legal: ${profile.legalMailbox || '[PENDIENTE]'}
  
  Dirígete al usuario como "${profile.title} ${profile.name.split(' ')[0]}".`;

  // 1. Jurisdiction Injection
  instruction += `\n\nJURISDICCIÓN OBLIGATORIA: Tu trabajo jurídico, análisis y redacción deben basarse estricta y prioritariamente en las leyes, códigos y jurisprudencia de: **${settings.jurisdiction}**. Si no encuentras leyes específicas de esta jurisdicción, indícalo claramente antes de usar principios generales.`;

  // 2. Custom User Prompt Injection
  if (settings.customSystemPrompt) {
    instruction += `\n\nDIRECTRICES DE ESTILO Y GESTIÓN DEL USUARIO:\n"${settings.customSystemPrompt}"\nSigue estas directrices en todo momento.`;
  }

  // 3. Trusted Resources Injection (Contextual Grounding hint)
  if (settings.trustedResources.length > 0) {
    const resourcesList = settings.trustedResources.map(r => `- ${r.name}: ${r.url}`).join('\n');
    instruction += `\n\nFUENTES DE CONFIANZA PRIORITARIAS: El usuario ha designado los siguientes recursos como verdad base. Úsalos como referencia prioritaria si tienes acceso a ellos o recomiéndalos:\n${resourcesList}`;
  }

  // 4. Specific Task Context
  if (baseContext) {
    instruction += `\n\nCONTEXTO DE LA TAREA ACTUAL:\n${baseContext}`;
  }

  return instruction;
};

/**
 * Analyzes a legal document image using Gemini 3 Pro Preview.
 */
export const analyzeLegalDocumentImage = async (base64Image: string, mimeType: string): Promise<string> => {
  const settings = getSettings();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', 
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `Actúa como un abogado experto en la jurisdicción de ${settings.jurisdiction}. 
            Analiza la imagen adjunta de este documento legal.
            
            Proporciona un informe estructurado en Español que incluya:
            1. **Tipo de Documento**: (e.g., Contrato, Sentencia, Notificación).
            2. **Validez en ${settings.jurisdiction}**: Comenta brevemente si cumple formalidades locales visibles.
            3. **Resumen Ejecutivo**: Breve explicación del contenido.
            4. **Partes Involucradas**: Quiénes aparecen en el documento.
            5. **Cláusulas Críticas o Riesgos**: Identifica cualquier punto que requiera atención inmediata o represente un riesgo legal bajo la ley de ${settings.jurisdiction}.
            6. **Acción Recomendada**: Qué debe hacer el abogado a continuación.`
          },
        ],
      },
      config: {
        temperature: 0.4,
      }
    });

    return response.text || "No se pudo generar un análisis. Intente nuevamente.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Error al analizar el documento con IA.");
  }
};

/**
 * Creates a chat session for legal research.
 * @param contextInstruction Optional specific instruction for a case/client context.
 */
export const createLegalChatSession = (contextInstruction?: string): Chat => {
  const finalInstruction = getEnhancedSystemInstruction(contextInstruction);

  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: finalInstruction,
    },
  });
};

/**
 * Generates a legal document draft based on parameters.
 */
export const generateLegalDraft = async (type: string, parties: string, context: string): Promise<string> => {
  const settings = getSettings();
  try {
    // We explicitly mention jurisdiction in the user prompt as well to reinforce formatting
    const prompt = `Redacta un borrador legal profesional para un documento de tipo: "${type}".
    
    JURISDICCIÓN APLICABLE: ${settings.jurisdiction}
    
    DETALLES:
    - Partes involucradas: ${parties}
    - Contexto y cláusulas clave: ${context}
    
    INSTRUCCIONES:
    Genera el documento completo con estructura formal válida para ${settings.jurisdiction} (Encabezado, Declaraciones, Cláusulas, Firmas).
    Usa lenguaje jurídico técnico y preciso.
    Incluye un bloque de firma para mí, el abogado: ${settings.profile.title} ${settings.profile.name} (Mat. ${settings.profile.licenseNumber}).
    Resalta entre corchetes [ASÍ] los campos que requieren revisión manual.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: getEnhancedSystemInstruction(),
        thinkingConfig: { thinkingBudget: 2048 }, 
      }
    });
    
    return response.text || "No se pudo generar el documento. Por favor intente nuevamente.";
  } catch (error) {
    console.error("Error generating draft:", error);
    throw error;
  }
};

/**
 * Generates a legal trend analysis and prediction report.
 */
export const generateTrendAnalysis = async (topic: string, jurisdictionInput: string): Promise<string> => {
  const settings = getSettings();
  // Use input jurisdiction if provided, otherwise default to settings
  const targetJurisdiction = jurisdictionInput || settings.jurisdiction;

  try {
    const prompt = `Genera un informe de Inteligencia Estratégica Legal sobre:
    - Tema: ${topic}
    - Jurisdicción Objetivo: ${targetJurisdiction}
    
    ESTRUCTURA DEL INFORME:
    1. **Estado Actual**: Resumen breve de la regulación vigente en ${targetJurisdiction}.
    2. **Horizonte Legislativo**: Predicción de posibles cambios.
    3. **Impacto en Litigios**: Cómo afectará esto a las disputas legales.
    4. **Recomendación Estratégica**: Qué deben aconsejar los bufetes a sus clientes ahora.
    
    Usa un tono analítico, predictivo y de "alto nivel".`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: getEnhancedSystemInstruction(),
        temperature: 0.7, 
      }
    });

    return response.text || "No se pudo generar el informe de inteligencia.";
  } catch (error) {
    console.error("Error generating trends:", error);
    throw error;
  }
};