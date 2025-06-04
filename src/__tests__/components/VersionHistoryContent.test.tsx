import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from 'react-query';
import { MemoryRouter } from 'react-router-dom';
import { VersionHistory } from '@/lib/typings/salinaV2/ISalinaTranscribe';

// Create mock functions
const mockGetVersionHistoryQuery = vi.fn();
const mockGetVersionHistoryTranslatedQuery = vi.fn();
const mockSetModalConfig = vi.fn();
const mockUseTranslatedStore = vi.fn();
const mockQueryClient = {
  invalidateQueries: vi.fn(),
};

// Mock dependencies with correct paths
vi.mock('@/dataServices/salina/new-workflow/versionHistory', () => ({
  default: () => ({
    getVersionHistoryQuery: mockGetVersionHistoryQuery,
    getVersionHistoryTranslatedQuery: mockGetVersionHistoryTranslatedQuery,
  }),
}));

vi.mock('@/zustand/stores/mainStore', () => ({
  useMainStore: () => ({
    setModalConfig: mockSetModalConfig,
  }),
}));

vi.mock('@/zustand/stores', () => ({
  useTranslatedStore: mockUseTranslatedStore,
}));

vi.mock('react-query', async () => {
  const actual = await vi.importActual('react-query');
  return {
    ...actual,
    useQueryClient: () => mockQueryClient,
  };
});

vi.mock('@/lib/utils', () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(' '),
  formatDateAndTimeWithDateFns: () => ({
    date: '2024-01-15',
    time: '10:30 AM',
  }),
  getTranslationService: () => 'test-service',
}));

vi.mock('@/components/ui', () => ({
  Button: ({ children, id, variant, className, ...props }: any) => (
    <button data-testid={id} data-variant={variant} className={className} {...props}>
      {children}
    </button>
  ),
}));

vi.mock('@/components/ui/dropdown-menu', () => ({
  DropdownMenuItem: ({ children, className, ...props }: { children: React.ReactNode; className?: string }) => (
    <div data-testid="dropdown-menu-item" className={className} {...props}>
      {children}
    </div>
  ),
}));

vi.mock('@/components/customs/AnimatedLoader/AnimatedLoader', () => ({
  AnimatedLoader: ({ className }: { className: string }) => (
    <div data-testid="animated-loader" className={className}>
      Loading...
    </div>
  ),
}));

