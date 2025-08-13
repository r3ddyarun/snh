-- Migration: Create trees table
-- Created: 2024-01-01

CREATE TABLE IF NOT EXISTS trees (
    id SERIAL PRIMARY KEY,
    label VARCHAR(255) NOT NULL,
    parent_id INTEGER REFERENCES trees(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_trees_parent_id ON trees(parent_id);
CREATE INDEX IF NOT EXISTS idx_trees_created_at ON trees(created_at);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_trees_updated_at 
    BEFORE UPDATE ON trees 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert root node if table is empty
INSERT INTO trees (id, label, parent_id) 
VALUES (1, 'root', NULL) 
ON CONFLICT (id) DO NOTHING;
