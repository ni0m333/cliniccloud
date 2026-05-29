const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
const TOKEN_STORAGE_KEY = 'cliniccloud_access_token';

let accessToken = localStorage.getItem(TOKEN_STORAGE_KEY);

export const setAccessToken = (token) => {
  accessToken = token;

  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    return;
  }

  localStorage.removeItem(TOKEN_STORAGE_KEY);
};

const buildHeaders = (hasJsonBody) => {
  const headers = new Headers();

  if (hasJsonBody) {
    headers.set('Content-Type', 'application/json');
  }

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  return headers;
};

export const httpClient = {
  async request(path, options = {}) {
    const hasJsonBody = options.body && !(options.body instanceof FormData);
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: buildHeaders(hasJsonBody),
      body: hasJsonBody ? JSON.stringify(options.body) : options.body
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      throw new Error(payload?.message || 'Request failed');
    }

    return payload;
  },

  async download(path) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: buildHeaders(false)
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new Error(payload?.message || 'Download failed');
    }

    return response.blob();
  }
};

// Cloud Note:
// El JWT vive en el cliente y viaja en Authorization Bearer. La API no guarda
// sesión en memoria, por eso varias instancias en AWS/Azure pueden atender al mismo usuario.