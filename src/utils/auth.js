import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "../config/supabase";

export const signup = async (username, password) => {
  // Create a valid email from username for Supabase auth
  const email = `${username
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")}@expensetracker.app`;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username,
      },
      emailRedirectTo: undefined,
    },
  });

  if (error) throw error;

  if (!data.user) {
    throw new Error("Failed to create account");
  }

  // Insert user profile
  const { error: profileError } = await supabase.from("users").insert([
    {
      id: data.user.id,
      username,
      created_at: new Date().toISOString(),
    },
  ]);

  if (profileError) throw profileError;

  await AsyncStorage.setItem("userId", data.user.id);
  await AsyncStorage.setItem("username", username);

  return { userId: data.user.id, username };
};

export const login = async (username, password) => {
  const email = `${username
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")}@expensetracker.app`;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  await AsyncStorage.setItem("userId", data.user.id);
  await AsyncStorage.setItem("username", username);

  return { userId: data.user.id, username };
};

export const logout = async () => {
  await supabase.auth.signOut();
  await AsyncStorage.removeItem("userId");
  await AsyncStorage.removeItem("username");
};

export const getCurrentUser = async () => {
  const userId = await AsyncStorage.getItem("userId");
  const username = await AsyncStorage.getItem("username");

  if (!userId || !username) {
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      const user = data.session.user;
      await AsyncStorage.setItem("userId", user.id);
      await AsyncStorage.setItem("username", user.user_metadata.username);
      return { userId: user.id, username: user.user_metadata.username };
    }
    return null;
  }

  return { userId, username };
};
