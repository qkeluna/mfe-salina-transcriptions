import Folder2 from '@/assets/icons/Folder2';
import CreateUpdateFolder from '@/components/customs/MyFiles/CreateUpdateFolder';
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

describe('CreateFolderButton', () => {
  it('should open a modal when clicked', () => {
    // Arrange
    const { getByText } = render(
      <Button
        variant="outline"
        className="px-3 text-sm font-medium h-full items-center py-1.5"
        icon={<Folder2 className="w-4 h-4" />}
        size="sm"
        onClick={() =>
          setModalConfig({
            modalOpen: true,
            modalChildren: <CreateUpdateFolder folderType="agent" />,
            modalClass: 'w-[40rem] pt-4 px-6 pb-8',
          })
        }
      >
        Create Folder
      </Button>,
    );

    // Act
    fireEvent.click(getByText('Create Folder'));

    // Assert
    expect(setModalConfig).toHaveBeenCalledWith(
      expect.objectContaining({
        modalOpen: true,
        modalChildren: <CreateUpdateFolder folderType="agent" />,
      }),
    );
  });

  //   describe('CreateFolder', () => {
  //     it('should show a heading when rendered', () => {
  //       // const { getByText } = renderWithRouter(
  //       //   <CreateUpdateFolder folderType="agent" />,
  //       // );
  //       // const text = getByText('Create New Folder');
  //       // expect(text).toBeVisible();
  //     });
  //   });
});
