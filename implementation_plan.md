# Real-time Classroom Voting App Implementation Plan

The goal is to build a real-time voting web application for classroom implementation. The instructor creates polls, and students vote via a generated URL. Results are updated in real-time.

## Architecture Decision

> [!IMPORTANT]
> **Minimal Backend Approach**: While the original request was "No Backend", real-time voting across different devices requires a central relay.
> We will use a **minimal Express + Socket.io server** (~50-100 lines of code) that:
> - Stores poll data in-memory (no database)
> - Relays real-time events between instructor and students
> - Runs on local network (no internet required)
> - Can be started with a single `npm run dev` command

## Proposed Changes

### Technology Stack
- **Frontend**: Vite + React + TypeScript
- **Styling**: `styled-components` (Blue/White/Sky theme)
- **Backend**: Minimal Express.js (~50-100 lines)
- **Real-time Communication**: `socket.io-client` (Frontend) + `socket.io` (Backend)
- **Data Storage**: In-memory (RAM) on server process - No database
- **Routing**: `react-router-dom`
- **QR Code**: `qrcode.react`
- **UUID Generation**: `uuid`

### Dependencies

**Production Dependencies**:
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.21.0",
  "styled-components": "^6.1.8",
  "socket.io-client": "^4.6.1",
  "qrcode.react": "^3.1.0",
  "uuid": "^9.0.1",
  "express": "^4.18.2",
  "socket.io": "^4.6.1"
}
```

**Dev Dependencies**:
```json
{
  "typescript": "^5.2.2",
  "vite": "^5.0.8",
  "@types/react": "^18.2.43",
  "@types/react-dom": "^18.2.17",
  "@types/styled-components": "^5.1.34",
  "@types/uuid": "^9.0.7",
  "concurrently": "^8.2.2"
}
```

### Architecture (Local Network)

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│  Instructor     │         │  Express Server  │         │   Students      │
│  (Browser)      │◄───────►│  + Socket.io     │◄───────►│  (Browsers)     │
│                 │         │  Port: 3001      │         │                 │
│  localhost:3000 │         │  (In-memory DB)  │         │  <IP>:3000      │
└─────────────────┘         └──────────────────┘         └─────────────────┘
```

### How it Works
1. **Server (Port 3001)**:
   - Express serves socket.io endpoint
   - Stores `activePoll` object in memory
   - Listens for: `create_poll`, `vote`, `get_poll` events
   - Broadcasts: `poll_created`, `vote_received`, `poll_update` events

2. **Client (Port 3000)**:
   - Vite dev server serves React app
   - Proxy `/socket.io/*` requests to port 3001
   - All pages connect to socket.io on mount

3. **Network Setup**:
   - Instructor accesses: `http://localhost:3000`
   - Students access: `http://<instructor-local-ip>:3000`
   - All devices must be on same WiFi/Network
   - Optional: Use ngrok for internet access

### Data Model (In-Memory Server State)
```javascript
let activePoll = {
  id: "uuid-v4",                    // Unique poll ID
  title: "What is your favorite color?",
  maxVotes: 2,                      // Max number of options a student can select (1 = single choice, 2+ = multiple choice)
  options: [
    { id: "opt-1", text: "Red", votes: 3 },
    { id: "opt-2", text: "Blue", votes: 7 },
    { id: "opt-3", text: "Green", votes: 2 }
  ],
  votedFingerprints: [              // Format: "voterId_ipAddress"
    "abc123_192.168.1.100",
    "def456_192.168.1.101"
  ],
  createdAt: "2026-02-03T10:30:00Z"
};
```

### Anti-Duplicate Voting Strategy
**Method**: Session ID (LocalStorage) + IP Address combination

1. **Client Side** (React):
   ```javascript
   // Generate or retrieve voter ID
   let voterId = localStorage.getItem('voterId')
   if (!voterId) {
     voterId = uuidv4()
     localStorage.setItem('voterId', voterId)
   }

   // Send with vote
   socket.emit('vote', { voterId, optionIds: ['opt-1', 'opt-2'] })
   ```

2. **Server Side** (Express):
   ```javascript
   socket.on('vote', ({ voterId, optionIds }) => {
     const fingerprint = `${voterId}_${socket.handshake.address}`

     if (activePoll.votedFingerprints.includes(fingerprint)) {
       socket.emit('vote_error', { message: 'Already voted' })
       return
     }

     // Process vote...
     activePoll.votedFingerprints.push(fingerprint)
   })
   ```

**Limitations** (Acceptable for classroom use):
- Can be bypassed by clearing LocalStorage + changing IP
- Not cryptographically secure
- Sufficient for educational/classroom environment

### Component Architecture

