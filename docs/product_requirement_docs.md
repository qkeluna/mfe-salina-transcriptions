# MFE Transcriptions UI - Product Requirements Document

**Version**: 1.0.0  
**Last Updated**: July 10, 2024  
**Status**: Approved

## 1. Introduction

### 1.1 Purpose

The Transcriptions UI micro-frontend provides video transcription, captioning, and translation capabilities within the Salina platform. It is designed to work as a standalone module that can be integrated into the main Salina application through module federation.

### 1.2 Scope

This document outlines the functional and non-functional requirements for the Transcriptions UI micro-frontend component, including user interface, features, integrations, and technical specifications.

### 1.3 Definitions and Acronyms

- **MFE**: Micro-Frontend
- **UI**: User Interface
- **API**: Application Programming Interface
- **CC**: Closed Captions

## 2. Product Overview

### 2.1 Product Vision

To provide a seamless, reliable, and user-friendly interface for video transcription, captioning, and translation within the Salina platform, enabling users to efficiently work with multimedia content.

### 2.2 Target Users

- Content creators
- Video editors
- Media professionals
- Educational institutions
- Business professionals working with video content

### 2.3 Key Features

- Video transcription with timestamps
- Closed captioning
- Translation of transcriptions
- Interactive timeline and audio visualization
- Video playback with synchronized transcripts
- Chapter and sentence-level navigation
- Note-taking capabilities
- Chat interface for collaborative work

## 3. Functional Requirements

### 3.1 Video Transcription

- **FR-1.1**: System shall transcribe uploaded videos automatically
- **FR-1.2**: System shall display transcribed text with accurate timestamps
- **FR-1.3**: System shall support editing of transcribed text
- **FR-1.4**: System shall synchronize edited text with video playback

### 3.2 Video Player

- **FR-2.1**: System shall provide a video player with standard controls (play, pause, volume)
- **FR-2.2**: System shall support navigation by clicking on transcript text
- **FR-2.3**: System shall display closed captions over video when enabled
- **FR-2.4**: System shall support picture-in-picture mode

### 3.3 Timeline and Audio Visualization

- **FR-3.1**: System shall display a waveform visualization of the audio
- **FR-3.2**: System shall allow zooming of the timeline/waveform
- **FR-3.3**: System shall highlight current position in timeline during playback
- **FR-3.4**: System shall allow direct navigation by clicking on timeline

### 3.4 Transcript Management

- **FR-4.1**: System shall organize transcripts into chapters and sentences
- **FR-4.2**: System shall support searching within transcripts
- **FR-4.3**: System shall allow export of transcripts in various formats
- **FR-4.4**: System shall support copying transcript text or timestamps

### 3.5 Translation

- **FR-5.1**: System shall support translation of transcripts to multiple languages
- **FR-5.2**: System shall maintain timestamp synchronization in translated content
- **FR-5.3**: System shall allow switching between original and translated transcripts

### 3.6 Notes and Collaboration

- **FR-6.1**: System shall provide a notes interface for annotations
- **FR-6.2**: System shall support sharing transcripts with other users
- **FR-6.3**: System shall include a chat interface for collaborative work

## 4. Non-Functional Requirements

### 4.1 Performance

- **NFR-1.1**: Transcription display shall load within 3 seconds for videos up to 1 hour long
- **NFR-1.2**: Video player shall respond to navigation requests within 500ms
- **NFR-1.3**: System shall handle videos up to 6 hours in length

### 4.2 Usability

- **NFR-2.1**: UI shall be responsive and work on desktop and tablet devices
- **NFR-2.2**: UI shall support both light and dark themes
- **NFR-2.3**: UI shall follow accessibility standards (WCAG 2.1 AA)

### 4.3 Reliability

- **NFR-3.1**: System shall maintain 99.5% uptime
- **NFR-3.2**: System shall gracefully handle network interruptions
- **NFR-3.3**: System shall include error recovery mechanisms

### 4.4 Security

