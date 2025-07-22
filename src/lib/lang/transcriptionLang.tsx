import Icon from "@/assets/icons/Icon";

export const transcriptionLang = {
  button: {
    share: 'Share',
    download: 'Download',
  },

  // Transcript View Dropdown for New Workflow
  link: [
    { label: 'Transcript', path: 'transcription' },
    { label: 'Closed Caption', path: 'closecaption' },
    { label: 'Sentences', path: 'sentence' },
  ],

  links: [
    { label: 'Transcript', path: '/transcription/transcript' },
    { label: 'Closed Caption', path: '/transcription/closecaption' },
    { label: 'Make with AI', path: 'makewithai', disabled: false },
    { label: 'Sentences', path: 'sentence', disabled: false, hide: false },
    { label: 'Chapters', path: 'chapter', disabled: false, hide: false },
  ],

  videoLinks: [
    { label: 'Transcript', path: 'transcription' },
    { label: 'Closed Caption', path: 'closecaption' },
    { label: 'Make with AI', path: 'makewithai', disabled: false },
    { label: 'Sentences', path: 'sentence', disabled: false, hide: false },
    { label: 'Chapters', path: 'chapter', disabled: false, hide: false },
  ],

  // Video Transcriptions Header for New Workflow
  newVideoLinks: [
    { label: 'Transcript', path: 'transcription' },
    { label: 'Chapters', path: 'chapter', disabled: false, hide: false },
    {
      label: 'Make with Salina',
      path: 'makewithsalina',
      disabled: false,
      hide: false,
      icon: <Icon.MagicWand className="w-4 h-4" />,
    },
  ],

  hover: {
    chapter: 'Select Salina Transcribe\nto access Chapters view',
  },

  modal: {
    useSalinaTranscript: {
      heading: 'Transcribe using Salina?',
      body1:
        'By default, we use the provided Closed Captioning for YouTube videos. However, we are more than happy to transcribe the video for you.',

      body2:
        'Please Note that this will replace your current transcription and you will not be able to retrieve it.',

      body3: 'Would you like to continue with the transcription using Salina.',

      cancelBtn: 'Cancel',

      submitBtn: 'Transcribe',
    },
  },
};
