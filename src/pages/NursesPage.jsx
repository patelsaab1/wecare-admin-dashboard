import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminNurses, patchAdminNurseVerification } from '@shared/api.js';
import { getAccessToken } from '@shared/authStorage.js';
import { Alert } from '@shared/components/ui/alert.jsx';
import { Button } from '@shared/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/card.jsx';
import { Input } from '@shared/components/ui/input.jsx';
import AdminLayout from '../components/AdminLayout.jsx';
import { handleAdminApiError } from '../lib/adminApi.js';

const STATUS_TABS = [
  { id: 'pending', label: 'Pending' },
  { id: 'verified', label: 'Verified' },
  { id: 'rejected', label: 'Rejected' },
  { id: '', label: 'All' },
];

function StatusBadge({ status }) {
  const styles = {
    pending: 'bg-amber-100 text-amber-900',
    verified: 'bg-emerald-100 text-emerald-900',
    rejected: 'bg-red-100 text-red-900',
    suspended: 'bg-gray-200 text-gray-800',
    layer1: 'bg-blue-100 text-blue-900',
    layer2: 'bg-indigo-100 text-indigo-900',
  };
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${styles[status] || 'bg-muted'}`}
    >
      {status}
    </span>
  );
}

export default function NursesPage() {
  const navigate = useNavigate();
  const token = getAccessToken();
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [nurses, setNurses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actingId, setActingId] = useState(null);
  const [priceByUser, setPriceByUser] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminNurses(token, {
        status: tab || undefined,
        search: search.trim() || undefined,
        limit: 50,
      });
      setNurses(res.data || []);
    } catch (err) {
      setError(handleAdminApiError(err, navigate));
    } finally {
      setLoading(false);
    }
  }, [token, tab, search, navigate]);

  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  async function setVerification(userId, status) {
    setActingId(userId);
    setError('');
    setSuccess('');
    try {
      const basePricePaise =
        status === 'verified' && priceByUser[userId]
          ? Math.round(parseFloat(priceByUser[userId]) * 100)
          : undefined;

      await patchAdminNurseVerification(token, userId, {
        status,
        basePricePaise,
      });
      setSuccess(
        status === 'verified'
          ? 'Nurse approved. They can go online in the nurse app.'
          : `Status updated to ${status}`
      );
      await load();
    } catch (err) {
      setError(handleAdminApiError(err, navigate));
    } finally {
      setActingId(null);
    }
  }

  return (
    <AdminLayout title="Nurse verification">
      {error && (
        <Alert variant="destructive" className="mb-4">
          {error}
        </Alert>
      )}
      {success && <Alert className="mb-4">{success}</Alert>}

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_TABS.map((t) => (
          <Button
            key={t.id || 'all'}
            type="button"
            size="sm"
            variant={tab === t.id ? 'default' : 'secondary'}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      <Input
        className="mb-4"
        placeholder="Search name or phone…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading nurses…</p>
      ) : nurses.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No nurses in this list.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4">
          {nurses.map((n) => {
            const p = n.profile;
            const busy = actingId === n.userId;
            return (
              <Card key={n.userId}>
                <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                  <div>
                    <CardTitle className="text-base">{p.fullName}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {n.phone} · {p.qualification} · {p.yearsExperience} yrs · {p.workingRadiusKm}{' '}
                      km
                    </p>
                  </div>
                  <StatusBadge status={p.verificationStatus} />
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    Online: {p.isOnline ? 'Yes' : 'No'} · Rating: {p.ratingAvg} ({p.ratingCount})
                    · Base price: ₹{(p.basePricePaise || 0) / 100}
                  </p>

                  {p.verificationStatus === 'pending' && (
                    <div className="flex flex-wrap items-end gap-2">
                      <div className="min-w-[120px] flex-1">
                        <label className="text-xs text-muted-foreground">
                          Visit price (₹) optional
                        </label>
                        <Input
                          type="number"
                          min="0"
                          placeholder="800"
                          value={priceByUser[n.userId] ?? ''}
                          onChange={(e) =>
                            setPriceByUser((prev) => ({
                              ...prev,
                              [n.userId]: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <Button
                        type="button"
                        disabled={busy}
                        onClick={() => setVerification(n.userId, 'verified')}
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={busy}
                        onClick={() => setVerification(n.userId, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  )}

                  {p.verificationStatus === 'verified' && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() => setVerification(n.userId, 'suspended')}
                    >
                      Suspend
                    </Button>
                  )}

                  {p.verificationStatus === 'rejected' && (
                    <Button
                      type="button"
                      size="sm"
                      disabled={busy}
                      onClick={() => setVerification(n.userId, 'pending')}
                    >
                      Reopen (pending)
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </ul>
      )}
    </AdminLayout>
  );
}
