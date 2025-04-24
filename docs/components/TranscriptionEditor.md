# TranscriptionEditor

## Purpose

A component for editing transcription segments with time synchronization. Allows users to edit text and manage time markers.

## Props

| Name            | Type                                     | Description                                | Default   |
| --------------- | ---------------------------------------- | ------------------------------------------ | --------- |
| segments        | ITranscriptionSegment[]                  | Array of transcription segments to edit    | []        |
| onSegmentUpdate | (segment: ITranscriptionSegment) => void | Callback when a segment is updated         | required  |
| currentTime     | number                                   | Current playback position in seconds       | 0         |
| isLoading       | boolean                                  | Whether transcription data is loading      | false     |
| errorMessage    | string                                   | Error message to display if loading failed | undefined |

## Usage Example

```tsx
import { TranscriptionEditor } from '@/components/customs/TranscriptionEditor';
import { ITranscriptionSegment } from '@/lib/typings/ITranscriptionEditor';

const MyComponent = () => {
  const [segments, setSegments] = useState<ITranscriptionSegment[]>([
    { id: '1', startTime: 0, endTime: 10, text: 'First segment' },
    { id: '2', startTime: 10, endTime: 20, text: 'Second segment' },
  ]);

  const handleSegmentUpdate = (updatedSegment: ITranscriptionSegment) => {
    setSegments(
      segments.map((segment) =>
        segment.id === updatedSegment.id ? updatedSegment : segment,
      ),
    );
  };

  return (
    <TranscriptionEditor
      segments={segments}
      onSegmentUpdate={handleSegmentUpdate}
      currentTime={5}
    />
  );
};
```

## Internal State

- **currentSegmentId**: ID of the currently selected segment
- **editMode**: Current editing mode (text, time, speaker)
- **isDragging**: Whether a time marker is being dragged

## Related Components

- VideoPlayer: Provides current time to TranscriptionEditor
- TranscriptionSegment: Child component rendering individual segments
- TimeMarker: Component for visualizing and editing time boundaries
