import styled from 'styled-components';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
}

export const Button = styled.button<ButtonProps>`
  padding: ${props => {
    switch (props.size) {
      case 'small': return '0.5rem 1rem';
      case 'large': return '1rem 2rem';
      default: return '0.75rem 1.5rem';
    }
  }};
  font-size: ${props => {
    switch (props.size) {
      case 'small': return '0.875rem';
      case 'large': return '1.125rem';
      default: return '1rem';
    }
  }};
  font-weight: 600;
  border-radius: 0.5rem;
  width: ${props => props.fullWidth ? '100%' : 'auto'};
  transition: all 0.2s ease;

  ${props => {
    switch (props.variant) {
      case 'secondary':
        return `
          background: var(--gray-100);
          color: var(--gray-700);
          &:hover:not(:disabled) {
            background: var(--gray-200);
          }
        `;
      case 'outline':
        return `
          background: transparent;
          color: var(--primary-blue);
          border: 2px solid var(--primary-blue);
          &:hover:not(:disabled) {
            background: var(--sky-light);
          }
        `;
      default: // primary
        return `
          background: var(--primary-blue);
          color: var(--white);
          &:hover:not(:disabled) {
            background: var(--primary-blue-hover);
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
          }
        `;
    }
  }}

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

Button.defaultProps = {
  variant: 'primary',
  size: 'medium',
  fullWidth: false
};
