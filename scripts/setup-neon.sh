#!/usr/bin/env bash
set -euo pipefail

# NEXUSPLAY Neon environment bootstrap.
# Uses the Neon endpoint details supplied by the project owner.
POOLER_HOST='ep-spring-pond-bmbmk8wc-pooler.c-18.us-east-1.aws.neon.tech'
DIRECT_HOST='ep-spring-pond-bmbmk8wc.c-18.us-east-1.aws.neon.tech'
DB_NAME='neondb'
DB_USER='neondb_owner'

printf '\nNEXUSPLAY — إعداد اتصال Neon\n'
printf 'أدخل كلمة مرور قاعدة البيانات الجديدة من Neon.\n'
printf 'لا تستخدم كلمة المرور التي سبق إرسالها في ملف الإعدادات؛ غيّرها أولاً من Neon.\n\n'
read -r -s -p 'كلمة مرور Neon الجديدة: ' DB_PASSWORD
printf '\n'
if [[ -z "$DB_PASSWORD" ]]; then
  echo 'لم تدخل كلمة المرور. لم يتم إنشاء ملف .env.' >&2
  exit 1
fi

export DB_PASSWORD POOLER_HOST DIRECT_HOST DB_NAME DB_USER
node <<'NODE'
const fs = require('node:fs');
const crypto = require('node:crypto');
const enc = encodeURIComponent;
const password = process.env.DB_PASSWORD;
const user = process.env.DB_USER;
const db = process.env.DB_NAME;
const pooled = `postgresql://${enc(user)}:${enc(password)}@${process.env.POOLER_HOST}/${db}?sslmode=require&channel_binding=require`;
const direct = `postgresql://${enc(user)}:${enc(password)}@${process.env.DIRECT_HOST}/${db}?sslmode=require&channel_binding=require`;
const b64 = (n) => crypto.randomBytes(n).toString('base64');
const hex = (n) => crypto.randomBytes(n).toString('hex');
const env = [
  '# Generated locally by scripts/setup-neon.sh. DO NOT COMMIT.',
  `DATABASE_URL="${pooled}"`,
  `DIRECT_URL="${direct}"`,
  `AUTH_SECRET="${hex(48)}"`,
  'APP_BASE_URL="http://localhost:3000"',
  `BOOTSTRAP_ADMIN_SECRET="${hex(32)}"`,
  `KEY_ENCRYPTION_SECRET="${b64(32)}"`,
  'PAYPAL_ENV="sandbox"',
  'STRIPE_SECRET_KEY=""',
  'STRIPE_WEBHOOK_SECRET=""',
  'PAYPAL_CLIENT_ID=""',
  'PAYPAL_CLIENT_SECRET=""',
  'CLOUDINARY_CLOUD_NAME=""',
  'CLOUDINARY_API_KEY=""',
  'CLOUDINARY_API_SECRET=""',
  'S3_BUCKET=""',
  'S3_REGION=""',
  'S3_ACCESS_KEY_ID=""',
  'S3_SECRET_ACCESS_KEY=""',
  'SMTP_URL=""',
  ''
].join('\n');
fs.writeFileSync('.env', env, { mode: 0o600 });
console.log('تم إنشاء .env محلياً بصلاحيات خاصة.');
console.log('تم توليد AUTH_SECRET وBOOTSTRAP_ADMIN_SECRET وKEY_ENCRYPTION_SECRET تلقائياً.');
console.log('احتفظ بنسخة آمنة من KEY_ENCRYPTION_SECRET؛ فقدانه يمنع فك المفاتيح الرقمية المحفوظة.');
NODE
unset DB_PASSWORD
printf '\nاكتمل إعداد .env. لا ترفع هذا الملف إلى GitHub.\n'
