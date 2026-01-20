-- ============================================
-- Schema Changes for Multi-Entry Text Input Feature
-- ============================================
-- This file contains the database changes needed to support
-- multi-entry text input items (up to 4 entry boxes per item)
-- ============================================

-- Add column to items table to store multi-entry text configuration as JSON
ALTER TABLE `wp3a_lms_quiz2_items` 
ADD COLUMN `text_entry_config_json` text COLLATE utf8mb4_unicode_ci DEFAULT NULL
AFTER `question_description`;

-- ============================================
-- JSON Structure for text_entry_config_json:
-- ============================================
-- {
--   "entries": [
--     {
--       "prompt": "Part A: <strong>Describe</strong> the process...",  // HTML allowed
--       "position": "top",
--       "required": true
--     },
--     {
--       "prompt": "Part B: <em>Explain</em> why...",
--       "position": "top",
--       "required": false
--     },
--     {
--       "prompt": "Part C: Compare and contrast...",
--       "position": "left",
--       "required": true
--     }
--   ]
-- }

-- ============================================
-- Storage Format in responses.text_response:
-- ============================================
-- [Entry 1]
-- Student's response to part A here...
-- [Entry 2]
-- Student's response to part B here...
-- [Entry 3]
-- Student's response to part C here...

-- ============================================
-- Notes:
-- ============================================
-- 1. The text_entry_config field is only used for question_type = 'text_entry'
-- 2. If text_entry_config is NULL, the item behaves as a single text entry (backward compatible)
-- 3. Prompts can contain HTML formatting: <strong>, <em>, <u>, <br>, etc.
-- 4. Required validation happens on frontend before submission
-- 5. Empty optional entries are stored as empty strings between delimiters
-- 6. The [Entry N] delimiter format is compact and unlikely to appear in student text
-- 7. When parsing responses for reporting, split on regex pattern: /\[Entry \d+\]/

