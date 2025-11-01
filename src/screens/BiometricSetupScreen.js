import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme/colors";
import {
  isBiometricSupported,
  isBiometricEnrolled,
  isBiometricEnabled,
  saveBiometricCredentials,
  disableBiometricLogin,
  authenticateWithBiometric,
} from "../utils/biometric";
import { getCurrentUser } from "../utils/auth";

export default function BiometricSetupScreen({ navigation }) {
  const [isSupported, setIsSupported] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState("");

  useEffect(() => {
    checkBiometric();
  }, []);

  const checkBiometric = async () => {
    try {
      const user = await getCurrentUser();
      setCurrentUser(user);

      const supported = await isBiometricSupported();
      const enrolled = await isBiometricEnrolled();
      const enabled = await isBiometricEnabled();

      setIsSupported(supported);
      setIsEnrolled(enrolled);
      setIsEnabled(enabled);
    } catch (error) {
      console.error("Error checking biometric:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnableBiometric = async () => {
    try {
      // Authenticate first
      const authenticated = await authenticateWithBiometric();
      if (!authenticated) {
        Alert.alert("Error", "Biometric authentication failed");
        return;
      }

      // Show password modal
      setShowPasswordModal(true);
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const handleConfirmPassword = async () => {
    try {
      if (!password) {
        Alert.alert("Error", "Password is required");
        return;
      }

      // Get current user credentials from AsyncStorage
      const AsyncStorage =
        require("@react-native-async-storage/async-storage").default;
      const username = await AsyncStorage.getItem("username");

      if (!username) {
        Alert.alert("Error", "User credentials not found");
        return;
      }

      // Save credentials
      const success = await saveBiometricCredentials(username, password);
      if (success) {
        setIsEnabled(true);
        setShowPasswordModal(false);
        setPassword("");
        Alert.alert(
          "Success! 🎉",
          "Fingerprint login enabled. You can now login with your fingerprint!"
        );
      } else {
        Alert.alert("Error", "Failed to enable fingerprint login");
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const handleDisableBiometric = async () => {
    Alert.alert(
      "Disable Fingerprint Login",
      "Are you sure you want to disable fingerprint login?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Disable",
          style: "destructive",
          onPress: async () => {
            const success = await disableBiometricLogin();
            if (success) {
              setIsEnabled(false);
              Alert.alert("Success", "Fingerprint login disabled");
            } else {
              Alert.alert("Error", "Failed to disable fingerprint login");
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary]}
        style={styles.container}
      >
        <Text style={styles.loadingText}>Loading...</Text>
      </LinearGradient>
    );
  }

  if (!isSupported) {
    return (
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary]}
        style={styles.container}
      >
        <View style={styles.content}>
          <Text style={styles.icon}>❌</Text>
          <Text style={styles.title}>Not Supported</Text>
          <Text style={styles.message}>
            Your device doesn't support biometric authentication.
          </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <LinearGradient
              colors={colors.gradientPrimary}
              style={styles.button}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>Go Back</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  if (!isEnrolled) {
    return (
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary]}
        style={styles.container}
      >
        <View style={styles.content}>
          <Text style={styles.icon}>⚠️</Text>
          <Text style={styles.title}>Setup Required</Text>
          <Text style={styles.message}>
            Please set up fingerprint or Face ID in your device settings first.
          </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <LinearGradient
              colors={colors.gradientPrimary}
              style={styles.button}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>Go Back</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[colors.background, colors.backgroundSecondary]}
      style={styles.container}
    >
      <View style={styles.content}>
        <LinearGradient
          colors={colors.gradientAccent}
          style={styles.iconGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.iconLarge}>👆</Text>
        </LinearGradient>

        <Text style={styles.title}>Fingerprint Login</Text>
        <Text style={styles.message}>
          {isEnabled
            ? "Fingerprint login is currently enabled. You can login quickly using your fingerprint!"
            : "Enable fingerprint login for quick and secure access to your account."}
        </Text>

        <View style={styles.features}>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>⚡</Text>
            <Text style={styles.featureText}>Quick Login</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>🔒</Text>
            <Text style={styles.featureText}>Secure</Text>
          </View>
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>✨</Text>
            <Text style={styles.featureText}>Convenient</Text>
          </View>
        </View>

        {isEnabled ? (
          <>
            <View style={styles.statusCard}>
              <Text style={styles.statusIcon}>✅</Text>
              <Text style={styles.statusText}>Fingerprint Login Enabled</Text>
            </View>

            <TouchableOpacity
              onPress={handleEnableBiometric}
              activeOpacity={0.8}
              style={{ marginBottom: 12 }}
            >
              <LinearGradient
                colors={colors.gradientAccent}
                style={styles.button}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.buttonText}>Update Fingerprint</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleDisableBiometric}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={colors.gradientError}
                style={styles.button}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.buttonText}>Disable Fingerprint</Text>
              </LinearGradient>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity onPress={handleEnableBiometric} activeOpacity={0.8}>
            <LinearGradient
              colors={colors.gradientAccent}
              style={styles.button}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>Enable Fingerprint</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>

      {/* Password Confirmation Modal */}
      <Modal visible={showPasswordModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalIcon}>🔒</Text>
            <Text style={styles.modalTitle}>Confirm Password</Text>
            <Text style={styles.modalSubtitle}>
              Enter your password to enable fingerprint login
            </Text>

            <View style={styles.modalInputWrapper}>
              <Text style={styles.modalInputIcon}>🔑</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Password"
                placeholderTextColor={colors.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoFocus
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => {
                  setShowPasswordModal(false);
                  setPassword("");
                }}
              >
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirmPassword}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={colors.gradientAccent}
                  style={styles.modalButtonConfirm}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.modalButtonConfirmText}>Confirm</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    maxWidth: 400,
    width: "100%",
    alignSelf: "center",
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 32,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  iconLarge: {
    fontSize: 48,
  },
  icon: {
    fontSize: 64,
    textAlign: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 16,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 32,
    textAlign: "center",
    lineHeight: 24,
  },
  features: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 32,
  },
  feature: {
    alignItems: "center",
  },
  featureIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.success,
  },
  statusIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.success,
  },
  button: {
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
  },
  backButton: {
    marginTop: 16,
    padding: 16,
    alignItems: "center",
  },
  backButtonText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  loadingText: {
    color: colors.text,
    fontSize: 18,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalIcon: {
    fontSize: 48,
    textAlign: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
    textAlign: "center",
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 24,
  },
  modalInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.cardLight,
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalInputIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  modalInput: {
    flex: 1,
    padding: 16,
    color: colors.text,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalButtonCancel: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginRight: 12,
    backgroundColor: colors.cardLight,
  },
  modalButtonCancelText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: "600",
  },
  modalButtonConfirm: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  modalButtonConfirmText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});
