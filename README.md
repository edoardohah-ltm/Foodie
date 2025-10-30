# Foodie - Restaurant Discovery App

A beautiful restaurant discovery app built with React Native and Expo, featuring restaurant browsing, reviews, favorites, and user profiles.

## Features

- 🍽️ **Restaurant Discovery** - Browse restaurants by categories and ratings
- ⭐ **Reviews & Ratings** - View and write restaurant reviews
- ❤️ **Favorites** - Save your favorite restaurants
- 👤 **User Profiles** - Manage your profile and preferences
- 🎨 **Modern UI** - Beautiful, responsive design with smooth animations
- 📊 **Progress Tracking** - User progress and learning analytics
- 🔄 **Offline Support** - AsyncStorage for local data persistence
- 📱 **Cross-platform** - iOS, Android, and Web support
- 🎵 **Audio & Haptics** - Sound effects and haptic feedback
- 📊 **Analytics Ready** - Firebase Analytics integration

## Architecture

### Core Structure
```
├── components/          # Reusable UI components
│   └── ui/             # Basic UI components (Button, Card, etc.)
├── contexts/           # React Context providers
│   ├── AuthContext.js     # Authentication state
│   ├── LanguageContext.js # Learning level preferences
│   └── ProgressContext.js # User progress tracking
├── constants/          # App constants and configuration
│   └── Colors.js          # Color palette
├── screens/            # App screens
│   ├── LoginScreen.js     # Authentication
│   ├── WelcomeScreen.js   # Onboarding
│   ├── HomeScreen.js      # Main dashboard
│   └── ...
├── services/           # External services
│   ├── firebaseService.js # Firebase integration
│   └── languageService.js # Language preference management
└── assets/             # Images, sounds, and other assets
```

### Key Components

1. **Authentication Flow**
   - Login/Signup screens
   - Firebase Authentication
   - User profile management

2. **Onboarding System**
   - Welcome screen with user preferences
   - Learning level selection
   - Goal setting and personalization

3. **Main App Navigation**
   - Bottom tab navigation
   - Stack navigation for detailed flows
   - Modal presentations

4. **Context Management**
   - Centralized state management
   - Persistent user preferences
   - Progress tracking across sessions

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio (for Android development)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd react-native-app-template
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Create a Firebase project
   - Enable Authentication (Email/Password)
   - Add your Firebase configuration to `firebase.js`
   - Update security rules as needed

4. **Configure the app**
   - Update `app.json` with your app details
   - Modify `package.json` with your app name
   - Customize colors in `constants/Colors.js`

5. **Start the development server**
   ```bash
   npm start
   ```

### Customization

#### 1. App Branding
- Update `app.json` with your app name, slug, and bundle identifiers
- Replace app icons in the `assets/` folder
- Modify colors in `constants/Colors.js`

#### 2. Content and Features
- Customize learning levels in `contexts/LanguageContext.js`
- Update welcome screen content in `screens/WelcomeScreen.js`
- Modify quick actions in `screens/HomeScreen.js`

#### 3. Navigation
- Add new screens to the navigation stack
- Update tab navigation in `App.js`
- Customize screen options and transitions

#### 4. Styling
- Modify the color palette in `constants/Colors.js`
- Update component styles throughout the app
- Customize themes in `constants/QuizThemes.js`

## Firebase Setup

### Authentication
1. Enable Email/Password authentication in Firebase Console
2. Configure authentication settings as needed
3. Update `firebase.js` with your configuration

### Firestore Database
1. Create Firestore database
2. Set up security rules for user data
3. Configure collections for user profiles and progress

### Analytics (Optional)
1. Enable Firebase Analytics
2. Configure custom events as needed
3. Update tracking throughout the app

## Building for Production

### iOS
```bash
expo build:ios
```

### Android
```bash
expo build:android
```

### Web
```bash
expo build:web
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For questions and support:
- Create an issue in the repository
- Check the documentation
- Review the code comments for implementation details

---

**Note**: This template is designed to be a starting point. Customize it according to your specific app requirements and design preferences.
