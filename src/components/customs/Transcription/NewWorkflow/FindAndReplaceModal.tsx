import Icon from '@/assets/icons/Icon';
import { Button, Checkbox, Input, Label } from '@/components/ui';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion, useDragControls } from 'framer-motion';
import { useHighlightSearchStore } from '@/zustand/stores/highlightSearchStore';
import { transcribeStore, useVideoStore } from '@/zustand/stores';
import { useHighlightSearch } from '@/hooks/useHighlightSearch';
import syncTranscript from '@/dataServices/salina/new-workflow/syncTranscript';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Heading from '../../Typography/Heading';

interface Props {
  parentRef: React.RefObject<HTMLDivElement>;
}

const FindAndReplaceModal = ({ parentRef }: Props) => {
  const { setIsFindAndReplaceModalOpen } = useMainStore([
    'setIsFindAndReplaceModalOpen',
  ]);
  const {
    isMatchCase,
    setIsMatchCase,
    setSearchQuery,
    original: { query: searchQuery, totalHighlights },
  } = useHighlightSearchStore([
    'isMatchCase',
    'setIsMatchCase',
    'setSearchQuery',
    'original',
  ]);
  const { replaceAllMatches, isReplacing } = useHighlightSearch('original');
  const { transcriptDetails } = transcribeStore(['transcriptDetails']);
  const { numberpagescached, setTranscription } = useVideoStore([
    'numberpagescached',
    'setTranscription',
  ]);

  const controls = useDragControls();
  const { updateTranscript } = syncTranscript();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');

  const [findQuery, setFindQuery] = useState(searchQuery);
  const [currentMatchCase, setCurrentMatchCase] = useState(isMatchCase);
  const [replaceQuery, setReplaceQuery] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const newQuery = e.target.value;
    setFindQuery(newQuery);
  };

  const handleReplaceChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    setReplaceQuery(e.target.value);
  };

  const handleReplaceAll = async () => {
    try {
      const result = await replaceAllMatches(
        transcriptDetails,
        findQuery,
        replaceQuery,
        processId,
        numberpagescached,
        setTranscription,
        updateTranscript,
      );

      console.log(result);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    setIsMatchCase(currentMatchCase);
    setSearchQuery('original', findQuery);

    if (findQuery.trim() !== '' && replaceQuery.trim() !== '') {
      handleReplaceAll();
    }
  };

  return (
    <motion.div
      className="w-[30rem] p-4 bg-input-and-foreground-main h-fit z-[999] absolute top-[40%] left-[35%] rounded-md border border-border-main shadow-md space-y-4 cursor-move"
      drag
      dragControls={controls}
      dragMomentum={false}
      dragConstraints={parentRef}
    >
      <div className="flex justify-between items-center">
        <Heading level={6} className="font-semibold">
          Find and Replace
        </Heading>

        <Button
          id="modal-close-button"
          variant="ghost"
          onClick={() => setIsFindAndReplaceModalOpen(false)}
          className="cursor-pointer hover:bg-transparent"
          icon={<Icon.Close className="w-4 text-icon-main" />}
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-2 items-center">
          <Label htmlFor="find-input">Find</Label>
          <Input
            id="find-input"
            placeholder="Find"
            value={findQuery}
            onChange={handleInputChange}
          />

          <div className="flex gap-2 items-center">
            <Checkbox
              id="match-case-checkbox"
              checked={currentMatchCase}
              onCheckedChange={() => setCurrentMatchCase(!currentMatchCase)}
            />
            <Label htmlFor="match-case-checkbox">Match Case</Label>
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <Label htmlFor="replace-input">Replace</Label>
          <Input
            id="replace-input"
            placeholder="Replace"
            value={replaceQuery}
            onChange={handleReplaceChange}
          />
        </div>

        <div className="flex justify-end pr-4 items-center gap-2">
          <p className="text-xs">Total: {totalHighlights}</p>

          <Button
            variant="default"
            className="w-fit"
            type="submit"
            disabled={isReplacing}
            loading={isReplacing}
          >
            {replaceQuery.trim() !== '' ? 'Replace' : 'Find'}
          </Button>
        </div>
      </form>
    </motion.div>
  );
};

export default FindAndReplaceModal;
