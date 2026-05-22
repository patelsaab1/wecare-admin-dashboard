import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { getActivityHistory, getAuthMe } from '@shared/api.js';
import { clearSession, getAccessToken } from '@shared/authStorage.js';
import { Button } from '@shared/components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/card.jsx';

export default function DashboardPage() {
  const navigate = useNavigate();
  const token = getAccessToken();
  const [user, setUser] = useState(null);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    getAuthMe(token).then((res) => setUser(res.data)).catch(() => {});
    getActivityHistory(token, { limit: 30 })
      .then((res) => setActivity(res.data || []))
      .catch(() => {});
  }, [token]);

  function logout() {
    clearSession();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b bg-card px-6 py-4">
        <span className="text-lg font-bold text-primary">WeCare Admin</span>
        <Button type="button" variant="secondary" size="sm" onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-6">
        <h1 className="text-2xl font-bold">Operations dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Logged in as {user?.phone}. Nurse verification and bookings — Phase 1.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Pending verifications', value: '—' },
            { label: 'Active bookings', value: '—' },
            { label: 'Disputes', value: '—' },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Platform activity</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
