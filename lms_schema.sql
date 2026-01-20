-- Quiz Database Schema for WordPress Integration
-- Database prefix: wp3a_
-- Table prefix: lms_quiz2_

-- ============================================
-- Table: Items/Questions
-- ============================================
CREATE TABLE IF NOT EXISTS `wp3a_lms_quiz2_items` (
  `item_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `question_text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `question_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'multiple_choice',
  `question_description` char(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `text_entry_config` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `item_category` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `points` int(11) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  PRIMARY KEY (`item_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_item_category` (`item_category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================
-- Table: Multiple Choice Options
-- ============================================
CREATE TABLE IF NOT EXISTS `wp3a_lms_quiz2_options` (
  `option_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `item_id` bigint(20) UNSIGNED NOT NULL,
  `option_text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_correct` tinyint(1) NOT NULL DEFAULT 0,
  `option_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`option_id`),
  KEY `idx_is_correct` (`is_correct`),
  KEY `idx_item_order` (`item_id`, `option_order`),
  CONSTRAINT `fk_q2_options_item` FOREIGN KEY (`item_id`) REFERENCES `wp3a_lms_quiz2_items` (`item_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: Testlets (Groups of Items)
-- ============================================
CREATE TABLE IF NOT EXISTS `wp3a_lms_quiz2_testlets` (
  `testlet_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `testlet_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `testlet_description` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `testlet_category` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  PRIMARY KEY (`testlet_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_testlet_category` (`testlet_category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: Testlet Items (Many-to-Many Relationship)
-- ============================================
CREATE TABLE IF NOT EXISTS `wp3a_lms_quiz2_testlet_items` (
  `testlet_item_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `testlet_id` bigint(20) UNSIGNED NOT NULL,
  `item_id` bigint(20) UNSIGNED NOT NULL,
  `item_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`testlet_item_id`),
  UNIQUE KEY `unique_testlet_item` (`testlet_id`, `item_id`),
  KEY `idx_testlet_order` (`testlet_id`, `item_order`),
  KEY `idx_item_id` (`item_id`),
  CONSTRAINT `fk_q2_testlet_items_testlet` FOREIGN KEY (`testlet_id`) REFERENCES `wp3a_lms_quiz2_testlets` (`testlet_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_q2_testlet_items_item` FOREIGN KEY (`item_id`) REFERENCES `wp3a_lms_quiz2_items` (`item_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: Drag & Drop - Draggable Objects
-- ============================================
CREATE TABLE IF NOT EXISTS `wp3a_lms_quiz2_draggable_objects` (
  `draggable_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `item_id` bigint(20) UNSIGNED NOT NULL,
  `object_text` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correct_dropzone_id` bigint(20) UNSIGNED NOT NULL,
  `object_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`draggable_id`),
  KEY `idx_item_id` (`item_id`),
  KEY `idx_item_order` (`item_id`, `object_order`),
  CONSTRAINT `fk_q2_draggable_item` FOREIGN KEY (`item_id`) REFERENCES `wp3a_lms_quiz2_items` (`item_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: Drag & Drop - Dropzones
-- ============================================
CREATE TABLE IF NOT EXISTS `wp3a_lms_quiz2_dropzones` (
  `dropzone_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `item_id` bigint(20) UNSIGNED NOT NULL,
  `zone_label` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `allows_multiple` tinyint(1) NOT NULL DEFAULT 1,
  `zone_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`dropzone_id`),
  KEY `idx_item_id` (`item_id`),
  KEY `idx_item_order` (`item_id`, `zone_order`),
  CONSTRAINT `fk_q2_dropzone_item` FOREIGN KEY (`item_id`) REFERENCES `wp3a_lms_quiz2_items` (`item_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: Drag & Drop - Configuration
-- ============================================
CREATE TABLE IF NOT EXISTS `wp3a_lms_quiz2_dragdrop_config` (
  `config_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `item_id` bigint(20) UNSIGNED NOT NULL,
  `layout_type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'two-column',
  `max_width` int(11) NOT NULL DEFAULT 1000,
  `draggables_title` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Draggable Objects',
  `dropzones_title` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Drop Zones',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`config_id`),
  UNIQUE KEY `unique_item_config` (`item_id`),
  CONSTRAINT `fk_q2_dragdrop_config_item` FOREIGN KEY (`item_id`) REFERENCES `wp3a_lms_quiz2_items` (`item_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: Student Responses
-- ============================================
CREATE TABLE IF NOT EXISTS `wp3a_lms_quiz2_responses` (
  `response_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `item_id` bigint(20) UNSIGNED NOT NULL,
  `selected_option_id` bigint(20) UNSIGNED DEFAULT NULL,
  `selected_options_json` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `text_response` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dragdrop_response_json` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `item_category` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `testlet_category` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `attempt_number` int(11) NOT NULL DEFAULT 1,
  `points_earned` int(11) NOT NULL DEFAULT 0,
  `is_correct` tinyint(1) NOT NULL DEFAULT 0,
  `responded_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`response_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_item_id` (`item_id`),
  KEY `idx_user_item` (`user_id`, `item_id`),
  KEY `idx_responded_at` (`responded_at`),
  KEY `idx_selected_option` (`selected_option_id`),
  KEY `idx_user_item_attempt` (`user_id`, `item_id`, `attempt_number`),
  KEY `idx_item_category` (`item_category`),
  KEY `idx_testlet_category` (`testlet_category`),
  CONSTRAINT `fk_q2_responses_item` FOREIGN KEY (`item_id`) REFERENCES `wp3a_lms_quiz2_items` (`item_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_q2_responses_option` FOREIGN KEY (`selected_option_id`) REFERENCES `wp3a_lms_quiz2_options` (`option_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Indexes for Performance Optimization
-- ============================================

-- Additional composite index for reporting queries
ALTER TABLE `wp3a_lms_quiz2_responses` ADD INDEX `idx_user_correct` (`user_id`, `is_correct`, `points_earned`);

-- ============================================
-- Sample Data (Optional - Remove if not needed)
-- ============================================

-- Sample Question 1
INSERT INTO `wp3a_lms_quiz2_items` (`question_text`, `item_category`, `question_description`, `points`) VALUES 
('What is the capital of France?', 'GEO001', 'The capital of France is Paris.', 1);

SET @item1_id = LAST_INSERT_ID();

INSERT INTO `wp3a_lms_quiz2_options` (`item_id`, `option_text`, `is_correct`, `option_order`) VALUES 
(@item1_id, 'London', 0, 1),
(@item1_id, 'Paris', 1, 2),
(@item1_id, 'Berlin', 0, 3),
(@item1_id, 'Madrid', 0, 4);

-- Sample Question 2
INSERT INTO `wp3a_lms_quiz2_items` (`question_text`, `item_category`, `question_description`, `points`) VALUES 
('Which planet is known as the Red Planet?', 'SCI001', 'The planet Mars is known as the Red Planet.', 1);

SET @item2_id = LAST_INSERT_ID();

INSERT INTO `wp3a_lms_quiz2_options` (`item_id`, `option_text`, `is_correct`, `option_order`) VALUES 
(@item2_id, 'Venus', 0, 1),
(@item2_id, 'Mars', 1, 2),
(@item2_id, 'Jupiter', 0, 3),
(@item2_id, 'Saturn', 0, 4);

-- Sample Testlet 1
INSERT INTO `wp3a_lms_quiz2_testlets` (`testlet_name`, `testlet_description`, `testlet_category`) VALUES 
('Geography & Science Quiz', 'A small quiz about geography and science topics', 'QUIZ001');

SET @testlet1_id = LAST_INSERT_ID();

-- Sample Question 3 (Text Entry - Single Entry)
INSERT INTO `wp3a_lms_quiz2_items` (`question_text`, `item_category`, `question_type`, `question_description`, `points`, `status`) VALUES 
('Please reflect on Process vs Outcome.', 'REF001', 'text_entry', 'Reflect on Process vs Outcome.', 0, 'active');
SET @item3_id = LAST_INSERT_ID();

-- Sample Question 3b (Text Entry - Multi-Entry with prompts and positioning)
INSERT INTO `wp3a_lms_quiz2_items` (`question_text`, `item_category`, `question_type`, `question_description`, `points`, `status`, `text_entry_config`) VALUES 
('Personal Development Reflection', 'REF002', 'text_entry', 'Multi-entry reflection questions', 0, 'active', 
'{
  "entries": [
    {
      "prompt": "<strong>What are your strengths?</strong> (Required)",
      "position": "top",
      "required": true
    },
    {
      "prompt": "<em>What areas would you like to improve?</em>",
      "position": "top",
      "required": false
    },
    {
      "prompt": "<u>Your goals:</u>",
      "position": "left",
      "required": true
    },
    {
      "prompt": "Additional comments:",
      "position": "left",
      "required": false
    }
  ]
}');
SET @item3b_id = LAST_INSERT_ID();

-- Sample Question 4 (Multiple Choice - Multiple Selection)
INSERT INTO `wp3a_lms_quiz2_items` (`question_text`, `item_category`, `question_type`, `question_description`, `points`, `status`) VALUES 
('Which of the following are programming languages? (Select all that apply)', 'PROG001', 'mc-multi-select', 'Programming languages are used to create software and applications.', 1, 'active');
SET @item4_id = LAST_INSERT_ID();

INSERT INTO `wp3a_lms_quiz2_options` (`item_id`, `option_text`, `is_correct`, `option_order`) VALUES 
(@item4_id, 'Python', 1, 1),
(@item4_id, 'HTML', 0, 2),
(@item4_id, 'JavaScript', 1, 3),
(@item4_id, 'CSS', 0, 4),
(@item4_id, 'Java', 1, 5),
(@item4_id, 'SQL', 1, 6);

-- Link items to testlet
INSERT INTO `wp3a_lms_quiz2_testlet_items` (`testlet_id`, `item_id`, `item_order`) VALUES 
(@testlet1_id, @item1_id, 1),
(@testlet1_id, @item2_id, 2),
(@testlet1_id, @item3_id, 3),
(@testlet1_id, @item3b_id, 4),
(@testlet1_id, @item4_id, 5);

-- Sample Question 5 (Drag & Drop - Animals and Legs - 2-column layout)
INSERT INTO `wp3a_lms_quiz2_items` (`question_text`, `item_category`, `question_type`, `question_description`, `points`, `status`) VALUES 
('Drag each animal to the correct category based on the number of legs it has.', 'DD001', 'dragdrop1', 'Animals categorized by number of legs', 1, 'active');
SET @item5_id = LAST_INSERT_ID();

-- Insert drag & drop configuration for 2-column layout
INSERT INTO `wp3a_lms_quiz2_dragdrop_config` (`item_id`, `layout_type`, `max_width`, `draggables_title`, `dropzones_title`) VALUES 
(@item5_id, 'two-column', 1000, 'Animals', 'Categories');

-- Insert dropzones for animal question
INSERT INTO `wp3a_lms_quiz2_dropzones` (`item_id`, `zone_label`, `allows_multiple`, `zone_order`) VALUES 
(@item5_id, 'Has 4 legs', 1, 1),
(@item5_id, 'Has 2 legs', 1, 2),
(@item5_id, 'Has 0 legs', 1, 3);

SET @dropzone_4legs = (SELECT dropzone_id FROM `wp3a_lms_quiz2_dropzones` WHERE item_id = @item5_id AND zone_label = 'Has 4 legs');
SET @dropzone_2legs = (SELECT dropzone_id FROM `wp3a_lms_quiz2_dropzones` WHERE item_id = @item5_id AND zone_label = 'Has 2 legs');
SET @dropzone_0legs = (SELECT dropzone_id FROM `wp3a_lms_quiz2_dropzones` WHERE item_id = @item5_id AND zone_label = 'Has 0 legs');

-- Insert draggable objects for animal question
INSERT INTO `wp3a_lms_quiz2_draggable_objects` (`item_id`, `object_text`, `correct_dropzone_id`, `object_order`) VALUES 
(@item5_id, 'Dog', @dropzone_4legs, 1),
(@item5_id, 'Cat', @dropzone_4legs, 2),
(@item5_id, 'Fish', @dropzone_0legs, 3),
(@item5_id, 'Bird', @dropzone_2legs, 4);

-- Sample Question 6 (Drag & Drop - Emotions - top/bottom layout)
INSERT INTO `wp3a_lms_quiz2_items` (`question_text`, `item_category`, `question_type`, `question_description`, `points`, `status`) VALUES 
('Drag each emotion to the correct category.', 'DD002', 'dragdrop1', 'Emotions categorized by positive or negative', 1, 'active');
SET @item6_id = LAST_INSERT_ID();

-- Insert drag & drop configuration for top/bottom layout
INSERT INTO `wp3a_lms_quiz2_dragdrop_config` (`item_id`, `layout_type`, `max_width`, `draggables_title`, `dropzones_title`) VALUES 
(@item6_id, 'top-bottom', 1000, 'Emotions', 'Categories');

-- Insert dropzones for emotion question
INSERT INTO `wp3a_lms_quiz2_dropzones` (`item_id`, `zone_label`, `allows_multiple`, `zone_order`) VALUES 
(@item6_id, 'Positive emotions', 1, 1),
(@item6_id, 'Negative emotions', 1, 2);

SET @dropzone_positive = (SELECT dropzone_id FROM `wp3a_lms_quiz2_dropzones` WHERE item_id = @item6_id AND zone_label = 'Positive emotions');
SET @dropzone_negative = (SELECT dropzone_id FROM `wp3a_lms_quiz2_dropzones` WHERE item_id = @item6_id AND zone_label = 'Negative emotions');

-- Insert draggable objects for emotion question
INSERT INTO `wp3a_lms_quiz2_draggable_objects` (`item_id`, `object_text`, `correct_dropzone_id`, `object_order`) VALUES 
(@item6_id, 'Sad', @dropzone_negative, 1),
(@item6_id, 'Happy', @dropzone_positive, 2),
(@item6_id, 'Laughing', @dropzone_positive, 3),
(@item6_id, 'Angry', @dropzone_negative, 4),
(@item6_id, 'Crying', @dropzone_negative, 5),
(@item6_id, 'Elated', @dropzone_positive, 6);

-- ============================================
-- Notes:
-- ============================================
-- 1. The user_id in responses table references WordPress users table (wp3a_users)
-- 2. Foreign key for user_id is NOT created to avoid cross-database constraints
-- 3. Points are scored as 1 for correct, 0 for incorrect
-- 4. Use CASCADE on item/option deletes to maintain referential integrity
-- 5. All tables use InnoDB engine with utf8mb4_unicode_ci collation
-- 6. bigint(20) and int(11) are used as specified
-- 7. Indexes are created on frequently queried columns for performance
-- 8. Testlets are groups of items that students can navigate through
-- 9. Items can belong to 0 or more testlets (many-to-many relationship)
-- 10. item_order determines the sequence of items within a testlet
-- 11. question_type can be 'multiple_choice', 'text_entry', 'mc-multi-select', or 'dragdrop1'
-- 12. For text_entry items: text_response stores the user's text, selected_option_id is NULL
-- 13. For multiple_choice items: selected_option_id references option_id, text_response is NULL
-- 14. For mc-multi-select items: selected_options_json stores array of option_ids as JSON, selected_option_id is NULL
-- 15. For dragdrop1 items: dragdrop_response_json stores mapping of draggable_id to dropzone_id as JSON
-- 16. mc-multi-select scoring: 1 point if ALL correct options selected AND no incorrect options selected; 0 points otherwise
-- 17. dragdrop1 scoring: 1 point if ALL draggable objects are placed in their correct dropzones; 0 points otherwise
-- 18. item_category: varchar(20) unique identifier entered by item creator for categorization/reporting
-- 19. testlet_category: varchar(20) unique identifier entered by testlet creator for categorization/reporting
-- 20. In responses table: item_category is copied from items, testlet_category is copied from testlets (NULL if not part of testlet)
-- 21. Category fields in responses enable efficient filtering and reporting without joins
-- 22. question_description: char(100) optional field for a brief description or metadata about the question
-- 23. Drag & Drop Configuration:
--     - layout_type: 'two-column' (objects left, dropzones right) or 'top-bottom' (objects top, dropzones bottom)
--     - max_width: maximum width in pixels (default 1000px)
--     - allows_multiple: tinyint(1) - whether dropzone can hold multiple objects (1) or just one (0)
-- 24. Draggable Objects:
--     - object_text: the text/label displayed for the draggable object
--     - correct_dropzone_id: references the dropzone_id where this object should be placed
--     - object_order: display order in the draggable pool
-- 25. Dropzones:
--     - zone_label: the text/label displayed for the dropzone
--     - allows_multiple: if 0, placing new object removes existing object back to pool
--     - zone_order: display order of dropzones
-- 26. Drag & Drop Response JSON format: {"draggable_id": dropzone_id, ...} or {"draggable_id": null, ...} for objects in pool
-- 27. Mobile/Touch Support: drag & drop uses pointer events for compatibility with desktop, iOS, and Android devices
-- 28. text_entry_config: JSON field for multi-entry text configuration
--     Format: {"entries": [{"prompt": "HTML prompt text", "position": "top|left", "required": true|false}, ...]}
--     - Up to 4 entries per text_entry item
--     - prompt: HTML-formatted prompt text (supports bold, italics, underline, font size, etc.)
--     - position: "top" (prompt above box) or "left" (prompt to left of box)
--     - required: boolean indicating if entry is required for submission
--     - When user submits, all text entries are combined in text_response field with [Entry 1], [Entry 2], etc. prefixes

