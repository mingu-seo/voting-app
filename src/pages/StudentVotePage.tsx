import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { v4 as uuidv4 } from 'uuid';
import socket from '../socket';
import { Button } from '../components/Button';
import { Card, Container, Title, Subtitle } from '../components/Card';
import { OptionCard, OptionText, CheckMark } from '../components/OptionCard';
import type { Poll, VotePayload, VoteResponse, ErrorResponse } from '../types';

const VotingCard = styled(Card)`
  width: 100%;
  max-width: 600px;
`;

const OptionsList = styled.div`
  margin: 2rem 0;
`;

const InfoBox = styled.div`
  background: var(--sky-light);
  padding: 1rem;
  border-radius: 0.5rem;
  margin-bottom: 1.5rem;
  text-align: center;
  color: var(--gray-700);
  font-size: 0.875rem;
`;

const ErrorMessage = styled.div`
  padding: 1rem;
  background: #fee;
  border: 2px solid var(--error);
  border-radius: 0.5rem;
  color: var(--error);
  font-weight: 500;
  margin-bottom: 1rem;
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: var(--gray-600);
  font-size: 1.125rem;
`;

const SelectedCount = styled.div`
  text-align: center;
  font-size: 0.875rem;
  color: var(--gray-600);
  margin-top: 1rem;
`;

const StudentVotePage = () => {
  const navigate = useNavigate();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [voterId, setVoterId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get or create voter ID
    let storedVoterId = localStorage.getItem('voterId');
    if (!storedVoterId) {
      storedVoterId = uuidv4();
      localStorage.setItem('voterId', storedVoterId);
    }
    setVoterId(storedVoterId);

    // Request poll data
    socket.emit('get_poll');

    socket.once('poll_data', ({ poll: pollData }: { poll: Poll }) => {
      setPoll(pollData);
      setLoading(false);
    });

    socket.once('error', (response: ErrorResponse) => {
      setError(response.message || 'No active poll available');
      setLoading(false);
    });

    return () => {
      socket.off('poll_data');
      socket.off('error');
    };
  }, []);

  const handleOptionToggle = (optionId: string) => {
    if (!poll) return;

    setSelectedOptions(prev => {
      const isSelected = prev.includes(optionId);

      if (isSelected) {
        // Deselect
        return prev.filter(id => id !== optionId);
      } else {
        // Select (check max limit)
        if (prev.length >= poll.maxVotes) {
          // If single choice, replace
          if (poll.maxVotes === 1) {
            return [optionId];
          }
          // If multiple choice, show error
          setError(`최대 ${poll.maxVotes}개까지만 선택할 수 있습니다`);
          setTimeout(() => setError(''), 3000);
          return prev;
        }
        return [...prev, optionId];
      }
    });
  };

  const handleSubmit = () => {
    if (!poll) return;

    setError('');

    // Validation
    if (selectedOptions.length === 0) {
      setError('최소 1개 이상 선택해주세요');
      return;
    }

    if (selectedOptions.length > poll.maxVotes) {
      setError(`최대 ${poll.maxVotes}개까지만 선택할 수 있습니다`);
      return;
    }

    setSubmitting(true);

    const payload: VotePayload = {
      voterId,
      optionIds: selectedOptions
    };

    // Listen for response
    socket.once('vote_success', (response: VoteResponse) => {
      setSubmitting(false);
      if (response.success) {
        navigate('/vote/done');
      }
    });

    socket.once('vote_error', (response: ErrorResponse) => {
      setSubmitting(false);
      setError(response.message || 'Failed to submit vote');
    });

    // Emit vote event
    socket.emit('vote', payload);
  };

  if (loading) {
    return (
      <Container>
        <LoadingMessage>투표 불러오는 중...</LoadingMessage>
      </Container>
    );
  }

  if (!poll) {
    return (
      <Container>
        <Title>진행 중인 투표 없음</Title>
        <Card>
          <p style={{ textAlign: 'center', color: 'var(--gray-600)' }}>
            {error || '현재 진행 중인 투표가 없습니다. 강사가 투표를 생성할 때까지 기다려주세요.'}
          </p>
        </Card>
      </Container>
    );
  }

  return (
    <Container>
      <Title>투표하기</Title>
      <VotingCard>
        <Subtitle>{poll.title}</Subtitle>

        <InfoBox>
          {poll.maxVotes === 1 ? '1개 선택' : `최대 ${poll.maxVotes}개 선택`} 후 제출 버튼을 눌러주세요
        </InfoBox>

        {error && <ErrorMessage>{error}</ErrorMessage>}

        <OptionsList>
          {poll.options.map(option => {
            const isSelected = selectedOptions.includes(option.id);
            return (
              <OptionCard
                key={option.id}
                selected={isSelected}
                onClick={() => handleOptionToggle(option.id)}
              >
                <OptionText>{option.text}</OptionText>
                <CheckMark visible={isSelected} />
              </OptionCard>
            );
          })}
        </OptionsList>

        <SelectedCount>
          {selectedOptions.length} / {poll.maxVotes} 선택됨
        </SelectedCount>

        <Button
          fullWidth
          size="large"
          onClick={handleSubmit}
          disabled={submitting || selectedOptions.length === 0}
          style={{ marginTop: '1.5rem' }}
        >
          {submitting ? '제출 중...' : '투표 제출'}
        </Button>
      </VotingCard>
    </Container>
  );
};

export default StudentVotePage;
