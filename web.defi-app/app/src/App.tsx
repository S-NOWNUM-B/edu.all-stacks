import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDownUp,
  ArrowUpRight,
  Check,
  CircleAlert,
  LoaderCircle,
  Wallet,
  RefreshCw,
  X,
} from "lucide-react";
import { address, createNoopSigner, type Instruction } from "@solana/kit";
import type { WalletAccount } from "@wallet-standard/base";
import {
  ammInstruction,
  derivePool,
  ensureAccounts,
  explorer,
  loadPool,
  PROGRAM_ID,
  short,
  type PoolAddresses,
  type PoolSnapshot,
} from "./client";
import {
  connect,
  disconnect,
  sendWallet,
  wallets,
  watchAccount,
  watchWallets,
  type CompatibleWallet,
  type TxStatus,
} from "./wallet";
import {
  depositQuote,
  formatAmount,
  minimum,
