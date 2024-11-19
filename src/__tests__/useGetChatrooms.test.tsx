import { renderHook } from '@testing-library/react-hooks';
import { vi } from 'vitest';
import useGetChatrooms from '@/hooks/useGetChatrooms';

// Mock dependencies
vi.mock('@/dataServices/bebot/chatroom', () => ({
  bebotChatroomService: vi.fn(() => ({
    getInfiniteChatrooms: vi.fn(() => ({
      data: {
        pages: [
          {
            data: [{ id: '1', title: 'Chatroom 1' }],
            meta: { pagination: { current_page: 1, total_pages: 2 } },
          },
        ],
      },
      isLoading: false,
      fetchNextPage: vi.fn(),
      hasNextPage: true,
      refetch: vi.fn(),
      isError: false,
      isRefetching: false,
      isFetchingNextPage: false,
    })),
  })),
}));

vi.mock('react-router-dom', () => ({
  useLocation: vi.fn(() => ({ pathname: '/transcriptions/makewithai' })),
  useSearchParams: vi.fn(() => [
    new URLSearchParams({
      query: 'test',
      fileId: '123',
    }),
  ]),
}));

describe('useGetChatrooms', () => {
  it('should return chatroom data and pagination info', () => {
    const { result } = renderHook(() => useGetChatrooms());

    expect(result.current.chatRoomData?.pages[0].data[0].title).toBe(
      'Chatroom 1',
    );
    expect(result.current.getNextPageNumber).toBe(2);
    expect(result.current.hasNextPage).toBe(true);
    expect(result.current.isLoadingChatroom).toBe(false);
  });
});
