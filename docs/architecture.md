## Architecture Diagram (Conceptual)

```mermaid
graph TD
    subgraph "Frontend (React + TypeScript)"
        App[App.tsx]
        Routes[Routes]
        Components[Components]
        Zustand[Zustand State Management]
        Hooks[Custom Hooks]

        App --> Routes
        App --> Zustand
        Routes --> Components
        Components --> Hooks
        Components --> Zustand
    end

    subgraph "API Services"
        DataServices[Data Services]
        SalinaAPI[Salina API]
        BuboyAPI[Buboy API]
        BebotAPI[Bebot API]
        AuthAPI[Auth API]

        DataServices --> SalinaAPI
        DataServices --> BuboyAPI
        DataServices --> BebotAPI
        DataServices --> AuthAPI
    end

    subgraph "Authentication"
        Auth[Auth System]
        Google[Google OAuth]

        Auth --> Google
    end

    subgraph "Media Processing"
        Transcoder[Transcoder]
        AssemblyAI[Assembly AI]
        SieveAPI[Sieve API]

        Transcoder --> AssemblyAI
        Transcoder --> SieveAPI
    end

    subgraph "WebSocket Communication"
        WebSockets[WebSockets]
        RealTimeUpdates[Real-time Updates]

        WebSockets --> RealTimeUpdates
    end

    Components --> DataServices
    Auth --> App
    Transcoder --> Components
    WebSockets --> Components
```

## System Workflow (Solution Overview)

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant AuthService
    participant TranscriptionService
    participant MediaService
    participant WebSockets

    User->>Frontend: Log in
    Frontend->>AuthService: Authenticate user
    AuthService-->>Frontend: Authentication token

    User->>Frontend: Upload video/audio
    Frontend->>MediaService: Process media file
    MediaService-->>Frontend: Processing started

    MediaService->>TranscriptionService: Request transcription

    loop Transcription progress
        TranscriptionService->>WebSockets: Send progress updates
        WebSockets-->>Frontend: Display progress
    end

    TranscriptionService-->>MediaService: Transcription complete
    MediaService-->>Frontend: Media processed

    User->>Frontend: Edit transcription
    Frontend->>TranscriptionService: Save edits
    TranscriptionService-->>Frontend: Edits saved

    User->>Frontend: Translate content
    Frontend->>TranscriptionService: Request translation
    TranscriptionService-->>Frontend: Translation complete

    User->>Frontend: Export/Download
    Frontend->>MediaService: Generate export
    MediaService-->>Frontend: Provide download link
    Frontend-->>User: Download file
```
