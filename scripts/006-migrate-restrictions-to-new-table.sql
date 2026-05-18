-- Migrate existing restrictions from waitlist table to user_asset_restrictions table
INSERT INTO user_asset_restrictions (email, otc_enabled, forex_enabled, crypto_enabled, created_at, updated_at)
SELECT 
  email,
  COALESCE((asset_restrictions->>'otc_enabled')::boolean, true),
  COALESCE((asset_restrictions->>'forex_enabled')::boolean, false),
  COALESCE((asset_restrictions->>'crypto_enabled')::boolean, false),
  NOW(),
  NOW()
FROM waitlist
WHERE asset_restrictions IS NOT NULL
AND email NOT IN (SELECT email FROM user_asset_restrictions)
ON CONFLICT (email) DO UPDATE SET
  otc_enabled = EXCLUDED.otc_enabled,
  forex_enabled = EXCLUDED.forex_enabled,
  crypto_enabled = EXCLUDED.crypto_enabled,
  updated_at = NOW();

-- Verify migration
SELECT COUNT(*) as total_restrictions FROM user_asset_restrictions;
SELECT email, otc_enabled, forex_enabled, crypto_enabled FROM user_asset_restrictions ORDER BY updated_at DESC;
