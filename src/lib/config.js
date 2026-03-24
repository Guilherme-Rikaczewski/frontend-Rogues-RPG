export function getApiBaseUrl() {
  return (
    window.__APP_CONFIG__?.VITE_API_BASE_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    'http://127.0.0.1:8000'
  );
}
