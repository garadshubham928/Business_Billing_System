-- Check existing columns in bill_items table
USE general_store;

-- First, let's see what columns already exist
DESCRIBE bill_items;

-- If you see 'unit' and 'tax' columns already exist, skip the ALTER TABLE
-- Otherwise, run this:

-- Check if columns exist before adding them
SET @col_exists = (SELECT COUNT(*) 
                   FROM INFORMATION_SCHEMA.COLUMNS 
                   WHERE TABLE_SCHEMA = 'general_store' 
                   AND TABLE_NAME = 'bill_items' 
                   AND COLUMN_NAME = 'unit');

-- Only add if it doesn't exist
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE bill_items ADD COLUMN unit VARCHAR(20) DEFAULT ''unit'' AFTER quantity',
    'SELECT ''Column unit already exists'' AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Check for tax column
SET @col_exists = (SELECT COUNT(*) 
                   FROM INFORMATION_SCHEMA.COLUMNS 
                   WHERE TABLE_SCHEMA = 'general_store' 
                   AND TABLE_NAME = 'bill_items' 
                   AND COLUMN_NAME = 'tax');

-- Only add if it doesn't exist
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE bill_items ADD COLUMN tax DECIMAL(5, 2) DEFAULT 0.00 AFTER rate',
    'SELECT ''Column tax already exists'' AS message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verify the final structure
DESCRIBE bill_items;
