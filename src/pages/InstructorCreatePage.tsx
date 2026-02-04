import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import socket from '../socket';
import { Button } from '../components/Button';
import { Card, Container, Title } from '../components/Card';
import type { CreatePollPayload, PollCreatedResponse, ErrorResponse } from '../types';

const Form = styled.form`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 600;
  color: var(--gray-700);
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const Input = styled.input`
  padding: 0.875rem;
  border: 2px solid var(--gray-200);
  border-radius: 0.5rem;
  font-size: 1rem;
  background: var(--white);

  &:focus {
    border-color: var(--primary-blue);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

const OptionsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const OptionItem = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
`;

const RemoveButton = styled.button`
  background: var(--error);
  color: var(--white);
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.2s ease;

  &:hover {
    background: #dc2626;
  }
`;

const AddButton = styled(Button)`
  background: var(--success);
  &:hover {
    background: #059669;
  }
`;

const Select = styled.select`
  padding: 0.875rem;
  border: 2px solid var(--gray-200);
  border-radius: 0.5rem;
  font-size: 1rem;
  background: var(--white);
  cursor: pointer;

  &:focus {
    border-color: var(--primary-blue);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

const ErrorMessage = styled.div`
  padding: 1rem;
  background: #fee;
  border: 2px solid var(--error);
  border-radius: 0.5rem;
  color: var(--error);
  font-weight: 500;
`;

const InstructorCreatePage = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [maxVotes, setMaxVotes] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddOption = () => {
    setOptions([...options, '']);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!title.trim()) {
      setError('투표 제목을 입력해주세요');
      return;
    }

    const filteredOptions = options.filter(opt => opt.trim() !== '');
    if (filteredOptions.length < 2) {
      setError('최소 2개 이상의 선택지를 입력해주세요');
      return;
    }

    if (maxVotes < 1 || maxVotes > filteredOptions.length) {
      setError(`최대 투표 수는 1부터 ${filteredOptions.length} 사이여야 합니다`);
      return;
    }

    setLoading(true);

    const payload: CreatePollPayload = {
      title: title.trim(),
      options: filteredOptions,
      maxVotes
    };

    // Listen for response
    socket.once('poll_created', (response: PollCreatedResponse) => {
      setLoading(false);
      if (response.success) {
        navigate('/results');
      }
    });

    socket.once('error', (response: ErrorResponse) => {
      setLoading(false);
      setError(response.message || 'Failed to create poll');
    });

    // Emit create_poll event
    socket.emit('create_poll', payload);
  };

  return (
    <Container>
      <Title>투표 만들기</Title>
      <Card style={{ width: '100%', maxWidth: '600px' }}>
        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Label>투표 제목</Label>
            <Input
              type="text"
              placeholder="예: 가장 좋아하는 프로그래밍 언어는?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
            />
          </InputGroup>

          <InputGroup>
            <Label>선택지</Label>
            <OptionsList>
              {options.map((option, index) => (
                <OptionItem key={index}>
                  <Input
                    type="text"
                    placeholder={`선택지 ${index + 1}`}
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    disabled={loading}
                    style={{ flex: 1 }}
                  />
                  {options.length > 2 && (
                    <RemoveButton
                      type="button"
                      onClick={() => handleRemoveOption(index)}
                      disabled={loading}
                    >
                      삭제
                    </RemoveButton>
                  )}
                </OptionItem>
              ))}
            </OptionsList>
            <AddButton
              type="button"
              onClick={handleAddOption}
              disabled={loading}
              size="small"
            >
              + 선택지 추가
            </AddButton>
          </InputGroup>

          <InputGroup>
            <Label>학생당 최대 투표 수</Label>
            <Select
              value={maxVotes}
              onChange={(e) => setMaxVotes(Number(e.target.value))}
              disabled={loading}
            >
              {Array.from({ length: Math.min(options.length, 10) }, (_, i) => i + 1).map(num => (
                <option key={num} value={num}>
                  {num}개 선택 가능
                </option>
              ))}
            </Select>
          </InputGroup>

          {error && <ErrorMessage>{error}</ErrorMessage>}

          <Button type="submit" fullWidth size="large" disabled={loading}>
            {loading ? '생성 중...' : '투표 만들기'}
          </Button>
        </Form>
      </Card>
    </Container>
  );
};

export default InstructorCreatePage;
