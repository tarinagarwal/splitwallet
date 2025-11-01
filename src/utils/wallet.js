import { supabase } from "../config/supabase";

export const createWallet = async (name, adminId, adminUsername) => {
  const { data: wallet, error } = await supabase
    .from("wallets")
    .insert([
      {
        name,
        admin_id: adminId,
        total_balance: 0,
        created_at: new Date().toISOString(),
      },
    ])
    .select()
    .single();

  if (error) throw error;

  // Add admin as first member
  const { error: memberError } = await supabase.from("wallet_members").insert([
    {
      wallet_id: wallet.id,
      user_id: adminId,
      username: adminUsername,
      balance: 0,
    },
  ]);

  if (memberError) throw memberError;

  return wallet.id;
};

export const getUserWallets = async (userId) => {
  const { data, error } = await supabase
    .from("wallet_members")
    .select(
      `
      wallet_id,
      wallets (
        id,
        name,
        admin_id,
        total_balance,
        created_at
      )
    `
    )
    .eq("user_id", userId);

  if (error) throw error;

  // Get member count for each wallet
  const wallets = await Promise.all(
    data.map(async (item) => {
      const { count } = await supabase
        .from("wallet_members")
        .select("*", { count: "exact", head: true })
        .eq("wallet_id", item.wallets.id);

      return {
        id: item.wallets.id,
        name: item.wallets.name,
        admin_id: item.wallets.admin_id,
        total_balance: item.wallets.total_balance,
        created_at: item.wallets.created_at,
        member_count: count || 0,
      };
    })
  );

  return wallets;
};

export const getWalletById = async (walletId) => {
  const { data: wallet, error } = await supabase
    .from("wallets")
    .select("*")
    .eq("id", walletId)
    .single();

  if (error) throw error;

  const { data: members, error: membersError } = await supabase
    .from("wallet_members")
    .select("*")
    .eq("wallet_id", walletId);

  if (membersError) throw membersError;

  return {
    ...wallet,
    members,
  };
};

export const addMemberToWallet = async (walletId, username) => {
  // Find user by username
  const { data: user, error: userError } = await supabase
    .from("users")
    .select("*")
    .eq("username", username)
    .single();

  if (userError || !user) {
    throw new Error("User not found");
  }

  // Check if member already exists
  const { data: existing } = await supabase
    .from("wallet_members")
    .select("*")
    .eq("wallet_id", walletId)
    .eq("user_id", user.id)
    .single();

  if (existing) {
    throw new Error("User is already a member");
  }

  const { error } = await supabase.from("wallet_members").insert([
    {
      wallet_id: walletId,
      user_id: user.id,
      username: user.username,
      balance: 0,
    },
  ]);

  if (error) throw error;
};

export const addDeposit = async (
  walletId,
  userId,
  amount,
  forUserId,
  description
) => {
  // Create transaction
  const { error: txError } = await supabase.from("transactions").insert([
    {
      wallet_id: walletId,
      type: "deposit",
      amount,
      added_by: userId,
      added_for: forUserId,
      description,
      created_at: new Date().toISOString(),
    },
  ]);

  if (txError) throw txError;

  // Update member balance
  const { data: member } = await supabase
    .from("wallet_members")
    .select("balance")
    .eq("wallet_id", walletId)
    .eq("user_id", forUserId)
    .single();

  await supabase
    .from("wallet_members")
    .update({ balance: member.balance + amount })
    .eq("wallet_id", walletId)
    .eq("user_id", forUserId);

  // Update wallet total balance
  const { data: wallet } = await supabase
    .from("wallets")
    .select("total_balance")
    .eq("id", walletId)
    .single();

  await supabase
    .from("wallets")
    .update({ total_balance: wallet.total_balance + amount })
    .eq("id", walletId);
};

export const addExpense = async (
  walletId,
  userId,
  amount,
  splitBetweenIds,
  description
) => {
  const splitAmount = amount / splitBetweenIds.length;

  // Create transaction
  const { error: txError } = await supabase.from("transactions").insert([
    {
      wallet_id: walletId,
      type: "expense",
      amount,
      added_by: userId,
      split_between: splitBetweenIds,
      description,
      created_at: new Date().toISOString(),
    },
  ]);

  if (txError) throw txError;

  // Update each member's balance
  for (const memberId of splitBetweenIds) {
    const { data: member } = await supabase
      .from("wallet_members")
      .select("balance")
      .eq("wallet_id", walletId)
      .eq("user_id", memberId)
      .single();

    await supabase
      .from("wallet_members")
      .update({ balance: member.balance - splitAmount })
      .eq("wallet_id", walletId)
      .eq("user_id", memberId);
  }

  // Update wallet total balance
  const { data: wallet } = await supabase
    .from("wallets")
    .select("total_balance")
    .eq("id", walletId)
    .single();

  await supabase
    .from("wallets")
    .update({ total_balance: wallet.total_balance - amount })
    .eq("id", walletId);
};

export const getWalletTransactions = async (walletId, limit = 5) => {
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("wallet_id", walletId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return data;
};
