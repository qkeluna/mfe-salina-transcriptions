# Endpoint: /api/transcriptions

This API provides functionality for managing transcriptions.

## GET /api/transcriptions/{id}

### Purpose

Retrieves a single transcription by its ID.

### Request

- Method: GET
- Headers:
  - Authorization: Bearer {token}
- Parameters:
  - id: The ID of the transcription to retrieve

### Response

- Status code: 200 OK
- Body:

```json
{
  "id": "string",
  "title": "string",
  "language": "string",
  "duration": "number",
  "createdAt": "string (ISO date)",
  "updatedAt": "string (ISO date)",
  "segments": [
    {
      "id": "string",
      "startTime": "number",
      "endTime": "number",
      "text": "string",
      "speakerId": "string (optional)"
    }
  ],
  "metadata": {
    "fileType": "string",
    "fileName": "string",
    "fileSize": "number"
  }
}
```

### Error Handling

- 401 Unauthorized: Invalid or missing token
- 404 Not Found: Transcription not found
- 500 Internal Server Error: Server error

### Usage Example

```tsx
import axios from 'axios';

const getTranscription = async (id: string) => {
  try {
    const response = await axios.get(`/api/transcriptions/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching transcription:', error);
    throw error;
  }
};
```

## PUT /api/transcriptions/{id}

### Purpose

Updates a transcription by its ID.

### Request

- Method: PUT
- Headers:
  - Authorization: Bearer {token}
  - Content-Type: application/json
- Parameters:
  - id: The ID of the transcription to update
- Body:

```json
{
  "title": "string (optional)",
  "segments": [
    {
      "id": "string",
      "startTime": "number",
      "endTime": "number",
      "text": "string",
      "speakerId": "string (optional)"
    }
  ]
}
```

### Response

- Status code: 200 OK
- Body:

```json
{
  "id": "string",
  "title": "string",
  "language": "string",
  "duration": "number",
  "createdAt": "string (ISO date)",
  "updatedAt": "string (ISO date)",
  "segments": [
    {
      "id": "string",
      "startTime": "number",
      "endTime": "number",
      "text": "string",
      "speakerId": "string (optional)"
    }
  ],
  "metadata": {
    "fileType": "string",
    "fileName": "string",
    "fileSize": "number"
  }
}
```

### Error Handling

- 400 Bad Request: Invalid request body
- 401 Unauthorized: Invalid or missing token
- 404 Not Found: Transcription not found
- 500 Internal Server Error: Server error

### Usage Example

```tsx
import axios from 'axios';

const updateTranscription = async (id: string, data) => {
  try {
    const response = await axios.put(`/api/transcriptions/${id}`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error updating transcription:', error);
    throw error;
  }
};
```

## POST /api/transcriptions

### Purpose

Creates a new transcription.

### Request

- Method: POST
- Headers:
  - Authorization: Bearer {token}
  - Content-Type: application/json
- Body:

```json
{
  "title": "string",
  "language": "string",
  "fileId": "string",
  "metadata": {
    "fileType": "string",
    "fileName": "string",
    "fileSize": "number"
  }
}
```

### Response

- Status code: 201 Created
- Body:

```json
{
  "id": "string",
  "title": "string",
  "language": "string",
  "duration": "number",
  "createdAt": "string (ISO date)",
  "updatedAt": "string (ISO date)",
  "segments": [],
  "metadata": {
    "fileType": "string",
    "fileName": "string",
    "fileSize": "number"
  }
}
```

### Error Handling

- 400 Bad Request: Invalid request body
- 401 Unauthorized: Invalid or missing token
- 500 Internal Server Error: Server error

### Usage Example

```tsx
import axios from 'axios';

const createTranscription = async (data) => {
  try {
    const response = await axios.post('/api/transcriptions', data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error creating transcription:', error);
    throw error;
  }
};
```

## DELETE /api/transcriptions/{id}

### Purpose

Deletes a transcription by its ID.

### Request

- Method: DELETE
- Headers:
  - Authorization: Bearer {token}
- Parameters:
  - id: The ID of the transcription to delete

### Response

- Status code: 204 No Content

### Error Handling

- 401 Unauthorized: Invalid or missing token
- 404 Not Found: Transcription not found
- 500 Internal Server Error: Server error

### Usage Example

```tsx
import axios from 'axios';

const deleteTranscription = async (id: string) => {
  try {
    await axios.delete(`/api/transcriptions/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return true;
  } catch (error) {
    console.error('Error deleting transcription:', error);
    throw error;
  }
};
```
