#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV="$SCRIPT_DIR/../.env"

# shellcheck source=/dev/null
source "$ENV"

REDIRECT_URI="http://localhost:8080"
STATE=$(openssl rand -hex 16)

echo ""
echo "=== LinkedIn OAuth 2.0 Token Setup ==="
echo ""
echo "1. Open this URL in your browser:"
echo ""
echo "   https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${LINKEDIN_CLIENT_ID}&redirect_uri=${REDIRECT_URI}&state=${STATE}&scope=w_member_social+openid+profile+email"
echo ""
echo "2. Authorize the app."
echo "3. You'll be redirected to a URL like:"
echo "   ${REDIRECT_URI}/?code=ABC123...&state=..."
echo "   Paste the ENTIRE redirected URL below."
echo ""
read -rp "   Paste URL: " CALLBACK_URL

CODE=$(echo "$CALLBACK_URL" | sed -n 's/.*[?&]code=\([^&]*\).*/\1/p')
if [ -z "$CODE" ]; then
  CODE="$CALLBACK_URL"
fi

echo ""
echo "   Exchanging code for access token..."

RESP=$(curl -s -X POST "https://www.linkedin.com/oauth/v2/accessToken" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code&code=${CODE}&redirect_uri=${REDIRECT_URI}&client_id=${LINKEDIN_CLIENT_ID}&client_secret=${LINKEDIN_CLIENT_SECRET}")

ACCESS_TOKEN=$(echo "$RESP" | sed -n 's/.*"access_token"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')

if [ -z "$ACCESS_TOKEN" ]; then
  echo "❌ Failed to get token. Response:"
  echo "$RESP"
  exit 1
fi

echo "   ✅ Token obtained!"

echo ""
echo "   Fetching LinkedIn profile..."

PROFILE_RESP=$(curl -s -H "Authorization: Bearer ${ACCESS_TOKEN}" "https://api.linkedin.com/v2/userinfo")
SUB=$(echo "$PROFILE_RESP" | sed -n 's/.*"sub"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
NAME=$(echo "$PROFILE_RESP" | sed -n 's/.*"name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')

if [ -z "$SUB" ]; then
  echo "❌ Failed to get profile. Response:"
  echo "$PROFILE_RESP"
  exit 1
fi

USER_URN="urn:li:person:${SUB}"
echo "   Name: $NAME"
echo "   URN:  $USER_URN"

# Update .env
if [[ "$OSTYPE" == "darwin"* ]]; then
  sed -i '' "s|^LINKEDIN_ACCESS_TOKEN=.*|LINKEDIN_ACCESS_TOKEN=${ACCESS_TOKEN}|" "$ENV"
  sed -i '' "s|^LINKEDIN_USER_URN=.*|LINKEDIN_USER_URN=${USER_URN}|" "$ENV"
else
  sed -i "s|^LINKEDIN_ACCESS_TOKEN=.*|LINKEDIN_ACCESS_TOKEN=${ACCESS_TOKEN}|" "$ENV"
  sed -i "s|^LINKEDIN_USER_URN=.*|LINKEDIN_USER_URN=${USER_URN}|" "$ENV"
fi

echo ""
echo "✅ Credentials saved to .env"
echo ""
