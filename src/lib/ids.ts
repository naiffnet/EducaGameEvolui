/** Id único com prefixo do tipo de registro, ex.: `user-1766620800000-k3f9`. */
export const newId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
