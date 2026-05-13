import io from 'socket.io-client';

// In dev, same origin + Vite proxy forwards WebSocket to the backend (avoids CORS).
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.DEV ? window.location.origin : 'http://localhost:5000');

let socket = null;

export const initializeSocket = (userId) => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('Socket connected');
      socket.emit('user-join', userId);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });
  }

  return socket;
};

export const getSocket = () => socket;

export const joinGame = (gameId) => {
  if (socket) {
    socket.emit('join-game', gameId);
  }
};

export const leaveGame = (gameId) => {
  if (socket) {
    socket.emit('leave-game', gameId);
  }
};

export const placeBet = (betData) => {
  if (socket) {
    socket.emit('place-bet', betData);
  }
};

export const onBetSuccess = (callback) => {
  if (socket) {
    socket.on('bet-success', callback);
  }
};

export const onBetError = (callback) => {
  if (socket) {
    socket.on('bet-error', callback);
  }
};

export const onBetWon = (callback) => {
  if (socket) {
    socket.on('bet-won', callback);
  }
};

export const onBetLost = (callback) => {
  if (socket) {
    socket.on('bet-lost', callback);
  }
};

export const onRoundStarted = (callback) => {
  if (socket) {
    socket.on('round-started', callback);
  }
};

export const onRoundCompleted = (callback) => {
  if (socket) {
    socket.on('round-completed', callback);
  }
};

export const onNotification = (callback) => {
  if (socket) {
    socket.on('notification', callback);
  }
};
