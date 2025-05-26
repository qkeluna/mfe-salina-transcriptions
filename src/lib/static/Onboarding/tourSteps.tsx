import ClosedCaptionImage from '@/assets/onboarding/ClosedCaptions.svg';
import MakeWithAiImage from '@/assets/onboarding/MakeWithAI.svg';
import TranscriptionImage from '@/assets/onboarding/Transcription.svg';
import {
  GenericStep,
  TranslateStep,
} from '@/components/customs/Onboarding/OnboardingTooltip';
import { Step } from 'react-joyride';

export const defaultTourSteps: Step[] = [
  // Step 0: Translate Button
  {
    target: '.translate-button',
    content: 'Do you want to translate your language?',
    data: {
      subContent: 'Select your language',
    },
    disableBeacon: true,
    styles: {
      options: {
        backgroundColor: 'var(--background-main)',
        textColor: 'var(--text-paragraph)',
        arrowColor: 'var(--background-main)',
      },
    },
    tooltipComponent: TranslateStep,
    placement: 'bottom-start',
  },
  // Step 1: Language Dropdown if Yes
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
  // Step 2: Transcription Dropdown View
  {
    target: '#transcript-type-dropdown-button',
    content: 'Transcription Screen',
    data: {
      subContent: 'Manage your transcriptions here!',
    },
    disableBeacon: true,
    styles: {
      options: {
        backgroundColor: 'var(--background-main)',
        textColor: 'var(--text-paragraph)',
        arrowColor: 'var(--background-main)',
        zIndex: 1000000,
      },
    },
    tooltipComponent: TranslateStep,
    placement: 'bottom-start',
  },
  // Step 3: Transcription Content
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
  // Step 4: Closed Caption Dropdown View
  {
    target: '#closecaption-view',
    title: 'Closed Captions',
    content: '',
    data: {
      subContent: 'Refine your content precisely',
    },
    disableBeacon: true,
    styles: {
      options: {
        backgroundColor: 'var(--background-main)',
        textColor: 'var(--text-paragraph)',
        arrowColor: 'var(--background-main)',
        zIndex: 1000000,
      },
    },
    spotlightClicks: true,
    tooltipComponent: TranslateStep,
    placement: 'bottom-start',
  },
  // Step 5: Closed Caption Content
  {
    target: '#transcript-type-dropdown-button',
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
  // Step 6: Sentence Dropdown View
  {
    target: '#sentence-view',
    title: 'Sentences',
    content: '',
    data: {
      subContent: 'Analyze and refine transcripts in detail',
    },
    disableBeacon: true,
    styles: {
      options: {
        backgroundColor: 'var(--background-main)',
        textColor: 'var(--text-paragraph)',
        arrowColor: 'var(--background-main)',
        zIndex: 1000000,
      },
    },
    spotlightClicks: true,
    tooltipComponent: TranslateStep,
    placement: 'bottom-start',
  },
  // Step 7: Sentence Content
  {
    target: '#transcript-type-dropdown-button',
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
  // Step 8: Chapter Tab View
  {
    target: '#transcription-navlink-chapter',
    content: 'Chapters',
    data: {
      subContent: 'Main concepts at a glance',
    },
    disableBeacon: true,
    styles: {
      options: {
        backgroundColor: 'var(--background-main)',
        textColor: 'var(--text-paragraph)',
        arrowColor: 'var(--background-main)',
        zIndex: 1000000,
      },
    },
    tooltipComponent: TranslateStep,
    placement: 'bottom-start',
  },
  // Step 9: Chapter Content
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
  // Step 10: Make With Salina Tab View
  {
    target: '#transcription-navlink-makewithsalina',
    content: 'Make With Salina',
    data: {
      subContent:
        'Use AI to transform your transcript into various content formats',
    },
    disableBeacon: true,
    styles: {
      options: {
        backgroundColor: 'var(--background-main)',
        textColor: 'var(--text-paragraph)',
        arrowColor: 'var(--background-main)',
        zIndex: 1000000,
      },
    },
    tooltipComponent: TranslateStep,
    placement: 'bottom-start',
  },
  // Step 11: Make With Salina Content
  {
    target: '#transcription-navlink-makewithsalina',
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
  // Step 12: Make With Salina Sub-screens View
  {
    target: '#transcription-header-route-makewithsalina',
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
];
