import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { AppCheck, initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import {
  getAI,
  getLiveGenerativeModel,
  GoogleAIBackend,
  LiveSession,
  ResponseModality,
} from 'firebase/ai';
import rawFirebaseConfig from '../../../firebase-applet-config.json';
import {
  construirDeclaracionesHerramientasFirebase,
  VOICE_LIVE_MODEL,
} from '../utils/voice-assistant.utils';

interface FirebaseAppletConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  measurementId?: string;
  recaptchaSiteKey?: string;
}

export type FirebaseLiveSession = LiveSession;

let cachedApp: FirebaseApp | null = null;
let cachedAppCheck: AppCheck | null = null;

function readFirebaseConfig(): FirebaseAppletConfig {
  if (!rawFirebaseConfig || typeof rawFirebaseConfig !== 'object') {
    throw new Error('Falta la configuración de Firebase en firebase-applet-config.json.');
  }
  return rawFirebaseConfig as FirebaseAppletConfig;
}

export function ensureFirebaseClientInitialized(): {
  app: FirebaseApp;
  appCheckActive: boolean;
} {
  const cfg = readFirebaseConfig();
  if (!cfg.apiKey?.trim() || !cfg.projectId?.trim() || !cfg.appId?.trim()) {
    throw new Error('Configuración de Firebase incompleta (apiKey, projectId o appId faltante).');
  }

  if (!cachedApp) {
    const existing = getApps();
    cachedApp =
      existing.length > 0
        ? existing[0]
        : initializeApp({
            apiKey: cfg.apiKey,
            authDomain: cfg.authDomain,
            projectId: cfg.projectId,
            storageBucket: cfg.storageBucket,
            messagingSenderId: cfg.messagingSenderId,
            appId: cfg.appId,
            ...(cfg.measurementId ? { measurementId: cfg.measurementId } : {}),
          });
  }

  const siteKey = typeof cfg.recaptchaSiteKey === 'string' ? cfg.recaptchaSiteKey.trim() : '';
  if (siteKey && !cachedAppCheck && typeof window !== 'undefined') {
    try {
      cachedAppCheck = initializeAppCheck(cachedApp, {
        provider: new ReCaptchaV3Provider(siteKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch (err) {
      console.warn('No se pudo inicializar Firebase App Check:', err);
    }
  }

  return {
    app: cachedApp,
    appCheckActive: Boolean(cachedAppCheck),
  };
}

export async function connectFirebaseLiveSession(params: {
  systemInstruction: string;
}): Promise<{ session: FirebaseLiveSession; appCheckActive: boolean }> {
  const { app, appCheckActive } = ensureFirebaseClientInitialized();
  const ai = getAI(app, { backend: new GoogleAIBackend() });

  const buildModel = (modelName: string) =>
    getLiveGenerativeModel(ai, {
      model: modelName,
      generationConfig: {
        responseModalities: [ResponseModality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: 'Aoede',
            },
          },
        },
        inputAudioTranscription: {},
        outputAudioTranscription: {},
      },
      tools: [
        {
          functionDeclarations: construirDeclaracionesHerramientasFirebase(),
        },
      ],
      systemInstruction: params.systemInstruction,
    });

  let session: FirebaseLiveSession;
  try {
    const liveModel = buildModel(VOICE_LIVE_MODEL);
    session = await liveModel.connect();
  } catch (err) {
    const currentModel: string = VOICE_LIVE_MODEL;
    if (currentModel !== 'gemini-2.0-flash-exp') {
      try {
        const fallbackModel = buildModel('gemini-2.0-flash-exp');
        session = await fallbackModel.connect();
      } catch {
        throw err;
      }
    } else {
      throw err;
    }
  }

  return { session, appCheckActive };
}

