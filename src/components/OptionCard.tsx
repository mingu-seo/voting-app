import styled from 'styled-components';

interface OptionCardProps {
  selected?: boolean;
}

export const OptionCard = styled.div<OptionCardProps>`
  background: ${props => props.selected ? 'var(--sky-light)' : 'var(--white)'};
  border: 3px solid ${props => props.selected ? 'var(--primary-blue)' : 'var(--gray-200)'};
  border-radius: 0.75rem;
  padding: 1.5rem;
  margin-bottom: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;

  &:hover {
    border-color: var(--primary-blue);
    background: ${props => props.selected ? 'var(--sky-light)' : 'var(--sky-light)'};
    transform: translateX(4px);
  }

  &:active {
    transform: scale(0.98);
  }
`;

export const OptionText = styled.span`
  font-size: 1.125rem;
  font-weight: 500;
  color: var(--gray-900);
  flex: 1;
`;

export const CheckMark = styled.span<{ visible: boolean }>`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--primary-blue);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--white);
  font-size: 0.875rem;
  opacity: ${props => props.visible ? 1 : 0};
  transition: opacity 0.2s ease;

  &::after {
    content: '✓';
  }
`;

interface ResultBarProps {
  percentage: number;
}

export const ResultBar = styled.div<ResultBarProps>`
  width: 100%;
  height: 8px;
  background: var(--gray-200);
  border-radius: 4px;
  overflow: hidden;
  margin-top: 0.5rem;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: ${props => props.percentage}%;
    background: linear-gradient(90deg, var(--primary-blue), var(--sky-dark));
    transition: width 0.5s ease;
  }
`;

export const VoteCount = styled.span`
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary-blue);
  margin-left: 1rem;
`;
