## ROUTING

**Important:** To ensure the HOME route functions correctly, you must provide `processId` and `fileId` corresponding to an existing video in the system.

**Default Behavior:** If the required `processId` and `fileId` parameters are not supplied, you will see a **"Something went wrong"** page. This is to inform you that necessary parameters are missing and to prompt you to provide valid IDs.

**Required Query Parameters:**
- `processId`: The ID of the transcription process.
- `fileId`: The ID of the video file.

**Example:**

/transcriptions/transcription?processId=YOUR_PROCESS_ID&fileId=YOUR_FILE_ID

## CREATING NEW COMPONENTS

- FOR CUSTOM & REUSABLE STORE IN /components/customs
- FOR GENERATED COMPONENT (FROM SHADCN) STORE IN /components/ui

## MAKE PAGE STATIC TEXT TO DYNAMIC

- MAKE LANG FILE (./lib/lang) name as page name e.g. homeLang.tsx

## STORE REUSABLE INTERFACES/TYPINGS INSIDE ./lib/typings name always starts with I e.g. IHome

# USING ZUSTAND

- always separate store file and action file e.g. HomeStore/HomeActions

## To-do

- [x] eslint
- [x] prettier
- [x] vite+ts
- [x] shadcn/ui
- [x] tailwindcss
- [x] zustand
- [ ] indexedDB
- [x] styled-comp
- [x] react router
- [x] react query
- [ ] scrollbar.css

assets
components
configs
hooks
layouts
libs
pages
routings
