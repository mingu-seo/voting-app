import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { QRCodeSVG } from 'qrcode.react';
import socket from '../socket';
import { Card, Container, Title, Subtitle } from '../components/Card';
import type { Poll } from '../types';

const ResultsContainer = styled.div`
  width: 100%;
  max-width: 900px;
`;

const QRSection = styled.div`
  background: var(--white);
  padding: 2rem;
  border-radius: 1rem;
  margin-bottom: 2rem;
  text-align: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
`;

const QRWrapper = styled.div`
  display: inline-block;
  padding: 1.5rem;
  background: var(--white);
  border-radius: 0.75rem;
  border: 3px solid var(--primary-blue);
  margin: 1rem 0;
`;

const VoteURL = styled.div`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--primary-blue);
  margin-top: 1rem;
  word-break: break-all;
`;

const StatsSection = styled.div`
  display: flex;
  justify-content: space-around;
  margin: 2rem 0;
  padding: 1.5rem;
  background: var(--sky-light);
  border-radius: 0.75rem;
`;

const StatBox = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--primary-blue);
`;

const StatLabel = styled.div`
  font-size: 0.875rem;
  color: var(--gray-600);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-top: 0.5rem;
`;

const ResultsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ResultItem = styled.div`
  background: var(--white);
  padding: 1.5rem;
  border-radius: 0.75rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`;

const ResultHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
`;

const OptionText = styled.div`
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--gray-900);
  flex: 1;
`;

const VoteCount = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary-blue);
  margin-left: 1rem;
`;

const Rank = styled.div`
  background: var(--primary-blue);
  color: var(--white);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  margin-right: 1rem;
`;

const ProgressBar = styled.div<{ percentage: number }>`
  width: 100%;
  height: 12px;
  background: var(--gray-200);
  border-radius: 6px;
  overflow: hidden;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: ${props => props.percentage}%;
    background: linear-gradient(90deg, var(--primary-blue), var(--primary-blue-light));
    transition: width 0.5s ease;
  }
`;

const Percentage = styled.span`
  font-size: 0.875rem;
  color: var(--gray-600);
  margin-left: 0.5rem;
`;

const NoDataMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: var(--gray-600);
  font-size: 1.125rem;
`;

const CollapsibleHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  padding: 1rem;
  background: var(--white);
  border-radius: 0.75rem;
  margin-bottom: 1rem;
  transition: all 0.3s ease;
  user-select: none;

  &:hover {
    background: var(--sky-light);
  }
`;

const ToggleIcon = styled.span<{ isExpanded: boolean }>`
  font-size: 1.25rem;
  transition: transform 0.3s ease;
  transform: ${props => props.isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'};
`;

const CollapsibleContent = styled.div<{ isExpanded: boolean }>`
  max-height: ${props => props.isExpanded ? '10000px' : '0'};
  overflow: hidden;
  transition: max-height 0.5s ease;
`;

const InstructorResultsPage = () => {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [isResultsExpanded, setIsResultsExpanded] = useState(false);

  useEffect(() => {
    // Listen for poll updates
    socket.on('poll_update', ({ poll: updatedPoll }: { poll: Poll }) => {
      setPoll(updatedPoll);
    });

    // Request current poll data
    socket.emit('get_poll');

    socket.once('poll_data', ({ poll: pollData }: { poll: Poll }) => {
      setPoll(pollData);
    });

    socket.once('error', () => {
      // No active poll
      setPoll(null);
    });

    return () => {
      socket.off('poll_update');
    };
  }, []);

  if (!poll) {
    return (
      <Container>
        <Title>투표 결과</Title>
        <Card>
          <NoDataMessage>진행 중인 투표가 없습니다. 먼저 투표를 생성해주세요!</NoDataMessage>
        </Card>
      </Container>
    );
  }

  // Calculate total votes
  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);

  // Sort options by votes (descending)
  const sortedOptions = [...poll.options].sort((a, b) => b.votes - a.votes);

  // Use server IP for student vote URL
  const voteURL = poll.serverIP
    ? `http://${poll.serverIP}:3000/vote`
    : `${window.location.origin}/vote`;

  return (
    <Container>
      <Title>투표 결과</Title>
      <ResultsContainer>
        <QRSection>
          <Subtitle>{poll.title}</Subtitle>
          <p style={{ color: 'var(--gray-600)', marginBottom: '1rem' }}>
            학생들은 QR 코드를 스캔하거나 아래 URL로 접속하여 투표할 수 있습니다
          </p>
          <QRWrapper>
            <QRCodeSVG value={voteURL} size={200} level="H" />
          </QRWrapper>
          <VoteURL>{voteURL}</VoteURL>
        </QRSection>

        <StatsSection>
          <StatBox>
            <StatValue>{totalVotes}</StatValue>
            <StatLabel>총 투표 수</StatLabel>
          </StatBox>
          <StatBox>
            <StatValue>{poll.options.length}</StatValue>
            <StatLabel>선택지 수</StatLabel>
          </StatBox>
          <StatBox>
            <StatValue>{poll.maxVotes}</StatValue>
            <StatLabel>최대 투표 수</StatLabel>
          </StatBox>
        </StatsSection>

        <CollapsibleHeader onClick={() => setIsResultsExpanded(!isResultsExpanded)}>
          <Subtitle style={{ margin: 0 }}>실시간 결과</Subtitle>
          <ToggleIcon isExpanded={isResultsExpanded}>▼</ToggleIcon>
        </CollapsibleHeader>

        <CollapsibleContent isExpanded={isResultsExpanded}>
          <ResultsList>
            {sortedOptions.map((option, index) => {
              const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
              return (
                <ResultItem key={option.id}>
                  <ResultHeader>
                    <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                      <Rank>#{index + 1}</Rank>
                      <OptionText>{option.text}</OptionText>
                    </div>
                    <VoteCount>
                      {option.votes}
                      <Percentage>({percentage.toFixed(1)}%)</Percentage>
                    </VoteCount>
                  </ResultHeader>
                  <ProgressBar percentage={percentage} />
                </ResultItem>
              );
            })}
          </ResultsList>
        </CollapsibleContent>
      </ResultsContainer>
    </Container>
  );
};

export default InstructorResultsPage;
