import { clearSession } from '@shared/authStorage.js';

export function handleAdminApiError(err, navigate) {
  const code = err?.statusCode;

  if (code === 401) {
    clearSession();
    navigate('/login', { replace: true });
    return 'Session expired. Please log in again.';
  }

  if (code === 403) {
    return 'Admin access required. Run: npm run dev:set-admin -- <your-phone>';
  }

  if (err?.message === 'Failed to fetch' || err?.name === 'TypeError') {
    return 'Cannot reach WeCare API. Start backend: cd backend && npm run dev';
  }

  return err?.message || 'Something went wrong';
}
