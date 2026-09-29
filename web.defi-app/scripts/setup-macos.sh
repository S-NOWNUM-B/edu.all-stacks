#!/usr/bin/env bash
set -euo pipefail
if [ "$(uname -s)" != Darwin ]; then
  echo 'Этот скрипт предназначен для macOS.' >&2
  exit 1
fi
case "$(uname -m)" in
  arm64) tool_arch=aarch64 ;;
  x86_64) tool_arch=x86_64 ;;
  *) echo 'Архитектура не поддерживается.' >&2; exit 1 ;;
esac
tool_dir="$HOME/.local/share/fluxpool-toolchain"
mkdir -p "$tool_dir/bin"
if ! [ -x "$HOME/.cargo/bin/rustup" ]; then
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs -o "$tool_dir/rustup-init.sh"
  sh "$tool_dir/rustup-init.sh" -y --no-modify-path --default-toolchain 1.89.0
else
  "$HOME/.cargo/bin/rustup" toolchain install 1.89.0 --component rustfmt --component clippy
fi
curl --proto '=https' --tlsv1.2 -fL "https://github.com/otter-sec/anchor/releases/download/v1.1.2/anchor-1.1.2-${tool_arch}-apple-darwin" -o "$tool_dir/bin/anchor"
chmod +x "$tool_dir/bin/anchor"
curl --proto '=https' --tlsv1.2 -fL "https://github.com/anza-xyz/agave/releases/download/v3.1.10/solana-release-${tool_arch}-apple-darwin.tar.bz2" -o "$tool_dir/solana.tar.bz2"
tar -xjf "$tool_dir/solana.tar.bz2" -C "$tool_dir"
echo 'Готово. Добавьте пути для текущего терминала:'
echo 'export PATH="$HOME/.cargo/bin:$HOME/.local/share/fluxpool-toolchain/bin:$HOME/.local/share/fluxpool-toolchain/solana-release/bin:$PATH"'
