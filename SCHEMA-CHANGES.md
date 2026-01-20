# Database Schema Changes

This document tracks all changes to the database schema for the LMS Quiz 2 Simple plugin.

---

## Version 1.1.0 - Drag & Drop Support

### New Tables

#### 1. `wp3a_lms_quiz2_draggable_objects`
Stores the draggable objects for drag & drop questions.

```sql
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
  CONSTRAINT `fk_q2_draggable_item` FOREIGN KEY (`item_id`) 
    REFERENCES `wp3a_lms_quiz2_items` (`item_id`) 
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Fields:**
- `draggable_id` - Primary key, unique identifier for each draggable object
- `item_id` - Foreign key to the item (question) this object belongs to
- `object_text` - The text displayed on the draggable object (max 255 characters)
- `correct_dropzone_id` - References the dropzone_id where this object should be placed
- `object_order` - Display order in the draggable objects pool (0-based)
- `created_at` - Timestamp when the object was created

**Purpose:** Each drag & drop question can have multiple draggable objects. This table stores each object's text and indicates which dropzone is the correct destination.

---

#### 2. `wp3a_lms_quiz2_dropzones`
Stores the dropzones (target areas) for drag & drop questions.

```sql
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
  CONSTRAINT `fk_q2_dropzone_item` FOREIGN KEY (`item_id`) 
    REFERENCES `wp3a_lms_quiz2_items` (`item_id`) 
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Fields:**
- `dropzone_id` - Primary key, unique identifier for each dropzone
- `item_id` - Foreign key to the item (question) this dropzone belongs to
- `zone_label` - The label displayed for this dropzone (max 255 characters)
- `allows_multiple` - Boolean: 1 = can hold multiple objects, 0 = only one object at a time
- `zone_order` - Display order of dropzones (0-based)
- `created_at` - Timestamp when the dropzone was created

**Purpose:** Each drag & drop question can have multiple dropzones. When `allows_multiple` is 0, placing a new object in the dropzone returns any existing object to the pool. Dropzones display objects in a responsive grid layout with multiple columns.

---

#### 3. `wp3a_lms_quiz2_dragdrop_config`
Stores configuration settings for drag & drop questions.

```sql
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
  CONSTRAINT `fk_q2_dragdrop_config_item` FOREIGN KEY (`item_id`) 
    REFERENCES `wp3a_lms_quiz2_items` (`item_id`) 
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Fields:**
- `config_id` - Primary key
- `item_id` - Foreign key to item (unique - one config per drag & drop item)
- `layout_type` - Either 'two-column' or 'top-bottom'
  - `two-column`: draggable objects on left, dropzones on right
  - `top-bottom`: draggable objects on top (in grid), dropzones on bottom
- `max_width` - Maximum width in pixels (default 1000px)
- `draggables_title` - Custom title for the draggable objects section (default 'Draggable Objects')
- `dropzones_title` - Custom title for the dropzones section (default 'Drop Zones')
- `created_at` - Timestamp when config was created
- `updated_at` - Timestamp when config was last modified

**Purpose:** Stores layout preferences and custom titles for each drag & drop question.

---

### Modified Tables

#### `wp3a_lms_quiz2_responses`
Added field to support drag & drop responses.

**New Field:**
```sql
`dragdrop_response_json` text COLLATE utf8mb4_unicode_ci DEFAULT NULL
```

**Purpose:** Stores the student's drag & drop answer as a JSON object mapping draggable_id to dropzone_id:
```json
{
  "1": 3,
  "2": 3,
  "3": 5,
  "4": 4
}
```
Where keys are `draggable_id` values and values are `dropzone_id` values. A value of `null` indicates the object is in the pool (not placed).

**Field Usage by Question Type:**
- `multiple_choice`: `selected_option_id` used, others NULL
- `mc-multi-select`: `selected_options_json` used, others NULL
- `text_entry`: `text_response` used, others NULL
- `dragdrop1`: `dragdrop_response_json` used, others NULL

---

### Updated Question Type Support

The `question_type` field in `wp3a_lms_quiz2_items` now supports:
- `multiple_choice` - Single selection radio buttons
- `mc-multi-select` - Multiple selection checkboxes
- `text_entry` - Text area for written responses
- `dragdrop1` - Drag & drop interactive questions

---

## Version 1.0.0 - Initial Schema

### Tables Created

1. **`wp3a_lms_quiz2_items`** - Quiz questions/items
2. **`wp3a_lms_quiz2_options`** - Multiple choice options
3. **`wp3a_lms_quiz2_testlets`** - Testlet groupings
4. **`wp3a_lms_quiz2_testlet_items`** - Many-to-many linking table
5. **`wp3a_lms_quiz2_responses`** - Student responses and attempts

### Key Features
- Foreign key constraints for referential integrity
- Cascade delete/update for maintaining relationships
- Indexes on frequently queried columns
- InnoDB engine with utf8mb4_unicode_ci collation
- Category fields (item_category, testlet_category) for reporting

---

## Migration Notes

### Upgrading from 1.0.0 to 1.1.0

**Option 1: Fresh Installation**
If you're starting fresh or don't have important data:
1. Drop all existing tables
2. Run the complete `lms_schema.sql` file

**Option 2: Add New Tables Only**
If you have existing data to preserve:

```sql
-- Add drag & drop tables (execute in order)

-- 1. Create draggable objects table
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
  CONSTRAINT `fk_q2_draggable_item` FOREIGN KEY (`item_id`) 
    REFERENCES `wp3a_lms_quiz2_items` (`item_id`) 
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Create dropzones table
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
  CONSTRAINT `fk_q2_dropzone_item` FOREIGN KEY (`item_id`) 
    REFERENCES `wp3a_lms_quiz2_items` (`item_id`) 
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Create drag & drop config table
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
  CONSTRAINT `fk_q2_dragdrop_config_item` FOREIGN KEY (`item_id`) 
    REFERENCES `wp3a_lms_quiz2_items` (`item_id`) 
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Add new field to responses table
ALTER TABLE `wp3a_lms_quiz2_responses` 
ADD COLUMN `dragdrop_response_json` text COLLATE utf8mb4_unicode_ci DEFAULT NULL 
AFTER `text_response`;
```

---

## Data Integrity

### Foreign Key Relationships

```
items (item_id)
  ├─> options (item_id) - CASCADE DELETE
  ├─> draggable_objects (item_id) - CASCADE DELETE
  ├─> dropzones (item_id) - CASCADE DELETE
  ├─> dragdrop_config (item_id) - CASCADE DELETE
  ├─> testlet_items (item_id) - CASCADE DELETE
  └─> responses (item_id) - CASCADE DELETE

testlets (testlet_id)
  └─> testlet_items (testlet_id) - CASCADE DELETE

options (option_id)
  └─> responses (selected_option_id) - SET NULL
```

**Note:** Deleting an item automatically cascades to delete all associated options, draggable objects, dropzones, config, and responses. This maintains referential integrity.

---

## Performance Considerations

### Indexes Added in 1.1.0

- `idx_item_id` on draggable_objects (item_id)
- `idx_item_order` on draggable_objects (item_id, object_order)
- `idx_item_id` on dropzones (item_id)
- `idx_item_order` on dropzones (item_id, zone_order)

These indexes optimize queries when loading drag & drop questions and ensure efficient ordering of objects and dropzones.

