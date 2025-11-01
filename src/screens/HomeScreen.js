import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme/colors";
import { getUserWallets, createWallet } from "../utils/wallet";
import { getCurrentUser, logout } from "../utils/auth";

export default function HomeScreen({ navigation, onLogout }) {
  const [wallets, setWallets] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [walletName, setWalletName] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const user = await getCurrentUser();
      setCurrentUser(user);
      if (user) {
        const userWallets = await getUserWallets(user.userId);
        setWallets(userWallets);
      }
    } catch (error) {
      console.error("Load data error:", error);
    }
  };

  const handleCreateWallet = async () => {
    if (!walletName.trim()) {
      Alert.alert("Error", "Please enter wallet name");
      return;
    }

    try {
      await createWallet(walletName, currentUser.userId, currentUser.username);
      setWalletName("");
      setModalVisible(false);
      loadData();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const handleLogout = async () => {
    await logout();
    onLogout();
  };

  const renderWallet = ({ item, index }) => {
    const gradients = [
      colors.gradientPrimary,
      colors.gradientAccent,
      colors.gradientSuccess,
      ["#FF6B9D", "#C44569"],
    ];
    const gradient = gradients[index % gradients.length];

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate("WalletDetail", { walletId: item.id })
        }
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={gradient}
          style={styles.walletCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.walletHeader}>
            <Text style={styles.walletIcon}>💳</Text>
            <View style={styles.walletBadge}>
              <Text style={styles.walletBadgeText}>{item.member_count}</Text>
            </View>
          </View>

          <Text style={styles.walletName}>{item.name}</Text>

          <View style={styles.walletBalanceContainer}>
            <Text style={styles.walletBalanceLabel}>Total Balance</Text>
            <Text style={styles.walletBalance}>
              ₹{item.total_balance.toFixed(2)}
            </Text>
          </View>

          <View style={styles.walletFooter}>
            <Text style={styles.walletMembers}>
              👥 {item.member_count} members
            </Text>
            <Text style={styles.walletArrow}>→</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient
      colors={[colors.background, colors.backgroundSecondary]}
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.username}>{currentUser?.username} 👋</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <LinearGradient
            colors={colors.gradientError}
            style={styles.logoutGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.logoutIcon}>🚪</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Wallets List */}
      <FlatList
        data={wallets}
        renderItem={renderWallet}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💼</Text>
            <Text style={styles.emptyText}>No wallets yet</Text>
            <Text style={styles.emptySubtext}>
              Create your first wallet to get started!
            </Text>
          </View>
        }
      />

      {/* FAB - Create Wallet */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={colors.gradientPrimary}
          style={styles.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.fabText}>+</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* FAB - Fingerprint */}
      <TouchableOpacity
        style={styles.fabFingerprint}
        onPress={() => navigation.navigate("BiometricSetup")}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={colors.gradientAccent}
          style={styles.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.fabText}>👆</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Create Wallet Modal */}
      <Modal visible={!!modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create New Wallet</Text>
            <Text style={styles.modalSubtitle}>Give your wallet a name</Text>

            <View style={styles.modalInputWrapper}>
              <Text style={styles.modalInputIcon}>💼</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g., Flat Expenses"
                placeholderTextColor={colors.textMuted}
                value={walletName}
                onChangeText={setWalletName}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => {
                  setModalVisible(false);
                  setWalletName("");
                }}
              >
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleCreateWallet}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={colors.gradientPrimary}
                  style={styles.modalButtonCreate}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.modalButtonCreateText}>Create</Text>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 24,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  username: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.text,
    marginTop: 4,
  },
  logoutButton: {
    shadowColor: colors.error,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutGradient: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  logoutIcon: {
    fontSize: 20,
  },
  list: {
    padding: 24,
    paddingTop: 8,
  },
  walletCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  walletHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  walletIcon: {
    fontSize: 32,
  },
  walletBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  walletBadgeText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "bold",
  },
  walletName: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.white,
    marginBottom: 16,
  },
  walletBalanceContainer: {
    marginBottom: 16,
  },
  walletBalanceLabel: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 4,
  },
  walletBalance: {
    fontSize: 32,
    fontWeight: "bold",
    color: colors.white,
  },
  walletFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  walletMembers: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
  },
  walletArrow: {
    fontSize: 24,
    color: colors.white,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  fabFingerprint: {
    position: "absolute",
    left: 24,
    bottom: 24,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  fabGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  fabText: {
    fontSize: 32,
    color: colors.white,
    fontWeight: "300",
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
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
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
  modalButtonCreate: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  modalButtonCreateText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "bold",
  },
});
