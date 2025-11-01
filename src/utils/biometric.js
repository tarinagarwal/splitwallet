import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";

const BIOMETRIC_USER_KEY = "biometric_user";
const BIOMETRIC_CREDENTIALS_PREFIX = "biometric_creds_";

// Check if device supports biometric
export const isBiometricSupported = async () => {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  return compatible;
};

// Check if biometric is enrolled
export const isBiometricEnrolled = async () => {
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return enrolled;
};

// Authenticate with biometric
export const authenticateWithBiometric = async () => {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Authenticate to login",
      fallbackLabel: "Use Password",
      disableDeviceFallback: false,
    });
    return result.success;
  } catch (error) {
    console.error("Biometric auth error:", error);
    return false;
  }
};

// Save user credentials for biometric login
export const saveBiometricCredentials = async (username, password) => {
  try {
    await SecureStore.setItemAsync(BIOMETRIC_USER_KEY, username);
    await SecureStore.setItemAsync(
      BIOMETRIC_CREDENTIALS_PREFIX + username,
      JSON.stringify({ username, password })
    );
    return true;
  } catch (error) {
    console.error("Error saving biometric credentials:", error);
    return false;
  }
};

// Get saved biometric user
export const getBiometricUser = async () => {
  try {
    const username = await SecureStore.getItemAsync(BIOMETRIC_USER_KEY);
    return username;
  } catch (error) {
    return null;
  }
};

// Get credentials after biometric authentication
export const getBiometricCredentials = async (username) => {
  try {
    const credsJson = await SecureStore.getItemAsync(
      BIOMETRIC_CREDENTIALS_PREFIX + username
    );
    if (credsJson) {
      return JSON.parse(credsJson);
    }
    return null;
  } catch (error) {
    console.error("Error getting biometric credentials:", error);
    return null;
  }
};

// Check if biometric is enabled
export const isBiometricEnabled = async () => {
  const username = await getBiometricUser();
  return !!username;
};

// Disable biometric login
export const disableBiometricLogin = async () => {
  try {
    const username = await getBiometricUser();
    if (username) {
      await SecureStore.deleteItemAsync(
        BIOMETRIC_CREDENTIALS_PREFIX + username
      );
    }
    await SecureStore.deleteItemAsync(BIOMETRIC_USER_KEY);
    return true;
  } catch (error) {
    console.error("Error disabling biometric:", error);
    return false;
  }
};

// Login with biometric
export const loginWithBiometric = async () => {
  try {
    // Check if biometric is enabled
    const username = await getBiometricUser();
    if (!username) {
      throw new Error("Biometric login not enabled");
    }

    // Authenticate with biometric
    const authenticated = await authenticateWithBiometric();
    if (!authenticated) {
      throw new Error("Biometric authentication failed");
    }

    // Get stored credentials
    const credentials = await getBiometricCredentials(username);
    if (!credentials) {
      throw new Error("Stored credentials not found");
    }

    return credentials;
  } catch (error) {
    throw error;
  }
};
