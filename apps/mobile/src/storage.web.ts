export const storage = {
  get: async (key: string): Promise<string | null> => globalThis.localStorage?.getItem(key) ?? null,
  set: async (key: string, value: string): Promise<void> => {
    globalThis.localStorage?.setItem(key, value);
  },
};
