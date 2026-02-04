import styled from 'styled-components';

export const Card = styled.div`
  background: var(--white);
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05), 0 10px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 8px 12px rgba(0, 0, 0, 0.1), 0 15px 25px rgba(0, 0, 0, 0.15);
  }
`;

export const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

export const Title = styled.h1`
  color: var(--gray-900);
  text-align: center;
  margin-bottom: 2rem;
`;

export const Subtitle = styled.h2`
  color: var(--gray-700);
  text-align: center;
  margin-bottom: 1.5rem;
`;
