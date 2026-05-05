const API_BASE = `/api`;

const getHeaders = () => {
  const token = sessionStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  async get(url: string) {
    const response = await fetch(`${API_BASE}${url}`, {
      headers: getHeaders(),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: '请求失败' }));
      const errorMsg = Array.isArray(error.message) 
        ? error.message.join(', ') 
        : (error.message || '请求失败');
      throw new Error(errorMsg);
    }
    return response.json();
  },

  async post(url: string, data?: any) {
    const response = await fetch(`${API_BASE}${url}`, {
      method: 'POST',
      headers: getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: '请求失败' }));
      const errorMsg = Array.isArray(error.message) 
        ? error.message.join(', ') 
        : (error.message || '请求失败');
      throw new Error(errorMsg);
    }
    return response.json();
  },

  async put(url: string, data?: any) {
    const response = await fetch(`${API_BASE}${url}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: '请求失败' }));
      const errorMsg = Array.isArray(error.message) 
        ? error.message.join(', ') 
        : (error.message || '请求失败');
      throw new Error(errorMsg);
    }
    return response.json();
  },

  async delete(url: string) {
    const response = await fetch(`${API_BASE}${url}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: '请求失败' }));
      const errorMsg = Array.isArray(error.message) 
        ? error.message.join(', ') 
        : (error.message || '请求失败');
      throw new Error(errorMsg);
    }
    // 检查是否有响应内容
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  },
};
