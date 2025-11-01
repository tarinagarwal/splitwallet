import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { getCurrentUser } from "./src/utils/auth";
import LoginScreen from "./src/screens/LoginScreen";
import HomeScreen from "./src/screens/HomeScreen";
import WalletDetailScreen from "./src/screens/WalletDetailScreen";
import BiometricSetupScreen from "./src/screens/BiometricSetupScreen";
import { colors } from "./src/theme/colors";

const Stack = createNativeStackNavigator();

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    initialize();
  }, []);

  const initialize = async () => {
    try {
      const user = await getCurrentUser();
      setIsLoggedIn(!!user);
      setIsReady(true);
    } catch (error) {
      console.error("Initialization error:", error);
      setIsReady(true);
    }
  };

  if (!isReady) {
    return null;
  }

  return (
    <>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          {!isLoggedIn ? (
            <Stack.Screen name="Login">
              {(props) => (
                <LoginScreen {...props} onLogin={() => setIsLoggedIn(true)} />
              )}
            </Stack.Screen>
          ) : (
            <>
              <Stack.Screen name="Home">
                {(props) => (
                  <HomeScreen
                    {...props}
                    onLogout={() => setIsLoggedIn(false)}
                  />
                )}
              </Stack.Screen>
              <Stack.Screen
                name="WalletDetail"
                component={WalletDetailScreen}
              />
              <Stack.Screen
                name="BiometricSetup"
                component={BiometricSetupScreen}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
