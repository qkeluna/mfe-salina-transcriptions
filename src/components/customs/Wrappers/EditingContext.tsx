import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

interface EditingContextProps {
  isSavingEdit: boolean;
  location: 'transcript' | 'closeCaption' | 'sentence';
  onTranscriptEditingClose?: () => Promise<void>;
  onTranslationsEditingClose?: () => Promise<void>;

  // Methods to update handlers
  setEditingHandlers: (handlers: {
    onTranscriptEditingClose?: () => Promise<void>;
    onTranslationsEditingClose?: () => Promise<void>;
    isSavingEdit: boolean;
    location: 'transcript' | 'closeCaption' | 'sentence';
  }) => void;
}

const EditingContext = createContext<EditingContextProps | null>(null);

export const useEditingContext = () => {
  const context = useContext(EditingContext);
  if (!context) {
    throw new Error('useEditingContext must be used within EditingProvider');
  }
  return context;
};

interface EditingProviderProps {
  children: ReactNode;
}

export const EditingProvider = ({ children }: EditingProviderProps) => {
  const [editingState, setEditingState] = useState<{
    onTranscriptEditingClose?: () => Promise<void>;
    onTranslationsEditingClose?: () => Promise<void>;
    isSavingEdit: boolean;
    location: 'transcript' | 'closeCaption' | 'sentence';
  }>({
    isSavingEdit: false,
    location: 'transcript',
  });

  const setEditingHandlers = useCallback((handlers: typeof editingState) => {
    setEditingState(handlers);
  }, []);

  const contextValue = useMemo(
    () => ({
      ...editingState,
      setEditingHandlers,
    }),
    [editingState, setEditingHandlers],
  );

  return (
    <EditingContext.Provider value={contextValue}>
      {children}
    </EditingContext.Provider>
  );
};
