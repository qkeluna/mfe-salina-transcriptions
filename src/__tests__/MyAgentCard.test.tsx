import { fireEvent, render } from '@testing-library/react';
import MyAgentCard from '@/components/customs/Agents/MyAgents/MyAgentCard';
import { BrowserRouter as Router } from 'react-router-dom';
import { vi } from 'vitest';

describe('MyAgentCard', () => {
  it('should call onClick function when card is clicked', async () => {
    // Arrange
    const onClickMock = vi.fn();
    const props = {
      title: 'Test Title',
      description: 'Test Description',
      icon: <div>Test Icon</div>,
      clone: 0,
      type: 'chat_bot' as 'chat_bot',
      isPublic: true,
      setOpenDeleteDialog: vi.fn(),
      setSelectedAgentId: vi.fn(),
      id: '1',
      userId: '1',
      isDefault: false,
      isClonable: true,
      chatThreadId: '1',
      onClick: onClickMock,
    };

    // Act
    const { getByTestId } = render(
      <Router>
        <MyAgentCard {...props} />
      </Router>,
    );

    await fireEvent.click(getByTestId('my-agent-card'));

    // Assert
    expect(onClickMock).toHaveBeenCalled();
  });
});
