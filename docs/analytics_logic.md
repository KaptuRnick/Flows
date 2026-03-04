# Flow Attribution & Analytics Logic

## 1. Data Architecture

### Flow Extension
Every Flow object now includes:
- `originFlowId`: ID of the original flow in the global database (for Community/Manuals).
- `version`: Version string (e.g., "1.0.0").
- `authorId`: ID of the creator/company.
- `isOfficial`: Boolean flag (true for Manuals, false for Community).

### Analytics Event
Structure for telemetry data:
- `eventId`: Unique ID.
- `timestamp`: Time of event.
- `type`: 'FLOW_START' | 'FLOW_COMPLETE'.
- `flowId`: Local Flow ID.
- `originFlowId`: Global Flow ID.
- `flowVersion`: Version of the original flow.
- `userLanguage`: User's language setting.
- `geolocation`: { lat, lng } (optional).
- `durationMs`: Duration of the flow execution.
- `decisions`: Map of decision points (yes/no).
- `accuracyScore`: 0.0 - 1.0 (calculated using Element Count Method).
- `userDecision`: 'accepted_update' | 'rejected_update' | 'fresh_start'.

## 2. Services

### Analytics Service
- **Sync Queue**: Uses `localStorage` to store events when offline.
- **Flush**: Attempts to send data to server on app start/online.
- **Geo**: Wraps `navigator.geolocation`.

### Flow Comparison Service (Accuracy Algorithm)
- **Method**: Element Count.
- **Formula**: `Accuracy = 1 - (|OriginalElements - UserElements| / OriginalElements)`
- **Elements**: Steps + Points + Media.
- **Goal**: Detect structural changes (additions/removals) while ignoring text changes (translations/typos).

### Update Service
- **Check**: Simulates checking for updates against a remote repository.
- **Logic**:
    - If new version exists AND user hasn't seen it -> Block start, show comparison modal.
    - If user accepts -> Overwrite local flow, set `userDecision = 'accepted_update'`.
    - If user rejects -> Keep local flow, set `userDecision = 'rejected_update'`.
    - Statistics for rejected updates are attributed to the NEW version but flagged as 'rejected_update' with lower accuracy.

## 3. User Interaction
- **Mandatory Update Check**: On `Start` click.
- **Comparison Modal**: Shows accuracy diff and options to Overwrite or Keep.
