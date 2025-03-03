import { Button } from '@/components/ui';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useVideoStore } from '@/zustand/stores/videoStore';

/**
 * Displays the current transcription language
 * for a video. It retrieves the language from the video details or
 * defaults to the initial video language or 'English' if none is available.
 */
const VideoLanguage = () => {
  const { videoDetails } = transcribeStore(['videoDetails']);
  const { initialVideoLanguage } = useVideoStore(['initialVideoLanguage']);

  return (
    <Button
      id="transcribe-language-videotranslated"
      variant="outline"
      className="pointer-events-none bg-background-main text-text-paragraph border-stroke-main"
    >
      {videoDetails?.transcribe_language || initialVideoLanguage || 'English'}
    </Button>
  );
};

export default VideoLanguage;
