export interface Option {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  title: string;
  maxVotes: number;
  options: Option[];
  createdAt: string;
  serverIP?: string;
}

export interface CreatePollPayload {
  title: string;
  options: string[];
  maxVotes: number;
}

export interface VotePayload {
  voterId: string;
  optionIds: string[];
}

export interface PollCreatedResponse {
  pollId: string;
  success: boolean;
}

export interface VoteResponse {
  success: boolean;
}

export interface ErrorResponse {
  message: string;
}
