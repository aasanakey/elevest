import { User } from '@/types';
import { firebaseAuth } from './firebase';

export interface AuthError {
  code: string;
  message: string;
}

/**
 * Sign in with email and password
 */
export const signInWithEmail = async (
  email: string,
  password: string
): Promise<User> => {
  try {
    const userCredential = await firebaseAuth.signInWithEmailAndPassword(
      email,
      password
    );
    const firebaseUser = userCredential.user;

    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
    };
  } catch (error: any) {
    const authError: AuthError = {
      code: error.code || 'auth/unknown-error',
      message: getAuthErrorMessage(error.code),
    };
    throw authError;
  }
};

/**
 * Sign up with email and password
 */
export const signUpWithEmail = async (
  email: string,
  password: string,
  displayName?: string
): Promise<User> => {
  try {
    const userCredential = await firebaseAuth.createUserWithEmailAndPassword(
      email,
      password
    );
    const firebaseUser = userCredential.user;

    // Update display name if provided
    if (displayName) {
      await firebaseUser.updateProfile({
        displayName,
      });
    }

    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      name: displayName || firebaseUser.email?.split('@')[0] || 'User',
    };
  } catch (error: any) {
    const authError: AuthError = {
      code: error.code || 'auth/unknown-error',
      message: getAuthErrorMessage(error.code),
    };
    throw authError;
  }
};

/**
 * Sign out the current user
 */
export const signOut = async (): Promise<void> => {
  try {
    await firebaseAuth.signOut();
  } catch (error: any) {
    const authError: AuthError = {
      code: error.code || 'auth/unknown-error',
      message: getAuthErrorMessage(error.code),
    };
    throw authError;
  }
};

/**
 * Get the current authenticated user
 */
export const getCurrentUser = (): User | null => {
  const firebaseUser = firebaseAuth.currentUser;
  if (!firebaseUser) return null;

  return {
    id: firebaseUser.uid,
    email: firebaseUser.email || '',
    name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
  };
};

/**
 * Send password reset email
 */
export const sendPasswordResetEmail = async (email: string): Promise<void> => {
  try {
    await firebaseAuth.sendPasswordResetEmail(email);
  } catch (error: any) {
    const authError: AuthError = {
      code: error.code || 'auth/unknown-error',
      message: getAuthErrorMessage(error.code),
    };
    throw authError;
  }
};

/**
 * Convert Firebase error codes to user-friendly messages
 */
const getAuthErrorMessage = (errorCode: string): string => {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Invalid email address. Please check and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/password accounts are not enabled. Please contact support.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use a stronger password.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/user-not-found':
      return 'No account found with this email address.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    default:
      return 'An error occurred during authentication. Please try again.';
  }
};

