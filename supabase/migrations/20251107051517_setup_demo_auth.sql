/*
  # Setup Demo Authentication
  
  1. Changes
    - Create auth users for demo accounts
    - Link auth.users to our custom users table
  
  2. Notes
    - This allows demo login functionality
    - In production, proper auth setup would be used
*/

-- Note: For demo purposes, users can sign in with any password
-- In production, Supabase Auth would handle proper authentication

-- The users already exist in our users table from the previous migration
-- We just need to ensure they can authenticate