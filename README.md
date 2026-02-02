# WayFinding - Al Akhawayn University Campus Navigation App

A modern, user-friendly mobile application to help students navigate Al Akhawayn University campus in Ifrane, Morocco.

## Features

- 🧭 **Digital Compass** - Real-time compass with direction guidance
- 🗺️ **Campus Map** - Interactive map of the university grounds
- 🔍 **Search** - Find buildings, rooms, and facilities quickly
- ⭐ **Favorites** - Save frequently visited locations
- 📍 **Location Services** - GPS-based navigation assistance

## Tech Stack

- **React Native** with **Expo**
- **React Navigation** for routing
- **Expo Sensors** for compass functionality
- **Expo Location** for GPS features
- **React Native SVG** for custom graphics

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your mobile device

### Installation

1. Clone the repository:

```bash
git clone https://github.com/your-repo/wayfinding.git
cd wayfinding
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npx expo start
```

4. Scan the QR code with Expo Go (Android) or Camera app (iOS)

## Project Structure

```
wayFinding/
├── App.js                    # Main app entry point
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── common/          # Buttons, Cards, Headers, etc.
│   │   ├── compass/         # Compass-related components
│   │   └── location/        # Location cards and lists
│   ├── constants/           # Theme, colors, typography
│   ├── navigation/          # React Navigation setup
│   └── screens/             # App screens
│       ├── home/           # Home screen
│       ├── compass/        # Compass navigation
│       ├── map/            # Campus map
│       ├── search/         # Location search
│       └── settings/       # App settings
├── assets/                  # Images, icons, fonts
└── package.json
```

## Color Palette

The app uses a professional color scheme inspired by the university's identity:

- **Primary**: Deep Navy Blue (#1E3A5F)
- **Secondary**: Bright Blue (#4A90D9)
- **Accent**: Gold (#D4A84B)
- **Background**: Off-White (#F8FAFC)

## Screens

1. **Home** - Welcome screen with quick actions and popular destinations
2. **Compass** - Main navigation compass for direction guidance
3. **Map** - Interactive campus map (placeholder for future map integration)
4. **Search** - Search and filter campus locations
5. **Settings** - App preferences and user settings

## Future Enhancements

- [ ] Interactive campus map with actual coordinates
- [ ] Indoor navigation for buildings
- [ ] Augmented Reality (AR) mode
- [ ] Offline mode support
- [ ] Multiple language support (Arabic, French)
- [ ] Integration with university schedule

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Acknowledgments

- Al Akhawayn University in Ifrane
- Expo team for the excellent framework
- React Navigation team

---

Made with ❤️ for AUI Students
