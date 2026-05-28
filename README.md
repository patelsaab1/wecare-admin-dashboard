# WeCare Admin Panel

Verify nurses, view platform stats, audit activity.

## Setup

```bash
cd backend
npm run dev

# Create admin user (login once with OTP first, then promote):
npm run dev:set-admin -- 9876543299

cd ../frontend/admin-panel
npm install
npm run dev
```

Open http://localhost:5175

## Flow

1. Login with admin phone + OTP  
2. **Overview** — pending count, activity  
3. **Nurses** — approve / reject pending nurses, set visit price (₹)  

After approve, nurse can **Go online** in nurse dashboard (port 5174).

## API

| Endpoint | Use |
|----------|-----|
| `GET /admin/overview` | Dashboard stats |
| `GET /admin/nurses?status=pending` | Nurse list |
| `PATCH /admin/nurses/:userId/verification` | Approve/reject |
