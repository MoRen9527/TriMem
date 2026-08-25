export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  display_name: string | null;
  avatar_url: string | null;
  identity_level: "user" | "community" | "opc" | "shareholder";
  created_at: string;
  updated_at: string;
}

export interface WalletBinding {
  id: number;
  user_id: number;
  chain_type: string;
  wallet_address: string;
  verified: boolean;
  verified_at: string | null;
}

export type UserResponse = Omit<User, "password_hash">;

export type ChainType = "ethereum" | "solana";