- **NFR-4.1**: System shall implement authentication for accessing transcriptions
- **NFR-4.2**: System shall use secure communication protocols (HTTPS)
- **NFR-4.3**: System shall implement proper authorization for shared transcripts

### 4.5 Compatibility

- **NFR-5.1**: System shall work on latest versions of Chrome, Firefox, Safari, and Edge
- **NFR-5.2**: System shall support integration with the main Salina application
- **NFR-5.3**: System shall support common video formats (MP4, WebM)

## 5. Technical Requirements

### 5.1 Frontend Technologies

- React.js with TypeScript
- Tailwind CSS for styling
- ShadCN UI components
- Zustand for state management
- React Router for navigation
- WaveSurfer.js for audio visualization
- Video.js for video playback

### 5.2 Integration Requirements

- **TR-2.1**: Expose components for module federation
- **TR-2.2**: Implement API integration with Salina backend services
- **TR-2.3**: Support theme customization from parent application

### 5.3 Deployment

- **TR-3.1**: Deploy as Docker containers
- **TR-3.2**: Support for multi-environment deployment (staging, production)
- **TR-3.3**: Configure for automated CI/CD pipelines

## 6. User Interface Requirements

### 6.1 Layout

- **UI-1.1**: Implement resizable panels for video player and transcript
- **UI-1.2**: Provide compact and expanded views for transcript display
- **UI-1.3**: Include collapsible sections for notes and chat

### 6.2 Video Player

- **UI-2.1**: Implement custom video controls matching Salina design system
- **UI-2.2**: Display closed captions overlay with customizable styling
- **UI-2.3**: Include progress bar with chapter markers

### 6.3 Transcript Display

- **UI-3.1**: Display transcripts with speaker identification (when available)
- **UI-3.2**: Implement highlighting of current sentence during playback
- **UI-3.3**: Provide filtering and search capabilities

### 6.4 Timeline

- **UI-4.1**: Implement a horizontal scrollable timeline with waveform
- **UI-4.2**: Display chapter markers and navigation controls
- **UI-4.3**: Support zoom controls for detailed timeline view

## 7. Data Requirements

### 7.1 Input Data

- Video files (MP4, WebM)
- Existing transcript files (optional)
- User authentication data

### 7.2 Output Data

- Transcriptions with timestamps
- Translated transcriptions
- Notes and annotations
- Sharing tokens and links

### 7.3 Data Storage

- Leverage backend APIs for persistent storage
- Use local storage for temporary user preferences
- Implement caching strategies for performance

## 8. API Requirements

### 8.1 Authentication API

- User authentication and session management
- Token refresh mechanisms

### 8.2 Transcription API

- Upload and process videos
- Retrieve transcription data
- Save edited transcriptions

### A8.3 Translation API

- Request translation of transcripts
- Retrieve translated content

### 8.4 Sharing API

- Generate sharing tokens
- Manage access permissions

## 9. Constraints and Limitations

### 9.1 Technical Constraints

- Maximum video file size: 2GB
- Supported video formats: MP4, WebM
- Supported browsers: Chrome, Firefox, Safari, Edge (latest versions)

### 9.2 Business Constraints

- Compliance with data protection regulations
- Integration with existing Salina platform

## 10. Acceptance Criteria

### 10.1 General Acceptance Criteria

- All functional requirements implemented and working as specified
- UI responsive and meeting design specifications
- Performance metrics meeting or exceeding requirements
- All critical and high-priority bugs resolved

### 10.2 Testing Requirements

- Unit tests for key components
- Integration tests for API interactions
- End-to-end tests for critical user journeys
- Accessibility testing

## 11. Future Enhancements

### 11.1 Planned Future Features

- AI-powered transcript summarization
- Advanced search capabilities
- Team collaboration features
- Mobile app support
- Multi-language UI

## 12. Appendices

### 12.1 References

- Salina platform documentation
- Design specifications and mockups
- API documentation

### 12.2 Revision History

- 1.0.0 (July 10, 2024): Initial approved version
