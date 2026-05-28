import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getActivityHistory, getAdminOverview } from '@shared/api.js';
import { getAccessToken } from '@shared/authStorage.js';
import { Alert } from '@shared/components/ui/alert.jsx';
import { Button } from '@shared/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/card.jsx';
import AdminLayout from '../components/AdminLayout.jsx';
import { handleAdminApiError } from '../lib/adminApi.js';

export default function DashboardPage() {
  const navigate = useNavigate();
  const token = getAccessToken();
  const [overview, setOverview] = useState(null);
  const [activity, setActivity] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      getAdminOverview(token),
      getActivityHistory(token, { limit: 25 }),
    ])
      .then(([ov, act]) => {
        setOverview(ov.data);
        setActivity(act.data || []);
      })
      .catch((err) => setError(handleAdminApiError(err, navigate)));
  }, [token, navigate]);

  return (
    <AdminLayout title="Operations">
      {error && (
        <Alert variant="destructive" className="mb-4">
          {error}
        </Alert>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { label: 'Pending verification', value: overview?.pendingVerifications ?? '—' },
          { label: 'Verified nurses', value: overview?.verifiedNurses ?? '—' },
          { label: 'Nurses online', value: overview?.nursesOnline ?? '—' },
          { label: 'Total patients', value: overview?.totalPatients ?? '—' },
          { label: 'Activity (24h)', value: overview?.activityLast24h ?? '—' },
          { label: 'Active bookings', value: overview?.activeBookings ?? '—' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-1 pt-4">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <p className="text-2xl font-bold text-primary">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {(overview?.pendingVerifications ?? 0) > 0 && (
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardContent className="flex items-center justify-between gap-4 pt-6">
            <p className="text-sm font-medium">
              {overview.pendingVerifications} nurse(s) waiting for approval
            </p>
            <Button type="button" asChild>
              <Link to="/nurses">Review now</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Platform activity</CardTitle>
        </CardHeader>
        <CardContent>
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity yet.</p>
          ) : (
            <ul className="divide-y">
              {activity.map((item) => (
                <li key={item.id} className="py-3 text-sm">
                  <strong>{item.description}</strong>
                  <br />
                  <span className="text-muted-foreground">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
