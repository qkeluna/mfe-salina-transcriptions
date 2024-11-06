import {
  GenericStep,
  TranslateStep,
} from '@/components/customs/Onboarding/OnboardingTooltip';
import { Step } from 'react-joyride';
import TranscriptionImage from '@/assets/onboarding/Transcription.svg';
import MakeWithAiImage from '@/assets/onboarding/MakeWithAI.svg';
import ClosedCaptionImage from '@/assets/onboarding/ClosedCaptions.svg';

export const defaultTourSteps: Step[] = [
  {
    target: '.translate-button',
    content: 'Do you want to translate your language?',
    disableBeacon: true,
    styles: {
      options: {
        backgroundColor: '#1D1D22',
        textColor: '#FFFFFF',
        arrowColor: '#1D1D22',
      },
    },
    tooltipComponent: TranslateStep,
    placement: 'bottom-start',
  },
  {
    target: '#language-dropdown',
    content: '',
    disableBeacon: true,
    styles: {
      tooltip: {
        opacity: 0,
      },
      options: {
        arrowColor: 'transparent',
      },
    },
    spotlightClicks: true,
  },
  {
    target: '#transcription-navlink-transcription',
    content: '',
    disableBeacon: true,
    styles: {
      tooltip: {
        opacity: 0,
      },
      options: {
        arrowColor: 'transparent',
      },
    },
    spotlightClicks: true,
  },
  {
    target: '#transcription-navlink-transcription',
    title: 'Transcription Screen',
    content: 'Manage Your Transcriptions Here!',
    data: {
      image: TranscriptionImage,
      content: [
        {
          title: 'View dual-language transcripts',
          description: 'Original and translated text side by side',
        },
        {
          title: 'Edit transcripts in real-time',
          description: 'Make instant corrections within the transcript',
        },
        {
          title: 'Navigate video precisely',
          description: 'Find exact moments using the video scrubber',
        },
        {
          title: 'Highlight important sections',
          description: 'Mark key points for easy reference',
        },
        {
          title: 'Export finished transcripts',
          description: 'Download and share your completed work',
        },
      ],
    },

    styles: {
      options: {
        arrowColor: 'transparent',
      },
    },
    spotlightClicks: true,
    tooltipComponent: GenericStep,
    disableBeacon: true,
    placement: 'center',
  },
  {
    target: '#transcription-navlink-closecaption',
    content: '',
    disableBeacon: true,
    styles: {
      tooltip: {
        opacity: 0,
      },
      options: {
        arrowColor: 'transparent',
      },
    },
    spotlightClicks: true,
  },
  {
    target: '#transcription-navlink-closecaption',
    title: 'Closed Captions',
    content: 'Refine your content precisely',
    data: {
      image: ClosedCaptionImage,
      content: [
        {
          title: 'Fine-Tuned Timing',
          description: 'View captions in smaller, manageable segments',
        },
        {
          title: 'Edit with Ease',
          description: 'Adjust captions for clarity and timing',
        },
        {
          title: 'Precision Timestamps',
          description: 'Captions synced to the millisecond',
        },
        {
          title: 'Add on the Go',
          description: 'Insert new captions while scrubbing video',
        },
      ],
    },
    spotlightClicks: true,
    tooltipComponent: GenericStep,
    disableBeacon: true,
    placement: 'center',
  },
  {
    target: '#transcription-navlink-makewithai',
    content: '',
    disableBeacon: true,
    styles: {
      tooltip: {
        opacity: 0,
      },
      options: {
        arrowColor: 'transparent',
      },
    },
    spotlightClicks: true,
  },
  {
    target: '#transcription-navlink-makewithai',
    title: 'Use AI to transform your transcript into various content formats',
    content: 'Available AI Tools',
    data: {
      image: MakeWithAiImage,
      content: [
        {
          title: 'Podcast Shownotes',
          description: 'Generate comprehensive episode summaries',
        },
        {
          title: 'Podcast Outline',
          description: 'Create structured content breakdowns.',
        },
        {
          title: 'Podcast Key Topics',
          description: 'Extract notable quotes from your content.',
        },
        {
          title: 'Podcast Quotes',
          description: 'Extract notable quotes from your content.',
        },
      ],
    },
    tooltipComponent: GenericStep,
    spotlightClicks: true,
    placement: 'center',
  },
  {
    target: '#transcription-navlink-makewithai',
    title: 'Sub-screens',
    content: 'Multitask your creation!',
    data: {
      image: MakeWithAiImage,
      content: [
        {
          title: 'Podcast Shownotes',
          description: 'Generate comprehensive episode summaries',
        },
        {
          title: 'Transcription',
          description: 'Access full transcript easily',
        },
        {
          title: 'Notes',
          description: 'Create and store content-related notes',
        },
        {
          title: 'AI Content Generation',
          description: 'Convert transcripts to professional formats',
        },
      ],
    },
    tooltipComponent: GenericStep,
    spotlightClicks: true,
    placement: 'center',
  },
  {
    target: '#transcription-navlink-sentence',
    content: '',
    disableBeacon: true,
    styles: {
      tooltip: {
        opacity: 0,
      },
      options: {
        arrowColor: 'transparent',
      },
    },
    spotlightClicks: true,
  },
  {
    target: '#transcription-navlink-sentence',
    title: 'Sentences',
    content: ' Analyze and refine transcripts in detail',
    data: {
      image: TranscriptionImage,
      content: [
        {
          title: 'Clarity in Chunks',
          description: 'Edit and analyze content sentence by sentence',
        },
        {
          title: 'Figure of Speech Detector',
          description: 'Identify linguistic elements in both languages',
        },
        {
          title: 'Translation Suggestions',
          description: 'Get culturally appropriate alternative translations',
        },
      ],
    },
    tooltipComponent: GenericStep,
    spotlightClicks: true,
    placement: 'center',
  },
  {
    target: '#transcription-navlink-chapter',
    content: '',
    disableBeacon: true,
    styles: {
      tooltip: {
        opacity: 0,
      },
      options: {
        arrowColor: 'transparent',
      },
    },
    spotlightClicks: true,
  },
  {
    target: '#transcription-navlink-chapter',
    title: 'Chapters',
    content: 'Main concepts at a glance',
    data: {
      image: TranscriptionImage,
      content: [
        {
          title: 'Chapter Overview',
          description: 'See main video sections at a glance',
        },
        {
          title: 'Quick Jump',
          description: 'Access specific parts of video instantly',
        },
        {
          title: 'Streamlined Review',
          description: 'Navigate through key content points efficiently',
        },
      ],
    },
    tooltipComponent: GenericStep,
    spotlightClicks: true,
    placement: 'center',
  },
];
