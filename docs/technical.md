# Technical Documentation - MFE Transcriptions UI

## Overview

The MFE Transcriptions UI is a microfrontend module within the Salina platform that handles video transcription and translation capabilities. Built with modern web technologies, it provides a user-friendly interface for transcribing, editing, and managing video content.

## Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite 5
- **State Management**: Zustand
- **UI Components**: ShadCN UI components + custom components
- **Styling**: Tailwind CSS + Styled Components (via twin.macro)
- **Routing**: React Router v6
- **API Communication**: Axios + React Query
- **Module Federation**: Vite plugin federation
- **Error Tracking**: Bugsnag
- **Testing**: Vitest, React Testing Library

## Architecture

### Microfrontend Architecture

This application is designed as a microfrontend module that can be integrated into the larger Salina platform. It uses Vite's Module Federation plugin to expose components that can be consumed by other applications.

The application is structured to function both as a standalone application and as a federated module that can be imported by a container application.

### Component Structure

The application follows a component-based architecture with clear separation of concerns:

- **Custom Components**: Located in `src/components/customs`
- **UI Components**: Located in `src/components/ui` (mostly ShadCN UI components)
- **Pages**: Located in `src/pages` (main application views)
- **Layouts**: Located in `src/layouts` (shared layout components)

### State Management

State management is implemented using Zustand, with clear separation between stores and actions:

```ts
// Example store structure
const useExampleStore = create<ExampleState & ExampleActions>((set) => ({
  // State
  data: null,
  loading: false,

  // Actions
  fetchData: async () => {
    set({ loading: true });
    try {
      const response = await api.getData();
      set({ data: response.data, loading: false });
    } catch (error) {
      set({ loading: false });
      console.error(error);
    }
  },
}));
```

### Routing

The application uses React Router v6 for routing with a clear separation between public and private routes:

- **Public Routes**: Available to unauthenticated users
- **Private Routes**: Available only to authenticated users

Main routes are defined in the `src/routings/mainRoutes.ts` file.

## Key Features

### Transcription Functionality

- Video upload and processing
- Automatic transcription
- Manual transcription editing
- Sentence-level editing
- Chapter management
- Closed caption generation

### AI Integration

- AI-powered transcription suggestions
- "Make with AI" capabilities for content enhancement

## API Integration

The application communicates with backend services through RESTful APIs defined in `src/shared/endpoints/endpoints.ts`.

Example API endpoint structure:

```ts
export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
  },
  TRANSCRIPTION: {
    GET: '/transcription/:id',
    CREATE: '/transcription',
    UPDATE: '/transcription/:id',
  },
};
```

## Theming System

The application supports both light and dark themes using Tailwind CSS and CSS variables.

- Theme colors are defined in `src/index.css` under `:root` and `html.dark`
- Theme can be toggled using the `useTheme` hook

## Performance Optimization

- React Virtualization for handling large datasets
- Code splitting via React.lazy and dynamic imports
- Optimized build configuration in vite.config.ts

## Error Handling

- Global error boundary using Bugsnag
- Custom error pages for different error scenarios
- Comprehensive error logging

## Testing Strategy

The application uses Vitest for unit and component testing:

- Unit tests for utility functions
- Component tests using React Testing Library
- Mock service worker for API mocking

## Deployment

The application follows a CI/CD pipeline for deployment to different environments:

- **Development**: Local development environment
- **Staging**: Testing environment with staging backend
- **Beta**: Pre-production environment for feature validation
- **Production**: Live production environment

## Security Considerations

- CSRF protection with proper token handling
- Content Security Policy (CSP) headers
- XSS prevention with proper data sanitization
- Secure authentication flow

## Browser Compatibility

The application is designed to work with modern browsers:

- Chrome (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Edge (latest 2 versions)

## Monitoring and Analytics

- Error tracking via Bugsnag
- Performance monitoring via Bugsnag Performance

## Future Improvements

- Enhanced offline capabilities
- Improved accessibility features
- Advanced video editing tools
- AI-powered translation suggestions
