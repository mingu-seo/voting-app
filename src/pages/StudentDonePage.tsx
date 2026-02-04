import styled from 'styled-components';
import { Card, Container, Title } from '../components/Card';

const SuccessIcon = styled.div`
  width: 100px;
  height: 100px;
  background: var(--success);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: var(--white);
  margin: 2rem auto;
  animation: scaleIn 0.5s ease;

  @keyframes scaleIn {
    from {
      transform: scale(0);
    }
    to {
      transform: scale(1);
    }
  }
`;

const Message = styled.p`
  text-align: center;
  font-size: 1.125rem;
  color: var(--gray-700);
  line-height: 1.6;
  margin: 1.5rem 0;
`;

const DoneCard = styled(Card)`
  width: 100%;
  max-width: 500px;
  text-align: center;
`;

const StudentDonePage = () => {
  return (
    <Container>
      <Title>감사합니다!</Title>
      <DoneCard>
        <SuccessIcon>✓</SuccessIcon>
        <Message>
          투표가 성공적으로 제출되었습니다!
          <br />
          <br />
          강사는 이제 실시간으로 귀하의 응답을 확인할 수 있습니다.
        </Message>
      </DoneCard>
    </Container>
  );
};

export default StudentDonePage;
