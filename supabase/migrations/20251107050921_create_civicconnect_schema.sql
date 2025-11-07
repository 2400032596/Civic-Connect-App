/*
  # CivicConnect Platform Database Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `full_name` (text)
      - `role` (text) - citizen, politician, moderator, admin
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `issues`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `title` (text)
      - `description` (text)
      - `category` (text)
      - `location` (text)
      - `status` (text) - submitted, under_review, in_progress, resolved
      - `is_approved` (boolean) - moderation flag
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `responses`
      - `id` (uuid, primary key)
      - `issue_id` (uuid, foreign key to issues)
      - `politician_id` (uuid, foreign key to users)
      - `content` (text)
      - `is_public` (boolean)
      - `is_approved` (boolean) - moderation flag
      - `created_at` (timestamptz)
    
    - `announcements`
      - `id` (uuid, primary key)
      - `politician_id` (uuid, foreign key to users)
      - `title` (text)
      - `content` (text)
      - `is_approved` (boolean) - moderation flag
      - `created_at` (timestamptz)
    
    - `moderation_actions`
      - `id` (uuid, primary key)
      - `moderator_id` (uuid, foreign key to users)
      - `content_type` (text) - issue, response, announcement
      - `content_id` (uuid)
      - `action` (text) - approved, rejected, warning
      - `reason` (text)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for role-based access control
    - Citizens can create issues and view public content
    - Politicians can view issues and create responses
    - Moderators can manage all content
    - Admins have full access
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('citizen', 'politician', 'moderator', 'admin')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create issues table
CREATE TABLE IF NOT EXISTS issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  location text NOT NULL,
  status text DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'in_progress', 'resolved')),
  is_approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create responses table
CREATE TABLE IF NOT EXISTS responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id uuid REFERENCES issues(id) ON DELETE CASCADE NOT NULL,
  politician_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  is_public boolean DEFAULT true,
  is_approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  politician_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  is_approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create moderation_actions table
CREATE TABLE IF NOT EXISTS moderation_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  moderator_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('issue', 'response', 'announcement')),
  content_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('approved', 'rejected', 'warning')),
  reason text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_actions ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage users"
  ON users FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Issues policies
CREATE POLICY "Anyone can view approved issues"
  ON issues FOR SELECT
  TO authenticated
  USING (is_approved = true OR user_id = auth.uid() OR 
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('politician', 'moderator', 'admin')
    )
  );

CREATE POLICY "Citizens can create issues"
  ON issues FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'citizen'
    )
  );

CREATE POLICY "Issue creators can update own issues"
  ON issues FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Politicians and moderators can update issues"
  ON issues FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('politician', 'moderator', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('politician', 'moderator', 'admin')
    )
  );

-- Responses policies
CREATE POLICY "View public approved responses or own related responses"
  ON responses FOR SELECT
  TO authenticated
  USING (
    (is_public = true AND is_approved = true) OR
    politician_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM issues
      WHERE issues.id = responses.issue_id
      AND issues.user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('moderator', 'admin')
    )
  );

CREATE POLICY "Politicians can create responses"
  ON responses FOR INSERT
  TO authenticated
  WITH CHECK (
    politician_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'politician'
    )
  );

CREATE POLICY "Moderators can update responses"
  ON responses FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('moderator', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('moderator', 'admin')
    )
  );

-- Announcements policies
CREATE POLICY "Anyone can view approved announcements"
  ON announcements FOR SELECT
  TO authenticated
  USING (
    is_approved = true OR
    politician_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('moderator', 'admin')
    )
  );

CREATE POLICY "Politicians can create announcements"
  ON announcements FOR INSERT
  TO authenticated
  WITH CHECK (
    politician_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'politician'
    )
  );

CREATE POLICY "Moderators can update announcements"
  ON announcements FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('moderator', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('moderator', 'admin')
    )
  );

-- Moderation actions policies
CREATE POLICY "Moderators and admins can view moderation actions"
  ON moderation_actions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('moderator', 'admin')
    )
  );

CREATE POLICY "Moderators can create moderation actions"
  ON moderation_actions FOR INSERT
  TO authenticated
  WITH CHECK (
    moderator_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('moderator', 'admin')
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_issues_user_id ON issues(user_id);
CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);
CREATE INDEX IF NOT EXISTS idx_issues_is_approved ON issues(is_approved);
CREATE INDEX IF NOT EXISTS idx_responses_issue_id ON responses(issue_id);
CREATE INDEX IF NOT EXISTS idx_responses_politician_id ON responses(politician_id);
CREATE INDEX IF NOT EXISTS idx_announcements_politician_id ON announcements(politician_id);
CREATE INDEX IF NOT EXISTS idx_moderation_actions_moderator_id ON moderation_actions(moderator_id);

-- Insert sample users for testing
INSERT INTO users (email, full_name, role) VALUES
  ('citizen@civicconnect.com', 'John Citizen', 'citizen'),
  ('politician@civicconnect.com', 'Mayor Smith', 'politician'),
  ('moderator@civicconnect.com', 'Sarah Moderator', 'moderator'),
  ('admin@civicconnect.com', 'Admin User', 'admin')
ON CONFLICT (email) DO NOTHING;