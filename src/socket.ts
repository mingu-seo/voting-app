import { io } from 'socket.io-client';

// Socket.io client singleton
// Connects through Vite proxy (no port needed)
// Vite proxy redirects /socket.io/* to http://localhost:3001
// This works for both local and external access
const socket = io({
  path: '/socket.io',
  transports: ['websocket', 'polling'],
  autoConnect: true
});

socket.on('connect', () => {
  console.log('✅ Connected to server:', socket.id);
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected from server');
});

socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
});

export default socket;
