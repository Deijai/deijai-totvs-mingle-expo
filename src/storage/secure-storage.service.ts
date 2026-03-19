import * as SecureStore from 'expo-secure-store';

export class SecureStorageService {
  private sanitizeKey(key: string): string {
    // SecureStore aceita apenas: letras, números, ".", "-", "_"
    return key.replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  async getItem<T = any>(key: string): Promise<{ value: T | null }> {
    const raw = await SecureStore.getItemAsync(this.sanitizeKey(key));
    if (!raw) return { value: null };
    try {
      return { value: JSON.parse(raw) as T };
    } catch {
      return { value: raw as T };
    }
  }

  async setItem(key: string, value: any): Promise<void> {
    const raw = typeof value === 'string' ? value : JSON.stringify(value);
    await SecureStore.setItemAsync(this.sanitizeKey(key), raw);
  }

  async removeItem(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(this.sanitizeKey(key));
  }

  async getAll(keys: string[]): Promise<Record<string, any>> {
    const entries = await Promise.all(
      keys.map(async (key) => [key, (await this.getItem(key)).value] as const)
    );
    return Object.fromEntries(entries);
  }
}