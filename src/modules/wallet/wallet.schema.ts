import { z } from "zod";

const ETHEREUM_ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;
const SOLANA_ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export const bindWalletSchema = z.object({
  chain_type: z.enum(["ethereum", "solana"], { message: "chain_type 必须是 ethereum 或 solana" }),
  wallet_address: z.string().min(1).refine(
    (val) => {
      if (val.startsWith("0x")) return ETHEREUM_ADDRESS_RE.test(val);
      return SOLANA_ADDRESS_RE.test(val);
    },
    { message: "钱包地址格式无效" }
  ),
});

export type BindWalletInput = z.infer<typeof bindWalletSchema>;