#### File Structure
```
vote/
├── server/
│   └── index.js                 # Express + Socket.io server (~100 lines)
├── src/
│   ├── App.tsx                  # Router setup
│   ├── socket.ts                # Socket.io client singleton
│   ├── styles/
│   │   └── GlobalStyle.ts       # Blue/White/Sky theme
│   ├── components/
│   │   ├── Button.tsx           # Styled button component
│   │   ├── Card.tsx             # Card container
│   │   └── OptionCard.tsx       # Voting option card
│   ├── pages/
│   │   ├── InstructorCreatePage.tsx    # / (Create poll form)
│   │   ├── InstructorResultsPage.tsx   # /results (Real-time dashboard)
│   │   ├── StudentVotePage.tsx         # /vote (Voting interface)
│   │   └── StudentDonePage.tsx         # /vote/done (Confirmation)
│   └── types/
│       └── index.ts             # TypeScript interfaces
├── package.json
└── vite.config.ts               # Proxy config for socket.io
```

#### Pages Detail

**1. InstructorCreatePage (`/`)**
- Poll creation form (title, options, maxVotes)
- Socket event: `socket.emit('create_poll', { title, options, maxVotes })`
- On success: Navigate to `/results`

**2. InstructorResultsPage (`/results`)**
- Displays:
  - QR Code (points to `http://<local-ip>:3000/vote`)
  - Vote URL
  - Real-time results (bar chart / ranking)
  - Total vote count
- Socket listeners:
  - `poll_update`: Update vote counts in real-time
- Ranking logic: Sort options by votes (descending)

**3. StudentVotePage (`/vote`)**
- On mount: `socket.emit('get_poll')` → receives poll data
- Displays:
  - Poll title
  - Option cards (selectable)
  - Submit button
- Validation:
  - Must select between 1 and `maxVotes` options
  - Show error if outside range
- Socket event: `socket.emit('vote', { voterId, optionIds })`
- On success: Navigate to `/vote/done`
- On error: Show error message (e.g., "Already voted")

**4. StudentDonePage (`/vote/done`)**
- Simple confirmation screen
- "Your vote has been submitted!"
- Optional: Button to view results (navigate to `/results` in view-only mode)

### Socket.io Events

#### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `create_poll` | `{ title: string, options: string[], maxVotes: number }` | Instructor creates a new poll |
| `get_poll` | `{}` | Student requests current poll data |
| `vote` | `{ voterId: string, optionIds: string[] }` | Student submits vote |

#### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `poll_created` | `{ pollId: string, success: boolean }` | Confirms poll creation |
| `poll_data` | `{ poll: Poll }` | Sends poll data to student |
| `poll_update` | `{ poll: Poll }` | Broadcasts updated results to all |
| `vote_success` | `{ success: boolean }` | Confirms vote submitted |
| `vote_error` | `{ message: string }` | Vote rejected (duplicate/invalid) |
| `error` | `{ message: string }` | General error message |

### Server Configuration

**package.json scripts**:
```json
{
  "scripts": {
    "dev": "concurrently \"npm run server\" \"npm run client\"",
    "server": "node server/index.js",
    "client": "vite",
    "build": "tsc && vite build"
  }
}
```

**vite.config.ts** (Proxy setup):
```typescript
export default defineConfig({
  server: {
    proxy: {
      '/socket.io': {
        target: 'http://localhost:3001',
        ws: true
      }
    }
  }
})
```

## Verification Plan

### Manual Testing Flow

1. **Setup**:
   ```bash
   npm install
   npm run dev  # Starts both server (3001) and client (3000)
   ```

2. **Instructor Flow**:
   - Open `http://localhost:3000`
   - Create poll:
     - Title: "What is your favorite fruit?"
     - Options: ["Apple", "Banana", "Orange"]
     - Max votes: 2
   - Click "Create Poll"
   - Verify navigation to `/results`
   - Verify QR code displayed
   - Verify vote URL shown

3. **Student Flow** (Test on same machine first):
   - Open new incognito window: `http://localhost:3000/vote`
   - Verify poll loads
   - Select 2 options (Apple, Banana)
   - Click "Submit Vote"
   - Verify navigation to `/vote/done`
   - Verify confirmation message

4. **Real-time Update**:
   - Go back to instructor `/results` page
   - Verify vote counts updated immediately:
     - Apple: 1
     - Banana: 1
     - Orange: 0

5. **Duplicate Vote Prevention**:
   - In same incognito window, go back to `/vote`
   - Try to vote again
   - Verify error message: "Already voted"

6. **Multi-device Test**:
   - Find local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
   - On phone, open: `http://<local-ip>:3000/vote`
   - Submit vote
   - Verify instructor dashboard updates

### Edge Cases to Test
- [ ] Try to select more than `maxVotes` options
- [ ] Try to submit with 0 options selected
- [ ] Clear localStorage and try voting again (should work)
- [ ] Test with 10+ simultaneous voters
- [ ] Refresh instructor page during active voting
