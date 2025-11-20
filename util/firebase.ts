import auth from '@react-native-firebase/auth';

// Firebase is automatically initialized when the app starts
// The configuration is handled by the GoogleService-Info.plist (iOS) 
// and google-services.json (Android) files

export const firebaseAuth = auth();

export default firebaseAuth;

