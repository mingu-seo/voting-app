# Real-time Classroom Voting App - Task List

## Phase 1: Project Setup
- [x] Create `implementation_plan.md` <!-- id: 0 -->
- [ ] Initialize Vite + React + TypeScript project <!-- id: 1 -->
  ```bash
  npm create vite@latest . -- --template react-ts
  ```
- [ ] Install dependencies <!-- id: 2 -->
  ```bash
  npm install styled-components socket.io-client react-router-dom qrcode.react uuid
  npm install -D @types/styled-components @types/uuid concurrently
  npm install express socket.io  # Server dependencies
  ```
- [ ] Setup project structure (folders: server, src/pages, src/components, src/styles, src/types) <!-- id: 3 -->
- [ ] Create `vite.config.ts` with socket.io proxy configuration <!-- id: 4 -->

## Phase 2: Backend - Minimal Express Server
- [ ] Create `server/index.js` - Express + Socket.io setup <!-- id: 5 -->
  - Express server on port 3001
  - CORS configuration
  - In-memory `activePoll` object
- [ ] Implement `create_poll` event handler <!-- id: 6 -->
  - Validate input (title, options, maxVotes)
  - Generate poll ID with uuid
  - Save to memory
  - Emit `poll_created` event
- [ ] Implement `get_poll` event handler <!-- id: 7 -->
  - Return current `activePoll` data
  - Emit `poll_data` event
- [ ] Implement `vote` event handler <!-- id: 8 -->
  - Extract voterId + IP address
  - Check duplicate vote (fingerprint)
  - Update vote counts
  - Broadcast `poll_update` to all clients
  - Emit `vote_success` or `vote_error`
- [ ] Add package.json scripts (dev, server, client) <!-- id: 9 -->

## Phase 3: Frontend - Core Setup
- [ ] Create TypeScript interfaces in `src/types/index.ts` <!-- id: 10 -->
  - Poll, Option, VotePayload types
- [ ] Create `src/socket.ts` - Socket.io client singleton <!-- id: 11 -->
  - Connect to `http://localhost:3001`
  - Export socket instance
- [ ] Create `src/styles/GlobalStyle.ts` - Blue/White/Sky theme <!-- id: 12 -->
  - CSS reset
  - Color variables
  - Font styles
- [ ] Setup `src/App.tsx` with react-router-dom <!-- id: 13 -->
  - Routes: /, /results, /vote, /vote/done

## Phase 4: Shared Components
- [ ] Create `src/components/Button.tsx` - Styled button component <!-- id: 14 -->
- [ ] Create `src/components/Card.tsx` - Card container <!-- id: 15 -->
- [ ] Create `src/components/OptionCard.tsx` - Voting option card (clickable, selected state) <!-- id: 16 -->

## Phase 5: Instructor Pages
- [ ] Implement `src/pages/InstructorCreatePage.tsx` <!-- id: 17 -->
  - Form: title input, options inputs (dynamic add/remove), maxVotes selector
  - Client-side validation
  - Socket emit: `create_poll`
  - Navigate to `/results` on success
- [ ] Implement `src/pages/InstructorResultsPage.tsx` <!-- id: 18 -->
  - Display QR code (using qrcode.react)
  - Display vote URL
  - Socket listener: `poll_update`
  - Real-time results display (bar chart or list)
  - Ranking logic (sort by votes desc)
  - Show total vote count

## Phase 6: Student Pages
- [ ] Implement `src/pages/StudentVotePage.tsx` <!-- id: 19 -->
  - On mount: emit `get_poll`, listen for `poll_data`
  - Generate/retrieve voterId from localStorage
  - Display poll title and options
  - Multi-select logic (enforce maxVotes limit)
  - Submit button (validates selection count)
  - Socket emit: `vote`
  - Listen for `vote_success` / `vote_error`
  - Navigate to `/vote/done` on success
- [ ] Implement `src/pages/StudentDonePage.tsx` <!-- id: 20 -->
  - Simple confirmation message
  - "Your vote has been submitted!"

## Phase 7: Testing & Refinement
- [ ] Test single-device flow (localhost) <!-- id: 21 -->
  - Create poll → Vote → See results update
- [ ] Test duplicate vote prevention <!-- id: 22 -->
  - Vote twice from same browser
  - Clear localStorage and vote again
- [ ] Test multi-select logic <!-- id: 23 -->
  - Try selecting more than maxVotes
  - Try submitting with 0 selections
- [ ] Test multi-device flow (local network) <!-- id: 24 -->
  - Get local IP
  - Vote from phone/another computer
- [ ] Handle edge cases <!-- id: 25 -->
  - No active poll
  - Server disconnected
  - Invalid poll data

## Phase 8: Documentation
- [ ] Create `README.md` with setup instructions <!-- id: 26 -->
- [ ] Create `WALKTHROUGH.md` with usage guide <!-- id: 27 -->
- [ ] Add comments to server code <!-- id: 28 -->
