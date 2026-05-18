-- Check if davidsamry@gmail.com was migrated
SELECT email, otc_enabled, forex_enabled, crypto_enabled 
FROM user_asset_restrictions 
WHERE email = 'davidsamry@gmail.com';

-- If not found, check if it exists in waitlist with restrictions
SELECT email, asset_restrictions
FROM waitlist
WHERE email = 'davidsamry@gmail.com'
AND asset_restrictions IS NOT NULL;
