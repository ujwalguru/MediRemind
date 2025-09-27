# Medicine Reminder — Modern UI (with Sound)

A complete, production-ready medicine reminder web application built with React, TypeScript, and Tailwind CSS. Features real-time reminders, sound alerts, browser notifications, and photo uploads.

## Features

### Core Functionality
- **Digital Clock**: Large, real-time digital clock display with AM/PM indicator
- **Medicine Reminders**: Add, edit, delete, and manage medicine reminders
- **Real-time Alerts**: Automatic reminder checking with visual and audio notifications
- **Sound System**: Volume control, mute toggle, and test sound functionality
- **Photo Support**: Upload medicine photos with camera capture support on mobile
- **Snooze & Dismiss**: 5-minute snooze functionality for active reminders
- **Recurring Reminders**: Daily repeat option for regular medications

### Advanced Features
- **Browser Notifications**: Native browser notifications with fallback to in-app modals
- **Data Persistence**: All data stored locally in browser localStorage
- **Import/Export**: JSON backup and restore functionality
- **Responsive Design**: Mobile-first design that works on all devices
- **Accessibility**: Keyboard navigation and screen reader support

### Technical Features
- **TypeScript**: Fully typed for better development experience
- **Modern React**: Uses hooks and functional components
- **shadcn/ui**: Beautiful, accessible UI components
- **Tailwind CSS**: Utility-first CSS framework
- **Real-time Updates**: Checks reminders every second for precise timing

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Modern web browser with localStorage support

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser to `http://localhost:5000`

### Usage

1. **Grant Permissions**: Allow browser notifications when prompted
2. **Add a Reminder**: 
   - Enter medicine name and time
   - Optionally add notes and upload a photo
   - Choose repeat frequency (none or daily)
   - Click "Save Reminder"
3. **Test the System**:
   - Set a reminder 1-2 minutes in the future
   - Wait for the alert to trigger
   - Test snooze and dismiss functionality

## How It Works

### Reminder System
The app checks the current time against all active reminders every second. When a match is found:

1. **Sound Alert**: Plays alarm sound (respects volume/mute settings)
2. **Browser Notification**: Shows native notification with medicine details
3. **In-app Modal**: Displays large modal with photo and action buttons
4. **Visual Highlight**: Reminder card glows to indicate active state

### Data Storage
All data is stored in the browser's localStorage:
- **Reminders**: Medicine details, times, photos (base64), notes
- **Sound Settings**: Volume level and mute preferences
- **Photos**: Stored as base64-encoded strings (note: large images increase storage usage)

### Sound System
- Uses free alarm sound from Google Actions: `https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg`
- Handles browser autoplay policies by only playing after user interaction
- Volume slider controls playback volume (0-100%)
- Mute toggle for silent operation

## Browser Compatibility

### Supported Features
- **All Modern Browsers**: Core functionality works everywhere
- **Chrome/Firefox/Safari**: Full feature support including notifications
- **Mobile Browsers**: Camera capture and touch-friendly interface

### Known Limitations
- **Notification API**: Requires user permission and HTTPS in production
- **Audio Autoplay**: May be blocked until user interacts with the page
- **Storage Limits**: localStorage has ~5-10MB limit; large photos may fill storage
- **Background Alerts**: May not work when browser tab is inactive (browser-dependent)

### Service Worker Considerations
This implementation includes a basic service worker setup for enhanced background notifications. However, Replit preview environment has limitations:

- Service workers may not persist across preview sessions
- Background sync functionality is limited
- For full functionality, deploy to a proper HTTPS domain

## Production Deployment

For production use:

1. **HTTPS Required**: Browser notifications require secure context
2. **Service Worker**: Deploy with proper service worker for background notifications
3. **Storage Monitoring**: Implement storage quota checking for photo uploads
4. **Error Handling**: Add network error handling for audio loading

## Keyboard Shortcuts

- **Tab**: Navigate between form fields and buttons
- **Enter**: Submit forms or activate focused buttons
- **Escape**: Close modals and alerts
- **Space**: Toggle buttons and checkboxes

## Technical Architecture

### Components
- `DigitalClock`: Real-time clock display
- `AddReminderForm`: Medicine reminder creation form
- `ReminderCard`: Individual reminder display and controls
- `ReminderAlertModal`: Active reminder alert modal
- `EditReminderModal`: Reminder editing interface
- `SoundControls`: Audio volume and mute controls

### Hooks
- `useReminders`: Core reminder state management
- `useSound`: Audio playback and volume control
- `useNotifications`: Browser notification handling

### Data Flow
1. User creates reminder via form
2. Reminder stored in localStorage
3. Timer checks reminders every second
4. When match found, triggers alert sequence
5. User can snooze (5 min) or dismiss alert

## Contributing

This is a complete, self-contained application. All dependencies are managed via npm, and the codebase follows modern React patterns with TypeScript for type safety.

## License

MIT License - See LICENSE file for details
made by ujwal guru
