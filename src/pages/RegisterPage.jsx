import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerPatient } from '@shared/api.js';
import { getAccessToken, saveSession, getStoredUser } from '@shared/authStorage.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const token = getAccessToken();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    age: '',
    city: '',
    addressLine: '',
    gender: '',
  });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await registerPatient(token, {
        fullName: form.fullName,
        age: form.age ? Number(form.age) : null,
        city: form.city,
        addressLine: form.addressLine,
        gender: form.gender || null,
        preferredLanguage: 'en',
      });
      saveSession({
        accessToken: token,
        user: res.data.user,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const user = getStoredUser();

  return (
    <div className="login-page">
      <div className="login-card" style={{ maxWidth: 480 }}>
        <h1>Complete your profile</h1>
        <p className="login-subtitle">Welcome{user?.phone ? ` — ${user.phone}` : ''}</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form className="register-form" onSubmit={handleSubmit}>
          <label>
            Full name *
            <input value={form.fullName} onChange={(e) => update('fullName', e.target.value)} required />
          </label>
          <label>
            Age
            <input type="number" value={form.age} onChange={(e) => update('age', e.target.value)} />
          </label>
          <label>
            City
            <input value={form.city} onChange={(e) => update('city', e.target.value)} />
          </label>
          <label>
            Address
            <input value={form.addressLine} onChange={(e) => update('addressLine', e.target.value)} />
          </label>
          <label>
            Gender
            <select value={form.gender} onChange={(e) => update('gender', e.target.value)}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </label>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving…' : 'Continue to dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}

