import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  FlatList,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme/colors";
import {
  getWalletById,
  addMemberToWallet,
  addDeposit,
  addExpense,
  getWalletTransactions,
} from "../utils/wallet";
import { getCurrentUser } from "../utils/auth";

export default function WalletDetailScreen({ route, navigation }) {
  const { walletId } = route.params;
  const [wallet, setWallet] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [transactions, setTransactions] = useState([]);

  // Modals
  const [addMemberModal, setAddMemberModal] = useState(false);
  const [addMoneyModal, setAddMoneyModal] = useState(false);
  const [addExpenseModal, setAddExpenseModal] = useState(false);

  // Form states
  const [memberUsername, setMemberUsername] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [depositFor, setDepositFor] = useState([]);
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDescription, setExpenseDescription] = useState("");
  const [depositDescription, setDepositDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const user = await getCurrentUser();
      setCurrentUser(user);

      const walletData = await getWalletById(walletId);
      setWallet(walletData);

      if (walletData && user) {
        setIsAdmin(walletData.admin_id === user.userId);
      }

      const txns = await getWalletTransactions(walletId);
      setTransactions(txns);
    } catch (error) {
      console.error("Load data error:", error);
      Alert.alert("Error", "Failed to load wallet data");
    }
  };

  const handleAddMember = async () => {
    if (!memberUsername.trim()) {
      Alert.alert("Error", "Please enter username");
      return;
    }

    try {
      await addMemberToWallet(walletId, memberUsername);
      setMemberUsername("");
      setAddMemberModal(false);
      loadData();
      Alert.alert("Success", "Member added successfully! 🎉");
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const handleAddMoney = async () => {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) {
      Alert.alert("Error", "Please enter valid amount");
      return;
    }
    if (depositFor.length === 0) {
      Alert.alert("Error", "Please select at least one member");
      return;
    }

    try {
      const splitAmount = amount / depositFor.length;

      // Add deposit for each selected member
      for (const memberId of depositFor) {
        await addDeposit(
          walletId,
          currentUser.userId,
          splitAmount,
          memberId,
          depositDescription || "Deposit"
        );
      }

      setDepositAmount("");
      setDepositFor([]);
      setDepositDescription("");
      setAddMoneyModal(false);
      loadData();

      if (depositFor.length > 1) {
        Alert.alert(
          "Success",
          `₹${amount} split equally (₹${splitAmount.toFixed(2)} each) among ${
            depositFor.length
          } members! 💰`
        );
      } else {
        Alert.alert("Success", "Money added successfully! 💰");
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const toggleDepositMember = (userId) => {
    if (depositFor.includes(userId)) {
      setDepositFor(depositFor.filter((id) => id !== userId));
    } else {
      setDepositFor([...depositFor, userId]);
    }
  };

  const handleAddExpense = async () => {
    const amount = parseFloat(expenseAmount);
    if (!amount || amount <= 0) {
      Alert.alert("Error", "Please enter valid amount");
      return;
    }
    if (selectedMembers.length === 0) {
      Alert.alert(
        "Error",
        "Please select at least one member to split expense"
      );
      return;
    }

    try {
      await addExpense(
        walletId,
        currentUser.userId,
        amount,
        selectedMembers,
        expenseDescription || "Expense"
      );
      setExpenseAmount("");
      setExpenseDescription("");
      setSelectedMembers([]);
      setAddExpenseModal(false);
      loadData();
      Alert.alert("Success", "Expense added successfully! 📊");
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const toggleMemberSelection = (userId) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter((id) => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const renderTransaction = ({ item }) => {
    const isDeposit = item.type === "deposit";
    const member = wallet?.members.find(
      (m) => m.user_id === (item.added_for || item.added_by)
    );

    return (
      <View style={styles.transactionCard}>
        <View style={styles.transactionLeft}>
          <LinearGradient
            colors={isDeposit ? colors.gradientSuccess : colors.gradientError}
            style={styles.transactionIcon}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.transactionIconText}>
              {isDeposit ? "↓" : "↑"}
            </Text>
          </LinearGradient>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionDesc}>{item.description}</Text>
            <Text style={styles.transactionDate}>
              {new Date(item.created_at).toLocaleDateString()}
              {isDeposit && member ? ` • ${member.username}` : ""}
              {!isDeposit && item.split_between
                ? ` • ${item.split_between.length} people`
                : ""}
            </Text>
          </View>
        </View>
        <Text
          style={[
            styles.transactionAmount,
            isDeposit ? styles.depositAmount : styles.expenseAmount,
          ]}
        >
          {isDeposit ? "+" : "-"}₹{item.amount.toFixed(2)}
        </Text>
      </View>
    );
  };

  if (!wallet) {
    return (
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary]}
        style={styles.container}
      >
        <Text style={styles.loadingText}>Loading...</Text>
      </LinearGradient>
    );
  }

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <LinearGradient
      colors={[colors.background, colors.backgroundSecondary]}
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <LinearGradient
            colors={colors.gradientPrimary}
            style={styles.backGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.backText}>←</Text>
          </LinearGradient>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{wallet.name}</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Balance Card */}
        <LinearGradient
          colors={colors.gradientPrimary}
          style={styles.balanceCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.balanceIcon}>💰</Text>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>
            ₹{wallet.total_balance.toFixed(2)}
          </Text>
          <View style={styles.balanceFooter}>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>Expenses</Text>
              <Text style={styles.balanceItemValue}>
                ₹{totalExpenses.toFixed(2)}
              </Text>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>Members</Text>
              <Text style={styles.balanceItemValue}>
                {wallet.members.length}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Action Buttons */}
        {isAdmin && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              onPress={() => setAddMoneyModal(true)}
              activeOpacity={0.8}
              style={styles.actionButtonWrapper}
            >
              <LinearGradient
                colors={colors.gradientSuccess}
                style={styles.actionButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.actionButtonIcon}>💵</Text>
                <Text style={styles.actionButtonText}>Add Money</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setAddExpenseModal(true)}
              activeOpacity={0.8}
              style={styles.actionButtonWrapper}
            >
              <LinearGradient
                colors={colors.gradientError}
                style={styles.actionButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.actionButtonIcon}>📊</Text>
                <Text style={styles.actionButtonText}>Add Expense</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Members Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>👥 Members</Text>
            {isAdmin && (
              <TouchableOpacity onPress={() => setAddMemberModal(true)}>
                <LinearGradient
                  colors={colors.gradientAccent}
                  style={styles.addButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.addButtonText}>+ Add</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
          {wallet.members.map((member, index) => (
            <View key={index} style={styles.memberCard}>
              <View style={styles.memberLeft}>
                <LinearGradient
                  colors={
                    member.balance >= 0
                      ? colors.gradientSuccess
                      : colors.gradientError
                  }
                  style={styles.memberAvatar}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.memberAvatarText}>
                    {member.username.charAt(0).toUpperCase()}
                  </Text>
                </LinearGradient>
                <View>
                  <Text style={styles.memberName}>{member.username}</Text>
                  {wallet.admin_id === member.user_id && (
                    <Text style={styles.adminBadge}>👑 Admin</Text>
                  )}
                </View>
              </View>
              <Text
                style={[
                  styles.memberBalance,
                  member.balance >= 0
                    ? styles.positiveBalance
                    : styles.negativeBalance,
                ]}
              >
                ₹{member.balance.toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        {/* Transactions Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📜 Transactions</Text>
          {transactions.length === 0 ? (
            <View style={styles.emptyTransactions}>
              <Text style={styles.emptyIcon}>📭</Text>
              <Text style={styles.emptyText}>No transactions yet</Text>
            </View>
          ) : (
            <FlatList
              data={transactions}
              renderItem={renderTransaction}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>

      {/* Add Member Modal */}
      <Modal visible={!!addMemberModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalIcon}>👤</Text>
            <Text style={styles.modalTitle}>Add Member</Text>
            <Text style={styles.modalSubtitle}>Enter their username</Text>

            <View style={styles.modalInputWrapper}>
              <Text style={styles.modalInputIcon}>@</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Username"
                placeholderTextColor={colors.textMuted}
                value={memberUsername}
                onChangeText={setMemberUsername}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => {
                  setAddMemberModal(false);
                  setMemberUsername("");
                }}
              >
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleAddMember} activeOpacity={0.8}>
                <LinearGradient
                  colors={colors.gradientPrimary}
                  style={styles.modalButtonCreate}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.modalButtonCreateText}>Add Member</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Money Modal */}
      <Modal visible={!!addMoneyModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalIcon}>💵</Text>
            <Text style={styles.modalTitle}>Add Money</Text>
            <Text style={styles.modalSubtitle}>Record a deposit</Text>

            <View style={styles.modalInputWrapper}>
              <Text style={styles.modalInputIcon}>₹</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Amount"
                placeholderTextColor={colors.textMuted}
                value={depositAmount}
                onChangeText={setDepositAmount}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.modalInputWrapper}>
              <Text style={styles.modalInputIcon}>📝</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Description (optional)"
                placeholderTextColor={colors.textMuted}
                value={depositDescription}
                onChangeText={setDepositDescription}
              />
            </View>

            <Text style={styles.selectLabel}>
              Select Members:
              {depositFor.length > 0 && depositAmount && (
                <Text style={styles.splitInfo}>
                  {" "}
                  (₹{(parseFloat(depositAmount) / depositFor.length).toFixed(
                    2
                  )}{" "}
                  each)
                </Text>
              )}
            </Text>
            <ScrollView style={styles.memberScrollView}>
              {wallet.members.map((member, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.selectItem,
                    depositFor.includes(member.user_id) && styles.selectedItem,
                  ]}
                  onPress={() => toggleDepositMember(member.user_id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.selectItemText}>{member.username}</Text>
                  {depositFor.includes(member.user_id) && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => {
                  setAddMoneyModal(false);
                  setDepositAmount("");
                  setDepositFor([]);
                  setDepositDescription("");
                }}
              >
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleAddMoney} activeOpacity={0.8}>
                <LinearGradient
                  colors={colors.gradientSuccess}
                  style={styles.modalButtonCreate}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.modalButtonCreateText}>Add Money</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Expense Modal */}
      <Modal visible={!!addExpenseModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalIcon}>📊</Text>
            <Text style={styles.modalTitle}>Add Expense</Text>
            <Text style={styles.modalSubtitle}>Split the bill</Text>

            <View style={styles.modalInputWrapper}>
              <Text style={styles.modalInputIcon}>₹</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Amount"
                placeholderTextColor={colors.textMuted}
                value={expenseAmount}
                onChangeText={setExpenseAmount}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.modalInputWrapper}>
              <Text style={styles.modalInputIcon}>📝</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Description (optional)"
                placeholderTextColor={colors.textMuted}
                value={expenseDescription}
                onChangeText={setExpenseDescription}
              />
            </View>

            <Text style={styles.selectLabel}>Split Between:</Text>
            <ScrollView style={styles.memberScrollView}>
              {wallet.members.map((member, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.selectItem,
                    selectedMembers.includes(member.user_id) &&
                      styles.selectedItem,
                  ]}
                  onPress={() => toggleMemberSelection(member.user_id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.selectItemText}>{member.username}</Text>
                  {selectedMembers.includes(member.user_id) && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => {
                  setAddExpenseModal(false);
                  setExpenseAmount("");
                  setExpenseDescription("");
                  setSelectedMembers([]);
                }}
              >
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleAddExpense} activeOpacity={0.8}>
                <LinearGradient
                  colors={colors.gradientError}
                  style={styles.modalButtonCreate}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.modalButtonCreateText}>Add Expense</Text>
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
  backButton: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  backGradient: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  backText: {
    fontSize: 24,
    color: colors.white,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
  },
  balanceCard: {
    margin: 24,
    marginTop: 8,
    padding: 32,
    borderRadius: 24,
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  balanceIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: "bold",
    color: colors.white,
    marginBottom: 24,
  },
  balanceFooter: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  balanceItem: {
    flex: 1,
    alignItems: "center",
  },
  balanceItemLabel: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
    marginBottom: 4,
  },
  balanceItemValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.white,
  },
  balanceDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
  },
  actionButtons: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  actionButtonWrapper: {
    flex: 1,
    marginHorizontal: 6,
  },
  actionButton: {
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  actionButtonIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "bold",
  },
  section: {
    padding: 24,
    paddingTop: 0,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "bold",
  },
  memberCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  memberLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  memberAvatarText: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.white,
  },
  memberName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  adminBadge: {
    fontSize: 12,
    color: colors.primaryLight,
    marginTop: 2,
  },
  memberBalance: {
    fontSize: 18,
    fontWeight: "bold",
  },
  positiveBalance: {
    color: colors.success,
  },
  negativeBalance: {
    color: colors.error,
  },
  transactionCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  transactionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  transactionIconText: {
    fontSize: 20,
    color: colors.white,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDesc: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: colors.textMuted,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: "bold",
  },
  depositAmount: {
    color: colors.success,
  },
  expenseAmount: {
    color: colors.error,
  },
  emptyTransactions: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  loadingText: {
    color: colors.text,
    textAlign: "center",
    marginTop: 100,
    fontSize: 18,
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
    maxHeight: "85%",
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
    marginBottom: 16,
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
  selectLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 12,
  },
  splitInfo: {
    color: colors.primaryLight,
    fontWeight: "bold",
  },
  memberScrollView: {
    maxHeight: 200,
    marginBottom: 24,
  },
  selectItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.cardLight,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedItem: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryLight,
  },
  selectItemText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "500",
  },
  checkmark: {
    color: colors.white,
    fontSize: 20,
    fontWeight: "bold",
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
