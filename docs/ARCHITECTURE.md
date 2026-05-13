# Gaming Platform - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Browser                          │
│                 (React 18 + Vite + Tailwind)                │
└──────────────────────────┬──────────────────────────────────┘
                           │
                    HTTP / WebSocket
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                  NGINX Reverse Proxy                        │
│              (Load Balancing + SSL/TLS)                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
┌───────▼────────┐ ┌───────▼────────┐ ┌──────▼──────┐
│  Backend 1     │ │  Backend 2     │ │  Backend N  │
│  (Node.js)     │ │  (Node.js)     │ │ (Node.js)   │
└───────┬────────┘ └───────┬────────┘ └──────┬──────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
┌───────▼────────┐ ┌───────▼────────┐ ┌──────▼──────┐
│     MySQL      │ │     Redis      │ │  Cloudinary│
│    Database    │ │     Cache      │ │   Storage  │
└────────────────┘ └────────────────┘ └────────────┘
```

---

## Component Architecture

### Frontend
```
App.jsx
├── AuthContext (User Management)
├── NotificationContext (Toast Messages)
├── Routes
│   ├── LoginPage
│   ├── RegisterPage
│   ├── DashboardPage
│   ├── GamesLobby
│   │   ├── ColorPredictionGame
│   │   ├── NumberDrawGame
│   │   ├── CardGameComponent
│   │   └── WheelSpinGame
│   ├── WalletPage
│   │   ├── DepositForm
│   │   ├── WithdrawalForm
│   │   └── TransactionHistory
│   ├── LeaderboardPage
│   ├── ProfilePage
│   │   ├── ProfileSettings
│   │   ├── SecuritySettings
│   │   └── ResponsibleGamingSettings
│   └── AdminDashboard
│       ├── UserManagement
│       ├── TransactionApproval
│       ├── Analytics
│       └── AuditLogs
└── Components
    ├── UI (Button, Card, Badge, Modal, Input)
    ├── Navigation (Navbar, Sidebar)
    ├── Forms
    └── Notifications
```

### Backend
```
Express Server
├── Authentication Routes
│   ├── Register
│   ├── Login
│   ├── Logout
│   ├── Refresh Token
│   └── Password Management
├── User Routes
│   ├── Profile Management
│   ├── Settings
│   └── Game History
├── Wallet Routes
│   ├── Deposit Requests
│   ├── Withdrawal Requests
│   └── Transactions
├── Game Routes
│   ├── Get Games
│   ├── Place Bet
│   ├── Game Results
│   └── Leaderboard
├── Admin Routes
│   ├── Dashboard
│   ├── User Management
│   ├── Transaction Approval
│   ├── Fraud Monitoring
│   └── Audit Logs
└── Socket.io Server
    ├── Real-time Game Updates
    ├── Bet Placement
    ├── Live Notifications
    └── Player Status
```

---

## Data Flow

### User Registration Flow
```
User Input
    ↓
Frontend Validation
    ↓
API POST /auth/register
    ↓
Backend Validation (Joi)
    ↓
Check Email/Username Exists
    ↓
Hash Password (bcrypt)
    ↓
Create User Record
    ↓
Create Wallet
    ↓
Send Verification Email
    ↓
Return Response
    ↓
Frontend Updates UI
```

### Game Play Flow
```
User Selects Game
    ↓
Frontend Loads Game Interface
    ↓
Socket.io JOIN game room
    ↓
User Places Bet
    ↓
Socket.io emit place-bet
    ↓
Backend Validates Bet
    ↓
Check Balance
    ↓
Deduct from Wallet
    ↓
Record Bet in Database
    ↓
Socket broadcast to all players
    ↓
Round Timer Countdown
    ↓
Server generates random result
    ↓
Calculate winners
    ↓
Update wallets
    ↓
Emit results via Socket.io
    ↓
Frontend displays win/loss animation
```

### Deposit Flow
```
User Requests Deposit
    ↓
Frontend shows payment options
    ↓
User selects method & amount
    ↓
API POST /wallet/deposit
    ↓
Create deposit request (pending)
    ↓
Admin notified
    ↓
Admin verifies payment
    ↓
API POST /admin/deposits/approve
    ↓
Add funds to wallet
    ↓
Create transaction record
    ↓
Send confirmation email
    ↓
Frontend shows success
```

---

## Database Schema Relationships

```
users
├── admins
├── wallets
├── sessions
├── bets
├── referrals (referrer_id, referred_id)
├── rewards
├── notifications
├── withdrawal_requests
├── deposit_requests
├── fraud_logs
└── audit_logs

games
├── game_rounds
│   └── bets
```

---

## Security Layers

1. **Frontend Layer**
   - Input validation
   - XSS prevention
   - Secure token storage
   - HTTPS only

2. **API Layer**
   - JWT authentication
   - Rate limiting
   - Input sanitization
   - CORS restrictions

3. **Business Logic Layer**
   - Authorization checks
   - Fraud detection
   - Transaction verification
   - Audit logging

4. **Database Layer**
   - SQL injection prevention
   - Encrypted sensitive data
   - Access control
   - Backup encryption

---

## Scalability Considerations

### Horizontal Scaling
- Multiple backend instances behind NGINX load balancer
- Sticky sessions for Socket.io connections
- Redis for session sharing
- Database read replicas

### Vertical Scaling
- Optimize database indexes
- Implement caching layer
- Optimize API queries
- CDN for static assets

### Performance Optimization
- Lazy loading
- Code splitting
- Minification
- Compression (gzip)
- Database query optimization

---

## Monitoring & Observability

### Logging
- Centralized logging with ELK stack (optional)
- Application logs
- Error tracking
- API request logs
- User activity logs

### Metrics
- API response times
- Error rates
- Active player count
- Revenue metrics
- System resources

### Alerts
- High error rates
- Fraud detection alerts
- System health alerts
- Performance degradation
- Payment failures
