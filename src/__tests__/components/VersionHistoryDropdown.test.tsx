import VersionHistoryDropdown from '@/components/customs/Transcription/NewWorkflow/VersionHistoryDropdown';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from 'react-query';

// Mock dependencies
vi.mock('@/assets/icons/Icon', () => ({
  default: {
    History: ({ className }: { className: string }) => (
      <svg data-testid="history-icon" className={className} />
    ),
  },
}));

vi.mock('@/components/ui/dropdown-menu', () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-menu">{children}</div>
  ),
  DropdownMenuTrigger: ({
    children,
    className,
    id,
  }: {
    children: React.ReactNode;
    className?: string;
    id?: string;
  }) => (
    <button data-testid="dropdown-trigger" className={className} id={id}>
      {children}
    </button>
  ),
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-content">{children}</div>
  ),
}));

vi.mock('@/components/customs/Wrappers/TooltipWrapper', () => ({
  default: ({
    children,
    content,
  }: {
    children: React.ReactNode;
    content: string;
  }) => (
    <div data-testid="tooltip-wrapper" title={content}>
      {children}
    </div>
  ),
}));

vi.mock('@/components/customs/Transcription/NewWorkflow/VersionHistoryContent', () => ({
  default: ({ processId, state }: { processId: string; state: string }) => (
    <div data-testid="version-history-content">
      Content for {processId} - {state}
    </div>
  ),
}));

// Test wrapper component
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('VersionHistoryDropdown', () => {
  const defaultProps = {
    processId: 'test-process-id',
    isTranscribing: false,
    state: 'original' as const,
    isTranslatingTranscript: false,
  };

  it('should render correctly with default props', () => {
    render(
      <TestWrapper>
        <VersionHistoryDropdown {...defaultProps} />
      </TestWrapper>
    );

    expect(screen.getByTestId('dropdown-menu')).toBeInTheDocument();
    expect(screen.getByTestId('tooltip-wrapper')).toHaveAttribute(
      'title',
      'History',
    );
    expect(screen.getByTestId('dropdown-trigger')).toBeInTheDocument();
    expect(screen.getByTestId('history-icon')).toBeInTheDocument();
    expect(screen.getByTestId('version-history-content')).toBeInTheDocument();
  });

  it('should have correct trigger button id', () => {
    render(
      <TestWrapper>
        <VersionHistoryDropdown {...defaultProps} />
      </TestWrapper>
    );

    const trigger = screen.getByTestId('dropdown-trigger');
    expect(trigger).toHaveAttribute('id', 'version-history-original-button');
  });

  it('should disable dropdown when isTranscribing is true', () => {
    render(
      <TestWrapper>
        <VersionHistoryDropdown {...defaultProps} isTranscribing={true} />
      </TestWrapper>
    );

    const trigger = screen.getByTestId('dropdown-trigger');
    expect(trigger).toHaveClass('pointer-events-none', 'opacity-50');
  });

  it('should disable dropdown when isTranslatingTranscript is true and state is translated', () => {
    render(
      <TestWrapper>
        <VersionHistoryDropdown
          {...defaultProps}
          isTranslatingTranscript={true}
          state="translated"
        />
      </TestWrapper>
    );

    const trigger = screen.getByTestId('dropdown-trigger');
    expect(trigger).toHaveClass('pointer-events-none', 'opacity-50');
  });

  it('should not disable dropdown when isTranslatingTranscript is true but state is original', () => {
    render(
      <TestWrapper>
        <VersionHistoryDropdown
          {...defaultProps}
          isTranslatingTranscript={true}
          state="original"
        />
      </TestWrapper>
    );

    const trigger = screen.getByTestId('dropdown-trigger');
    expect(trigger).not.toHaveClass('pointer-events-none');
    expect(trigger).not.toHaveClass('opacity-50');
  });

  it('should pass correct props to VersionHistoryContent', () => {
    render(
      <TestWrapper>
        <VersionHistoryDropdown {...defaultProps} />
      </TestWrapper>
    );

    const content = screen.getByTestId('version-history-content');
    expect(content).toHaveTextContent('Content for test-process-id - original');
  });

  it('should render with translated state', () => {
    render(
      <TestWrapper>
        <VersionHistoryDropdown {...defaultProps} state="translated" />
      </TestWrapper>
    );

    const content = screen.getByTestId('version-history-content');
    expect(content).toHaveTextContent(
      'Content for test-process-id - translated',
    );
  });

  it('should have correct CSS classes for enabled state', () => {
    render(
      <TestWrapper>
        <VersionHistoryDropdown {...defaultProps} />
      </TestWrapper>
    );

    const trigger = screen.getByTestId('dropdown-trigger');
    expect(trigger).toHaveClass(
      'cursor-pointer',
      'rounded-md',
      'hover:bg-hover-dropdown',
      'duration-300',
      'p-2',
      'flex',
      'items-center',
    );
  });
});