vi.mock('@/components/customs/Transcription/NewWorkflow/RestoreVersionModal', () => ({
  default: ({ version, state }: { version: number; state: string }) => (
    <div data-testid="restore-version-modal">
      Restore Version Modal - Version: {version}, State: {state}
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
      <MemoryRouter initialEntries={['/?translationLanguage=es']}>
        {children}
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('VersionHistoryContent', () => {
  let VersionHistoryContent: any;

  const mockVersionHistoryData: VersionHistory[] = [
    {
      date_created: '2024-01-15T10:30:00Z',
      version: 0,
    },
    {
      date_created: '2024-01-14T15:45:00Z',
      version: 1,
    },
    {
      date_created: '2024-01-13T09:15:00Z',
      version: 2,
    },
  ];

  beforeEach(async () => {
    vi.clearAllMocks();

    // Set up default mock returns
    mockUseTranslatedStore.mockReturnValue({
      isWordCountMatch: true,
    });

    mockGetVersionHistoryQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
    });

    mockGetVersionHistoryTranslatedQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
    });

    // Dynamically import component after mocks are set up
    const module = await import('@/components/customs/Transcription/NewWorkflow/VersionHistoryContent');
    VersionHistoryContent = module.default;
  });

  it('should show loading state when data is loading', () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    expect(screen.getByTestId('animated-loader')).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should show loading state for translated when translated data is loading', () => {
    mockGetVersionHistoryTranslatedQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="translated" />
      </TestWrapper>
    );

    expect(screen.getByTestId('animated-loader')).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should show "No version history found" when no data', () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: [],
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    expect(screen.getByText('No version history found')).toBeInTheDocument();
  });

  it('should show "No version history found" when only one version exists', () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: [mockVersionHistoryData[0]],
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    expect(screen.getByText('No version history found')).toBeInTheDocument();
  });

  it('should show "No version history found" when data is null', () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: null,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    expect(screen.getByText('No version history found')).toBeInTheDocument();
  });

  it('should render version history items correctly for original state', () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    // Check for "Revert to Original" for version 0
    expect(screen.getByText('Revert to Original')).toBeInTheDocument();
    
    // Check for formatted dates for other versions
    expect(screen.getAllByText('2024-01-15')).toHaveLength(2); // Version 0 shows time, others show date
    expect(screen.getAllByText('10:30 AM')).toHaveLength(3); // All show time
    
    // Check for restore buttons
    expect(screen.getAllByText('Restore')).toHaveLength(3);
  });

  it('should render version history items correctly for translated state', () => {
    mockGetVersionHistoryTranslatedQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="translated" />
      </TestWrapper>
    );

    expect(screen.getByText('Revert to Original')).toBeInTheDocument();
    expect(screen.getAllByText('Restore')).toHaveLength(3);
  });

  it('should handle restore version click correctly', async () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    const restoreArea = document.getElementById('restore-version-0-button');
    expect(restoreArea).toBeInTheDocument();
    
    fireEvent.click(restoreArea!);

    // Verify queries were invalidated
    expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['version-history-paragraphs'],
    });
    expect(mockQueryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['version-history-sentences'],
    });

    // Verify modal config was set
    await waitFor(() => {
      expect(mockSetModalConfig).toHaveBeenCalledWith({
        modalOpen: true,
        modalChildren: expect.any(Object),
        modalClass: 'w-[30rem] pt-4 px-6 pb-8',
      });
    }, { timeout: 100 });
  });

  it('should call correct query based on state', () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-process-id" state="original" />
      </TestWrapper>
    );

    expect(mockGetVersionHistoryQuery).toHaveBeenCalledWith({
      payload: { process_id: 'test-process-id' },
      enabled: true,
    });

    expect(mockGetVersionHistoryTranslatedQuery).toHaveBeenCalledWith({
      payload: {
        process_id: 'test-process-id',
        model_used: 'test-service',
        language: 'es',
      },
      enabled: false,
    });
  });

  it('should call correct query for translated state', () => {
    mockGetVersionHistoryTranslatedQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-process-id" state="translated" />
      </TestWrapper>
    );

    expect(mockGetVersionHistoryQuery).toHaveBeenCalledWith({
      payload: { process_id: 'test-process-id' },
      enabled: false,
    });

    expect(mockGetVersionHistoryTranslatedQuery).toHaveBeenCalledWith({
      payload: {
        process_id: 'test-process-id',
        model_used: 'test-service',
        language: 'es',
      },
      enabled: true,
    });
  });

  it('should apply correct CSS classes based on version and data length', () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    const menuItems = screen.getAllByTestId('dropdown-menu-item');
    
    // First item (version 0) should have border-t-[3px]
    expect(menuItems[0]).toHaveClass('border-t-[3px] border-stroke-card');
    
    // Other items should have border-b
    expect(menuItems[1]).toHaveClass('border-b border-stroke-card');
    expect(menuItems[2]).toHaveClass('border-b border-stroke-card');
  });

  it('should generate correct restore button IDs', () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    expect(screen.getByTestId('restore-version-button-0')).toBeInTheDocument();
    expect(screen.getByTestId('restore-version-button-1')).toBeInTheDocument();
    expect(screen.getByTestId('restore-version-button-2')).toBeInTheDocument();
  });

  it('should generate correct restore area IDs', () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    expect(document.getElementById('restore-version-0-button')).toBeInTheDocument();
    expect(document.getElementById('restore-version-1-button')).toBeInTheDocument();
    expect(document.getElementById('restore-version-2-button')).toBeInTheDocument();
  });

  it('should handle empty translation language from search params', () => {
    // Create a wrapper with no translation language
    const TestWrapperNoLang = ({ children }: { children: React.ReactNode }) => {
      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      return (
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={['/']}>
            {children}
          </MemoryRouter>
        </QueryClientProvider>
      );
    };

    mockGetVersionHistoryTranslatedQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapperNoLang>
        <VersionHistoryContent processId="test-process-id" state="translated" />
      </TestWrapperNoLang>
    );

    expect(mockGetVersionHistoryTranslatedQuery).toHaveBeenCalledWith({
      payload: {
        process_id: 'test-process-id',
        model_used: 'test-service',
        language: '',
      },
      enabled: true,
    });
  });

  it('should handle multiple restore button clicks', async () => {
    mockGetVersionHistoryQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-id" state="original" />
      </TestWrapper>
    );

    const restoreArea0 = document.getElementById('restore-version-0-button');
    const restoreArea1 = document.getElementById('restore-version-1-button');

    expect(restoreArea0).toBeInTheDocument();
    expect(restoreArea1).toBeInTheDocument();

    fireEvent.click(restoreArea0!);
    fireEvent.click(restoreArea1!);

    // Verify multiple calls to invalidate queries
    expect(mockQueryClient.invalidateQueries).toHaveBeenCalledTimes(4); // 2 calls per click
    
    // Verify multiple calls to set modal config
    await waitFor(() => {
      expect(mockSetModalConfig).toHaveBeenCalledTimes(2);
    }, { timeout: 100 });
  });

  it('should handle isWordCountMatch false', () => {
    mockUseTranslatedStore.mockReturnValue({
      isWordCountMatch: false,
    });

    mockGetVersionHistoryTranslatedQuery.mockReturnValue({
      data: mockVersionHistoryData,
      isLoading: false,
    });

    render(
      <TestWrapper>
        <VersionHistoryContent processId="test-process-id" state="translated" />
      </TestWrapper>
    );

    expect(mockGetVersionHistoryTranslatedQuery).toHaveBeenCalledWith({
      payload: {
        process_id: 'test-process-id',
        model_used: 'test-service',
        language: 'es',
      },
      enabled: true,
    });
  });
});