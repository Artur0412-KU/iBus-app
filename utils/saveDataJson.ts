import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';
import data from '../data/data.json';

function getDevServerOrigin(): string {
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    return `http://${hostUri.split('/')[0]}`;
  }

  const scriptURL: string | undefined =
    NativeModules.SourceCode?.scriptURL ??
    NativeModules.SourceCode?.getConstants?.()?.scriptURL;
  if (scriptURL) {
    const match = scriptURL.match(/^(https?:\/\/[^/]+)/);
    if (match) return match[1];
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8081';
  }
  return 'http://localhost:8081';
}

export async function saveDataJson(): Promise<void> {
  const origin = getDevServerOrigin();

  try {
    await fetch(`${origin}/__data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.warn('Could not write to data.json:', err);
  }
}

