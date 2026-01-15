-- Migration script to add unit and tax columns to bill_items table
-- Run this script if you already have data in your database

USE general_store;

-- Add new columns to bill_items table ONLY
-- (products table already has unit and tax columns)
ALTER TABLE bill_items
ADD COLUMN unit VARCHAR(20) DEFAULT 'unit' AFTER quantity,
ADD COLUMN tax DECIMAL(5, 2) DEFAULT 0.00 AFTER rate;

-- Update existing bill_items with default values
UPDATE bill_items SET unit = 'unit', tax = 0.00 WHERE unit IS NULL OR tax IS NULL;

-- Verify the changes
SELECT * FROM bill_items LIMIT 10;
DESCRIBE bill_items;
