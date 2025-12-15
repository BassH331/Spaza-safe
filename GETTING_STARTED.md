# Getting Started with SpazaSafe

Welcome to the SpazaSafe project! This is a React Native application built with Expo, designed for counterfeit food detection with a "Darkroom Forensic" aesthetic.

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (LTS version recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js) or [yarn](https://yarnpkg.com/)
- [Expo Go](https://expo.dev/client) app on your Android or iOS device (for physical device testing)

## Installation

1.  **Clone the repository** (if you haven't already):
    ```bash
    git clone <repository-url>
    cd Spaza-safe
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

## Running the Application

To start the development server:

```bash
npm start
```

Or explicitly for a platform:

-   **Android**: `npm run android`
-   **iOS**: `npm run ios` (requires macOS)
-   **Web**: `npm run web`

Once the server is running, you will see a QR code in the terminal.

-   **Physical Device**: Scan the QR code using the **Expo Go** app (Android) or the Camera app (iOS).
-   **Emulator/Simulator**: Press `a` for Android Emulator or `i` for iOS Simulator in the terminal window.

## Project Structure

-   **`app/`**: Contains the application screens and routing logic (Expo Router).
    -   **`(tabs)/`**: Main tab-based navigation screens (e.g., Scan, History).
-   **`components/`**: Reusable UI components.
-   **`constants/`**: Global constants and theme definitions.
-   **`store/`**: State management (Zustand).

## Troubleshooting

-   **Camera Issues**: The camera functionality (`expo-camera`) requires a physical device. It will not work on the iOS Simulator or Android Emulator (unless configured with a virtual camera, but physical device is recommended).
-   **Dependency Errors**: If you encounter issues with packages, try deleting `node_modules` and `package-lock.json`, then run `npm install` again.
