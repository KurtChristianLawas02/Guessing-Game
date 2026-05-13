# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All endpoints require JWT authentication except for `/auth/register` and `/auth/login`.

**Header Format:**
```
Authorization: Bearer <access_token>
```

---

## Auth Endpoints

### Register
**POST** `/auth/register`

Request Body:
```json
{
  "username": "player123",
  "email": "player@example.com",
  "password": "SecurePassword123!",
  "phone": "09123456789",
  "firstName": "John",
  "lastName": "Doe",
  "country": "Philippines",
  "city": "Manila"
}
```

Response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "userId": 1
}
```

### Login
**POST** `/auth/login`

Request Body:
```json
{
  "email": "player@example.com",
  "password": "SecurePassword123!"
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": {
    "id": 1,
    "username": "player123",
    "email": "player@example.com",
    "vipLevel": "bronze"
  }
}
```

### Logout
**POST** `/auth/logout`

Response:
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### Refresh Token
**POST** `/auth/refresh-token`

Request Body:
```json
{
  "refreshToken": "eyJhbGc..."
}
```

Response:
```json
{
  "success": true,
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

---

## User Endpoints

### Get Profile
**GET** `/user/profile`

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "player123",
    "email": "player@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "vipLevel": "bronze",
    "wallet": {
      "balance": 5000.00,
      "bonusBalance": 100.00,
      "totalWinnings": 1500.00
    }
  }
}
```

### Update Profile
**PUT** `/user/profile`

Request Body:
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "phone": "09123456789",
  "country": "Philippines",
  "city": "Cebu"
}
```

Response:
```json
{
  "success": true,
  "message": "Profile updated successfully"
}
```

---

## Wallet Endpoints

### Get Wallet
**GET** `/wallet`

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "balance": 5000.00,
    "bonusBalance": 100.00,
    "totalWinnings": 1500.00,
    "totalLosses": 2000.00,
    "currency": "PHP"
  }
}
```

### Request Deposit
**POST** `/wallet/deposit`

Request Body:
```json
{
  "amount": 1000,
  "paymentMethod": "bank_transfer",
  "description": "Deposit for gaming"
}
```

Response:
```json
{
  "success": true,
  "message": "Deposit request created",
  "data": {
    "id": 1,
    "referenceNumber": "DEP-1234567890-abc123def",
    "amount": 1000,
    "status": "pending"
  }
}
```

### Request Withdrawal
**POST** `/wallet/withdrawal`

Request Body:
```json
{
  "amount": 500,
  "bankName": "BDO",
  "accountNumber": "1234567890",
  "accountHolderName": "John Doe",
  "notes": "Withdrawal request"
}
```

Response:
```json
{
  "success": true,
  "message": "Withdrawal request created",
  "data": {
    "id": 1,
    "amount": 500,
    "status": "pending"
  }
}
```

### Get Transaction History
**GET** `/user/transactions?page=1&limit=20&type=deposit`

Response:
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": 1,
        "type": "deposit",
        "amount": 1000.00,
        "status": "completed",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 50,
      "page": 1,
      "limit": 20,
      "pages": 3
    }
  }
}
```

---

## Game Endpoints

### Get All Games
**GET** `/games`

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Color Prediction",
      "type": "color_prediction",
      "minBet": 10,
      "maxBet": 10000,
      "roundDuration": 120,
      "status": "active"
    }
  ]
}
```

### Get Game Details
**GET** `/games/:gameId`

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Color Prediction",
    "type": "color_prediction",
    "description": "Predict the winning color",
    "minBet": 10,
    "maxBet": 10000,
    "payoutMultiplier": 1.95,
    "stats": {
      "totalRounds": 1000,
      "totalBets": 50000.00,
      "totalPlayers": 5000
    }
  }
}
```

### Get Current Round
**GET** `/games/:gameId/round`

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "gameId": 1,
    "roundNumber": 150,
    "status": "pending",
    "startedAt": "2024-01-15T10:30:00Z"
  }
}
```

### Place Bet
**POST** `/games/bet`

Request Body:
```json
{
  "gameId": 1,
  "roundId": 1,
  "amount": 100,
  "prediction": "red"
}
```

Response:
```json
{
  "success": true,
  "message": "Bet placed successfully",
  "data": {
    "id": 1,
    "gameId": 1,
    "roundId": 1,
    "amount": 100,
    "prediction": "red",
    "result": "pending"
  }
}
```

### Get Leaderboard
**GET** `/games/leaderboard?timeframe=weekly&page=1&limit=100`

Response:
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "id": 1,
        "username": "TopPlayer",
        "totalWinnings": 50000.00,
        "totalBets": 500,
        "totalWins": 250
      }
    ],
    "timeframe": "weekly"
  }
}
```

---

## Admin Endpoints

### Get Dashboard Stats
**GET** `/admin/dashboard`

Response:
```json
{
  "success": true,
  "data": {
    "userGrowth": [...],
    "revenue": {
      "totalDeposits": 100000,
      "depositCount": 500
    },
    "active": {
      "activeToday": 250
    },
    "withdrawals": {
      "totalWithdrawals": 50000,
      "withdrawalCount": 100
    }
  }
}
```

### Get Users
**GET** `/admin/users?page=1&limit=20&status=active`

### Suspend User
**PUT** `/admin/users/:userId/suspend`

Request Body:
```json
{
  "reason": "Suspicious activity detected"
}
```

### Approve Deposit
**POST** `/admin/deposits/:depositRequestId/approve`

Request Body:
```json
{
  "notes": "Verified payment received"
}
```

### Get Pending Requests
**GET** `/admin/requests/pending`

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Status Codes
- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error
