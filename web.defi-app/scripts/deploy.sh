#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
wallet_path="${SOLANA_WALLET:-$HOME/.config/solana/id.json}"
if [ ! -f "$wallet_path" ]; then
  echo 'Локальный кошелёк не найден. Задайте SOLANA_WALLET абсолютным путём к существующему keypair.' >&2
  exit 1
fi
anchor build
cargo test --workspace --locked
cargo fmt --all -- --check
cargo clippy --workspace --all-targets --locked -- -D warnings
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
program_id="$(solana-keygen pubkey target/deploy/amm-keypair.json)"
node --input-type=module -e 'import fs from "node:fs"; const idl=JSON.parse(fs.readFileSync("app/src/amm.json")); if(idl.address!==process.argv[1]) throw new Error("Program keypair не совпадает с IDL. Для собственного деплоя выполните anchor keys sync и pnpm sync-idl.");' "$program_id"
solana program deploy --url devnet --keypair "$wallet_path" --program-id target/deploy/amm-keypair.json target/deploy/amm.so
solana program show "$program_id" --url devnet
