import { Astronaut } from '@/assets/icons';
import CreateAgentModalContent from '@/components/customs/Agents/MyAgents/CreateAgentModalContent';
import { Button } from '@/components/ui';
import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';

global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// const queryClient = new QueryClient();

// const renderWithRouter = (component: ReactNode) => {
//   return render(
//     <QueryClientProvider client={queryClient}>
//       <MemoryRouter>{component}</MemoryRouter>
//     </QueryClientProvider>,
//   );
// };

const setModalConfig = vi.fn();

describe('Button', () => {
  it('should open a modal when clicked', () => {
    // Arrange
    const { getByText } = render(
      <Button
        variant="outline"
        className="px-3 text-sm font-medium h-full items-center py-1.5"
        icon={<Astronaut className="white-icon" />}
        size="sm"
        onClick={() =>
          setModalConfig({
            modalOpen: true,
            modalChildren: <CreateAgentModalContent />,
            modalClass: 'w-[40rem] pt-4 px-6 pb-8',
          })
        }
      >
        Create Agent
      </Button>,
    );

    // Act
    fireEvent.click(getByText('Create Agent'));

    // Assert
    expect(setModalConfig).toHaveBeenCalledWith(
      expect.objectContaining({
        modalOpen: true,
        modalChildren: <CreateAgentModalContent />,
      }),
    );
  });

  // describe('CreateAgentModal', () => {
  //   it('should show a heading when rendered', () => {
  //     const { getByText } = renderWithRouter(<CreateAgentModalContent />);

  //     const text = getByText('Create New Agent');

  //     expect(text).toBeVisible();
  //   });
  // });
});
