/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/no-array-index-key */
import useMoveTime from '@/hooks/useMoveTime';
import { timestampToSeconds } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import { TranslatedWord } from '@/zustand/stores/translateStore';

const TranslatedWordRender = ({
  words,
  isTranscriptEditing,
  isTranslationsEditing,
}: {
  words: TranslatedWord[];
  isTranscriptEditing: boolean;
  isTranslationsEditing: boolean;
}) => {
  const { jumpTime, videoControls } = useMoveTime();

  return (
    <div className="text-text-paragraph">
      {words.map((word, i) => {
        return (
          <span
            key={`word-level-transcript-${word}-${i}`}
            className={cn(
              'min-w-0 break-words',
              //   isHighlightedForOption3 && 'text-white bg-[#E05044]',
            )}
          >
            <span className=""> </span>
            <span
              style={{ wordBreak: 'break-word' }}
              //   key={`text-${textData?.timestamp_start}`}
              //   id={`text-id-${textData?.timestamp_start}`}
              className={cn(
                'relative rounded-[4px] px-[.5px] text-transcript',
                !isTranscriptEditing &&
                  !isTranslationsEditing &&
                  'cursor-pointer hover:bg-accent-main hover:text-white',
                // isWordConfidenceOn &&
                //   confidenceColor(
                //     textData?.confidence || 100,
                //     theme,
                //     isHighlightedForOption3,
                //   ),
              )}
              onClick={() => {
                if (isTranscriptEditing || isTranslationsEditing) return;

                if (!word?.timestamp_start) return;

                jumpTime({
                  time: timestampToSeconds(word.timestamp_start),
                });
                videoControls({
                  play: false,
                });
              }}
            >
              {word.timestamp_text}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export default TranslatedWordRender;
