export interface User {
  id: number;
  uuid: string;
  name: string;
  notes: string;
  created_at: string;
  updated_at: string;
  config_count?: number;
}

export interface Config {
  id: number;
  user_id: number;
  uri: string;
  created_at: string;
}

const API_BASE = import.meta.env.DEV ? 'http://localhost:5000' : '';

function getHeaders() {
  const token = localStorage.getItem('subhub_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const data = await response.json();
      errorMsg = data.error || errorMsg;
    } catch {
      errorMsg = response.statusText || errorMsg;
    }
    throw new Error(errorMsg);
  }
  
  if (response.status === 204) {
    return {} as T;
  }
  
  return response.json();
}

export const api = {
  // Auth
  async login(username: string, password: string): Promise<{ token: string; username: string }> {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    return handleResponse(res);
  },

  // Users
  async getUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/api/users`, {
      headers: getHeaders()
    });
    return handleResponse<User[]>(res);
  },

  async getUser(id: number | string): Promise<User> {
    const res = await fetch(`${API_BASE}/api/users/${id}`, {
      headers: getHeaders()
    });
    return handleResponse<User>(res);
  },

  async createUser(name: string, notes?: string): Promise<User> {
    const res = await fetch(`${API_BASE}/api/users`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, notes })
    });
    return handleResponse<User>(res);
  },

  async updateUser(id: number | string, name: string, notes?: string): Promise<User> {
    const res = await fetch(`${API_BASE}/api/users/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ name, notes })
    });
    return handleResponse<User>(res);
  },

  async deleteUser(id: number | string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/api/users/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse<{ message: string }>(res);
  },

  // Configs
  async getUserConfigs(userId: number | string): Promise<Config[]> {
    const res = await fetch(`${API_BASE}/api/users/${userId}/configs`, {
      headers: getHeaders()
    });
    return handleResponse<Config[]>(res);
  },

  async updateUserConfigs(userId: number | string, configs: string[]): Promise<Config[]> {
    const res = await fetch(`${API_BASE}/api/users/${userId}/configs`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ configs })
    });
    return handleResponse<Config[]>(res);
  },

  // Helper to get subscription URL
  getSubscriptionUrl(uuid: string): string {
    if (import.meta.env.DEV) {
      return `http://localhost:5000/sub/${uuid}`;
    }
    return `${window.location.origin}/sub/${uuid}`;
  }
};
