/* eslint-disable react/no-array-index-key */
import { cn } from '@/lib/utils';
import { TranslatedWord } from '@/zustand/stores/translateStore';

const TranslatedWordRender = ({ words }: { words: TranslatedWord[] }) => {
  return (
    <div className="text-text-paragraph">
      {words.map((word, i) => {
        return (
          <span
            key={`word-level-transcript-${word}-${i}`}
            className={cn(
              'break-words min-w-0',
              //   isHighlightedForOption3 && 'text-white bg-[#E05044]',
            )}
          >
            <span className=""> </span>
            <span
              style={{ wordBreak: 'break-word' }}
              //   key={`text-${textData?.timestamp_start}`}
              //   id={`text-id-${textData?.timestamp_start}`}
              className={cn(
                'rounded-[4px] px-[.5px] text-transcript',
                'cursor-pointer relative hover:bg-accent-main hover:text-white',
                // isWordConfidenceOn &&
                //   confidenceColor(
                //     textData?.confidence || 100,
                //     theme,
                //     isHighlightedForOption3,
                //   ),
              )}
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
