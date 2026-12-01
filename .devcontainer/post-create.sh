
#!/usr/bin/env bash

set -euo pipefail

echo "🚀 Preparando ferramentas de segurança..."

# Garante que os executáveis instalados pelo pip
# estejam disponíveis durante a configuração.
export PATH="$HOME/.local/bin:$PATH"

# Verifica as ferramentas necessárias para instalação.
if ! command -v python3 >/dev/null 2>&1; then
  echo "❌ Python 3 não encontrado."
  exit 1
fi

if ! command -v curl >/dev/null 2>&1; then
  echo "❌ curl não encontrado."
  exit 1
fi

# Instala ou atualiza o GitGuardian CLI.
echo "🔐 Instalando GitGuardian CLI..."

python3 -m pip install --user --upgrade ggshield

# Identifica a arquitetura do ambiente.
ARCH=$(uname -m)

case "$ARCH" in
  x86_64)
    ARCH="x64"
    ;;
  aarch64|arm64)
    ARCH="arm64"
    ;;
  *)
    echo "❌ Arquitetura não suportada: $ARCH"
    exit 1
    ;;
esac

# Obtém a versão mais recente do Gitleaks.
echo "🔍 Obtendo versão do Gitleaks..."

VERSION=$(
  curl -fsSL \
    https://api.github.com/repos/gitleaks/gitleaks/releases/latest |
    python3 -c \
      'import json, sys; print(json.load(sys.stdin)["tag_name"].lstrip("v"))'
)

# Prepara diretório temporário.
TEMP_DIR=$(mktemp -d)

trap 'rm -rf "$TEMP_DIR"' EXIT

# Baixa e instala o Gitleaks.
echo "📦 Instalando Gitleaks v${VERSION}..."

curl -fsSL \
  "https://github.com/gitleaks/gitleaks/releases/download/v${VERSION}/gitleaks_${VERSION}_linux_${ARCH}.tar.gz" \
  -o "$TEMP_DIR/gitleaks.tar.gz"

tar -xzf "$TEMP_DIR/gitleaks.tar.gz" \
  -C "$TEMP_DIR" gitleaks

mkdir -p "$HOME/.local/bin"

install -m 755 \
  "$TEMP_DIR/gitleaks" \
  "$HOME/.local/bin/gitleaks"

# Verifica as instalações.
echo ""
echo "✅ Ferramentas instaladas:"
ggshield --version
gitleaks version

echo ""
echo "🔐 Verificando disponibilidade da chave GitGuardian..."

if [ -n "${GITGUARDIAN_API_KEY:-}" ]; then
  echo "✅ GITGUARDIAN_API_KEY encontrada."
else
  echo "⚠️ GITGUARDIAN_API_KEY não encontrada."
  echo "Confira os Codespaces Secrets do GitHub."
fi

echo ""
echo "🎉 Ambiente preparado com sucesso!"
