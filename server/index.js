import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import os from 'os';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*", // 모든 출처 허용 (같은 네트워크의 다른 기기 접속 가능)
    methods: ["GET", "POST"]
  }
});

// Get local IP address
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (i.e. 127.0.0.1) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const LOCAL_IP = getLocalIP();
console.log(`📍 Local IP: ${LOCAL_IP}`);

// In-memory storage
let activePoll = null;

// Middleware
app.use(cors());
app.use(express.json());

// REST endpoint to get poll (optional, for debugging)
app.get('/api/poll', (req, res) => {
  res.json({ poll: activePoll });
});

// Socket.io event handlers
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Event: Create Poll
  socket.on('create_poll', ({ title, options, maxVotes }) => {
    try {
      // Validate input
      if (!title || !options || !Array.isArray(options) || options.length < 2) {
        socket.emit('error', { message: '잘못된 투표 데이터입니다' });
        return;
      }

      if (!maxVotes || maxVotes < 1 || maxVotes > options.length) {
        socket.emit('error', { message: '잘못된 최대 투표 수입니다' });
        return;
      }

      // Create poll object
      const pollId = uuidv4();
      activePoll = {
        id: pollId,
        title,
        maxVotes,
        options: options.map((text, index) => ({
          id: `opt-${index}`,
          text,
          votes: 0
        })),
        votedFingerprints: [],
        createdAt: new Date().toISOString(),
        serverIP: LOCAL_IP
      };

      console.log('Poll created:', activePoll);
      socket.emit('poll_created', { pollId, success: true });

      // Broadcast to all clients
      io.emit('poll_update', { poll: activePoll });
    } catch (error) {
      console.error('Error creating poll:', error);
      socket.emit('error', { message: '투표 생성에 실패했습니다' });
    }
  });

  // Event: Get Poll
  socket.on('get_poll', () => {
    if (!activePoll) {
      socket.emit('error', { message: '진행 중인 투표가 없습니다' });
      return;
    }

    // Send poll data without voted fingerprints (security)
    const pollData = {
      id: activePoll.id,
      title: activePoll.title,
      maxVotes: activePoll.maxVotes,
      options: activePoll.options,
      createdAt: activePoll.createdAt,
      serverIP: activePoll.serverIP
    };

    socket.emit('poll_data', { poll: pollData });
  });

  // Event: Vote
  socket.on('vote', ({ voterId, optionIds }) => {
    try {
      if (!activePoll) {
        socket.emit('vote_error', { message: '진행 중인 투표가 없습니다' });
        return;
      }

      if (!voterId || !optionIds || !Array.isArray(optionIds)) {
        socket.emit('vote_error', { message: '잘못된 투표 데이터입니다' });
        return;
      }

      // Validate optionIds count
      if (optionIds.length < 1 || optionIds.length > activePoll.maxVotes) {
        socket.emit('vote_error', {
          message: `1개에서 ${activePoll.maxVotes}개 사이로 선택해야 합니다`
        });
        return;
      }

      // Create fingerprint: voterId + IP address
      const ipAddress = socket.handshake.address;
      const fingerprint = `${voterId}_${ipAddress}`;

      // Check duplicate vote
      if (activePoll.votedFingerprints.includes(fingerprint)) {
        socket.emit('vote_error', { message: '이미 투표하셨습니다' });
        return;
      }

      // Validate option IDs exist
      const validOptionIds = activePoll.options.map(opt => opt.id);
      const invalidOptions = optionIds.filter(id => !validOptionIds.includes(id));
      if (invalidOptions.length > 0) {
        socket.emit('vote_error', { message: '잘못된 선택지입니다' });
        return;
      }

      // Process vote
      optionIds.forEach(optionId => {
        const option = activePoll.options.find(opt => opt.id === optionId);
        if (option) {
          option.votes += 1;
        }
      });

      // Record fingerprint
      activePoll.votedFingerprints.push(fingerprint);

      console.log(`Vote recorded from ${fingerprint}:`, optionIds);

      // Confirm to voter
      socket.emit('vote_success', { success: true });

      // Broadcast updated results to all clients
      io.emit('poll_update', { poll: activePoll });

    } catch (error) {
      console.error('Error processing vote:', error);
      socket.emit('vote_error', { message: '투표 처리에 실패했습니다' });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = 3001;
const HOST = '0.0.0.0'; // 모든 네트워크 인터페이스에서 접속 허용
httpServer.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🌐 Network access: http://${LOCAL_IP}:${PORT}`);
  console.log(`📡 Socket.io ready for connections`);
});
