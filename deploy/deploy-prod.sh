#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${ROOT_DIR}/deploy/.env.prod"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "Missing ${ENV_FILE}"
  echo "Create it from deploy/.env.prod.example before deploying."
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "${ENV_FILE}"
set +a

required_vars=(
  PUBLIC_APP_URL
  MYSQL_DATABASE
  MYSQL_USER
  MYSQL_PASSWORD
  MYSQL_ROOT_PASSWORD
  SPRING_PROFILES_ACTIVE
  JWT_SECRET
  FRONTEND_URL
  CORS_ALLOWED_ORIGIN_PATTERNS
  APP_OTP_SMS_PROVIDER
)

for var_name in "${required_vars[@]}"; do
  if [[ -z "${!var_name:-}" ]]; then
    echo "Missing required env value: ${var_name}"
    exit 1
  fi
done

if [[ "${APP_OTP_SMS_PROVIDER}" == "TWILIO" ]]; then
  twilio_vars=(TWILIO_ACCOUNT_SID TWILIO_AUTH_TOKEN TWILIO_FROM_NUMBER)
  for var_name in "${twilio_vars[@]}"; do
    if [[ -z "${!var_name:-}" ]]; then
      echo "Missing required Twilio env value: ${var_name}"
      exit 1
    fi
  done
fi

if [[ "${APP_AUTH_GOOGLE_ENABLED:-false}" == "true" ]]; then
  if [[ -z "${GOOGLE_CLIENT_ID:-}" || -z "${GOOGLE_CLIENT_SECRET:-}" ]]; then
    echo "Google auth is enabled but GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET are missing."
    exit 1
  fi
fi

cd "${ROOT_DIR}"
docker compose --env-file "${ENV_FILE}" -f docker-compose.prod.yml up -d --build

echo "Deployment started."
echo "Open: ${PUBLIC_APP_URL:-http://server-ip}"
