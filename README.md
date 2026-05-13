# Gaming Platform - Complete Setup Guide

A premium online gaming platform with real-time multiplayer games, secure wallet system, and advanced admin controls.

## 🎮 Features

### Player Features
- ✅ Secure user authentication (JWT, OTP, 2FA)
- ✅ Real-time multiplayer games with Socket.io
- ✅ Secure wallet with deposit/withdrawal
- ✅ Transaction history and reports
- ✅ Leaderboards and achievements
- ✅ VIP system with rewards
- ✅ Referral program
- ✅ Responsible gaming tools

### Game Modes
- 🎨 **Color Prediction** - Guess the winning color
- 🎲 **Number Draw** - Predict the winning number
- 🃏 **Card Game** - Match card values
- 🎡 **Wheel Spin** - Spin and win

### Admin Features
- 📊 Real-time analytics dashboard
- 👥 User management system
- 💰 Wallet & transaction approval
- 🚨 Fraud detection and monitoring
- 📋 Audit logging
- ⚙️ System configuration

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- Docker & Docker Compose (optional)
- Git

### Development Setup

1. **Clone Repository**
```bash
git clone <repository-url>
cd NewProject
```

2. **Backend Setup**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with local configuration
npm run dev
```

3. **Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```

4. **Access the Application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

---

## 🐳 Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## 📁 Project Structure

```
NewProject/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── sockets/        # Socket.io handlers
│   │   ├── utils/          # Helper functions
│   │   ├── validators/     # Input validation
│   │   └── index.js        # Entry point
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # React context
│   │   ├── pages/          # Page components
│   │   ├── services/       # API & socket services
│   │   ├── styles/         # Tailwind CSS
│   │   ├── utils/          # Helper functions
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── index.html
│
├── database/
│   └── schema.sql          # MySQL schema
│
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── DEPLOYMENT_GUIDE.md
│   ├── SECURITY_BEST_PRACTICES.md
│   └── README.md
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🔧 Configuration

### Backend Environment Variables

```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=gaming_platform

# Server
SERVER_PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=app_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Frontend
FRONTEND_URL=http://localhost:5173
```

---

## 📊 Database

The schema includes:
- **users** - User accounts and profiles
- **admins** - Admin user roles
- **wallets** - User wallet balances
- **transactions** - Deposit/withdrawal history
- **games** - Game definitions
- **bets** - Player bets and results
- **game_rounds** - Individual game rounds
- **referrals** - Referral tracking
- **rewards** - Daily/achievement rewards
- **audit_logs** - Admin action tracking

---

## 🎮 API Usage

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "player123",
    "email": "player@example.com",
    "password": "SecurePass123!"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "player@example.com",
    "password": "SecurePass123!"
  }'
```

### Get Profile
```bash
curl -X GET http://localhost:5000/api/user/profile \
  -H "Authorization: Bearer <access_token>"
```

See [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for complete API reference.

---

## 🔐 Security Features

- ✅ JWT authentication with refresh tokens
- ✅ bcrypt password hashing
- ✅ Rate limiting on API endpoints
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ CORS security
- ✅ Audit logging
- ✅ Fraud detection system
- ✅ Responsible gaming controls

See [SECURITY_BEST_PRACTICES.md](docs/SECURITY_BEST_PRACTICES.md) for details.

---

## 🚀 Deployment

### AWS EC2
See [DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) for complete deployment instructions.

Quick start:
```bash
# SSH into instance
ssh -i key.pem ubuntu@instance-ip

# Clone and setup
git clone <repo>
cd NewProject

# Configure environment
cd backend && nano .env
cd ../frontend && nano .env

# Build and deploy
docker-compose up -d
```

---

## 📈 Performance

- Lazy loading for images
- Redis caching for hot data
- Database query optimization
- API rate limiting
- Socket.io optimization
- CDN-ready asset structure
- Responsive design for all devices

---

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Submit a pull request
4. Follow code style guidelines

---

## 📝 License

This project is licensed under the MIT License.

---

## 🆘 Support

For issues or questions:
1. Check the documentation in `/docs`
2. Review API documentation
3. Contact: support@gamingplatform.com

---

## 🎯 Roadmap

- [ ] Live streaming integration
- [ ] Tournament system
- [ ] Mobile app (iOS/Android)
- [ ] Cryptocurrency support
- [ ] AI-powered recommendations
- [ ] Multi-language support
- [ ] Progressive jackpot games
- [ ] Social features (chat, guilds)

---

## 🙏 Acknowledgments

Built with:
- React 18 + Vite
- Node.js + Express
- MySQL 8
- Socket.io
- Tailwind CSS
- Framer Motion
