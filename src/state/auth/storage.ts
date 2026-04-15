import * as SecureStore from "expo-secure-store";

const KEY = "adaptai.auth.token";

export async function loadToken(): Promise<string | null> {
  try {
    return (await SecureStore.getItemAsync(KEY)) ?? null;
  } catch {
    return null;
  }
}

export async function saveToken(token: string | null): Promise<void> {
  try {
    if (!token) {
      await SecureStore.deleteItemAsync(KEY);
      return;
    }
    await SecureStore.setItemAsync(KEY, token);
  } catch {
    // ignore
  }
}

