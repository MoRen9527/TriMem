import { db } from "../../db/knex";
import { WalletBinding } from "../../types";
import { BindWalletInput } from "./wallet.schema";

export async function bindWallet(userId: number, input: BindWalletInput): Promise<WalletBinding> {
  // 检查是否已绑定相同地址
  const existing = await db("wallet_bindings")
    .where({ user_id: userId, chain_type: input.chain_type, wallet_address: input.wallet_address })
    .first();

  if (existing) {
    throw Object.assign(new Error("该钱包地址已绑定"), { statusCode: 409, code: "WALLET_ALREADY_BOUND" });
  }

  const [id] = await db("wallet_bindings").insert({
    user_id: userId,
    chain_type: input.chain_type,
    wallet_address: input.wallet_address,
    verified: false,
  });

  const binding = await db("wallet_bindings").where({ id }).first();
  // SQLite stores booleans as 0/1, normalize
  binding.verified = Boolean(binding.verified);
  return binding;
}

export async function getWallets(userId: number): Promise<WalletBinding[]> {
  const bindings = await db("wallet_bindings").where({ user_id: userId });
  return bindings.map((b: any) => ({ ...b, verified: Boolean(b.verified) }));
}
