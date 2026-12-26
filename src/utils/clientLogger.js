const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const logClientActivity = async (action, details = '') => {
  try {
    const token = localStorage.getItem('auth_token');
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const currentPath = typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search || ''}`
      : '';

    // Fire and forget, catch errors silently to avoid disrupting user experience
    fetch(`${API_URL}/api/logs/activity`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, details, path: currentPath }),
    }).catch(() => {});
  } catch (e) {
    // Silent catch
  }
};
