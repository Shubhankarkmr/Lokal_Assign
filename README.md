# Music Pal 🎵

Music Pal is a modern, feature-rich music player application built with React Native and Expo. It allows users to stream trending songs, discover new releases, explore artists, and manage their own playlists and favorites.

> **Note:** This project uses a custom API integration for music data.

## 📱 Features

- **Home Screen**:
  - View **Trending Now** songs.
  - Discover **New Releases**.
  - Explore **Popular Artists**.
  - Filter content by Suggested, Songs, Artists, and Albums.
- **Music Player**:
  - Full-featured player with **Play**, **Pause**, **Next**, **Previous**, **Shuffle**, and **Repeat** modes.
  - Persistent mini-player across screens.
  - Background audio playback support.
- **Search**:
  - Search for songs, albums, and artists.
- **Library**:
  - Manage **Favorites** (Liked Songs).
  - Create and manage custom **Playlists**.
- **Settings**:
  - **Dark/Light Theme** toggle (with manual override).
  - Language selection (UI placeholder).
  - Clear Cache functionality for storage management.
- **Performance**:
  - Fast and responsive UI using **NativeWind (Tailwind CSS)**.
  - Efficient state management with **Zustand**.

## 🛠 Tech Stack

- **Framework**: [React Native](https://reactnative.dev/) (via [Expo](https://expo.dev/))
- **Language**: TypeScript
- **Styling**: [NativeWind](https://www.nativewind.dev/) (Tailwind CSS v3)
- **Navigation**: [React Navigation](https://reactnavigation.org/) (Bottom Tabs, Native Stack)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **Audio**: [React Native Track Player](https://react-native-track-player.js.org/)
- **Storage**: [React Native MMKV](https://github.com/morousg/react-native-mmkv)
- **Network**: Axios

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- [npm](https://www.npmjs.com/) or yarn
- **Expo Go** app on your physical device OR an Android Emulator/iOS Simulator.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/music-pal.git
    cd music-pal
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

### Running the App

1.  **Start the development server:**
    ```bash
    npx expo start
    ```
    *Note: If you encounter styling or config issues, clear the cache with `npx expo start -c`.*

2.  **Run on Device/Emulator:**
    - **Android**: Press `a` in the terminal (requires Android Studio/Emulator).
    - **iOS**: Press `i` in the terminal (requires Xcode/Simulator on macOS).
    - **Physical Device**: Scan the QR code shown in the terminal using the **Expo Go** app.

## 📂 Project Structure

```text
music-pal/
├── src/
│   ├── api/             # API integration (Saavn API)
│   ├── components/      # Reusable UI components
│   ├── constants/       # Theme and global constants
│   ├── features/        # Main feature screens (Home, Library, Player, etc.)
│   ├── hooks/           # Custom React hooks (e.g., Audio Setup, Theme)
│   ├── navigation/      # Navigation config (Stack & Tab navigators)
│   ├── services/        # Background services (Audio Playback)
│   ├── store/           # Global State (Zustand stores)
│   └── types/           # TypeScript definitions
├── App.tsx              # Application Entry Point
├── google.css           # Global CSS (Tailwind directives)
├── tailwind.config.js   # Tailwind configuration
└── package.json         # Dependencies and scripts
