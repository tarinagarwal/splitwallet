import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme/colors";
import { login, signup } from "../utils/auth";
import { isBiometricEnabled, loginWithBiometric } from "../utils/biometric";

export default function LoginScreen({ navigation, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    checkBiometric();
  }, []);

  const checkBiometric = async () => {
    const enabled = await isBiometricEnabled();
    console.log("Biometric enabled:", enabled);
    setBiometricAvailable(enabled);
  };

  const handleSubmit = async () => {
    if (!username || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    try {
      if (isSignup) {
        await signup(username, password);
        Alert.alert("Success", "Account created successfully! 🎉");
      } else {
        await login(username, password);
      }
      onLogin();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      const credentials = await loginWithBiometric();
      if (credentials) {
        await login(credentials.username, credentials.password);
        onLogin();
      }
    } catch (error) {
      Alert.alert("Error", error.message || "Biometric authentication failed");
    }
  };

  return (
    <LinearGradient
      colors={[colors.background, colors.backgroundSecondary, colors.card]}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Logo/Icon */}
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={colors.gradientPrimary}
            style={styles.logoGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.logoIcon}>💰</Text>
          </LinearGradient>
        </View>

        <Text style={styles.title}>SplitWise</Text>
        <Text style={styles.subtitle}>
          {isSignup ? "Create your account" : "Welcome back!"}
        </Text>

        {/* Input Fields */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>👤</Text>
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor={colors.textMuted}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity onPress={handleSubmit} activeOpacity={0.8}>
          <LinearGradient
            colors={colors.gradientPrimary}
            style={styles.button}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.buttonText}>
              {isSignup ? "Create Account" : "Sign In"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Fingerprint Login Button */}
        {!isSignup && biometricAvailable && (
          <TouchableOpacity
            onPress={handleBiometricLogin}
            activeOpacity={0.8}
            style={styles.biometricButtonWrapper}
          >
            <LinearGradient
              colors={colors.gradientAccent}
              style={styles.biometricButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.biometricIcon}>👆</Text>
              <Text style={styles.biometricText}>Login with Fingerprint</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Switch Mode */}
        <TouchableOpacity
          onPress={() => setIsSignup(!isSignup)}
          style={styles.switchContainer}
        >
          <Text style={styles.switchText}>
            {isSignup ? "Already have an account? " : "Don't have an account? "}
            <Text style={styles.switchTextBold}>
              {isSignup ? "Sign In" : "Sign Up"}
            </Text>
          </Text>
        </TouchableOpacity>
      </View>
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
  logoContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  logoIcon: {
    fontSize: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 40,
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  input: {
    flex: 1,
    padding: 16,
    color: colors.text,
    fontSize: 16,
  },
  button: {
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    shadowColor: colors.primary,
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
  switchContainer: {
    marginTop: 24,
    alignItems: "center",
  },
  switchText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  switchTextBold: {
    color: colors.primaryLight,
    fontWeight: "bold",
  },
  biometricButtonWrapper: {
    marginTop: 16,
  },
  biometricButton: {
    borderRadius: 16,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  biometricIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  biometricText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "bold",
  },
});
