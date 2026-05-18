-- Insert davidsamry@gmail.com into user_asset_restrictions with OTC only (forex and crypto disabled)
INSERT INTO user_asset_restrictions (email, otc_enabled, forex_enabled, crypto_enabled)
VALUES ('davidsamry@gmail.com', true, false, false)
ON CONFLICT (email) DO UPDATE SET
  otc_enabled = true,
  forex_enabled = false,
  crypto_enabled = false,
  updated_at = NOW();

-- Verify the insertion
SELECT email, otc_enabled, forex_enabled, crypto_enabled, created_at, updated_at
FROM user_asset_restrictions
WHERE email = 'davidsamry@gmail.com';
