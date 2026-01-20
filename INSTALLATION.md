# LMS Quiz 2 Simple - Installation Guide

## Overview

This guide walks you through installing the LMS Quiz 2 Simple plugin on your WordPress site. The plugin provides a quiz system with support for multiple question types including multiple choice, multiple selection, and text entry questions, organized into testlets.

---

## Prerequisites

Before installing, ensure you have:

- WordPress 5.0 or higher
- PHP 7.4 or higher
- MySQL 5.7 or higher (or MariaDB 10.2+)
- FTP/SFTP access or WordPress admin access
- Database backup (recommended before any installation)

---

## Installation Steps

### Step 1: Upload Plugin Files

**Option A: Via WordPress Admin (Recommended)**

1. Log in to your WordPress admin dashboard
2. Navigate to **Plugins → Add New**
3. Click **Upload Plugin** at the top of the page
4. Click **Choose File** and select the `lms-quiz2-simple.zip` file
5. Click **Install Now**
6. Click **Activate Plugin**

**Option B: Via FTP/SFTP**

1. Extract the plugin ZIP file to your computer
2. Connect to your server via FTP/SFTP
3. Navigate to `/wp-content/plugins/`
4. Upload the entire `Quiz2SIMPLE` folder
5. Go to WordPress admin → **Plugins**
6. Find "LMS Quiz 2 Simple" and click **Activate**

---

### Step 2: Create Database Tables

The plugin requires several database tables. You have two options:

**Option A: Import via phpMyAdmin (Recommended)**

1. Log in to your hosting control panel (cPanel, Plesk, etc.)
2. Open **phpMyAdmin**
3. Select your WordPress database from the left sidebar
4. Click the **SQL** tab at the top
5. Open the `lms_schema.sql` file in a text editor
6. Copy the entire contents
7. Paste into the SQL query box in phpMyAdmin
8. Click **Go** to execute
9. Verify that tables were created successfully

**Option B: Import via MySQL Command Line**

   ```bash
   mysql -u your_username -p your_database_name < lms_schema.sql
   ```

Replace `your_username` with your database username and `your_database_name` with your WordPress database name.

---

### Step 3: Verify Database Tables

After importing the schema, verify the following tables exist in your database:

- `wp3a_lms_quiz2_items` - Stores quiz questions/items
- `wp3a_lms_quiz2_options` - Stores multiple choice options
- `wp3a_lms_quiz2_draggable_objects` - Stores draggable objects for drag & drop questions
- `wp3a_lms_quiz2_dropzones` - Stores dropzones for drag & drop questions
- `wp3a_lms_quiz2_dragdrop_config` - Stores drag & drop configuration
- `wp3a_lms_quiz2_testlets` - Stores testlet groupings
- `wp3a_lms_quiz2_testlet_items` - Links items to testlets
- `wp3a_lms_quiz2_responses` - Stores student responses

**Note:** The prefix `wp3a_` is used in the schema. If your WordPress installation uses a different database prefix, you'll need to update:
1. The table prefix in `lms_schema.sql` before importing
2. The `$db_prefix` variable in `lms-quiz2-plugin.php` (line 20)

---

### Step 4: Configure Database Prefix (If Needed)

If your WordPress database uses a prefix other than `wp3a_`:

1. Open `lms-quiz2-plugin.php` in a text editor
2. Find line 20: `private $db_prefix = 'wp3a_';`
3. Change `wp3a_` to match your database prefix
4. Save the file
5. Re-upload to your server if necessary

To find your database prefix:
- Look in `wp-config.php` for the line: `$table_prefix = 'wp_';`
- Use that value (e.g., `wp_`, `wp1_`, `wpdb_`, etc.)

---

### Step 5: Test Sample Data (Optional)

The `lms_schema.sql` file includes sample data for testing:
- 2 multiple choice questions
- 1 text entry question  
- 1 multiple selection question
- 2 drag & drop questions (animals & legs, emotions)
- 1 testlet containing the first 4 questions

To test:

1. Create a new WordPress page or post
2. Add the shortcode: `[lms_quiz2 testlet_id="1"]` (for testlet)
3. Or try drag & drop: `[lms_quiz2 item_id="5"]` (animals, 2-column) or `[lms_quiz2 item_id="6"]` (emotions, top/bottom)
4. Publish and view the page
5. You should see the sample quiz with navigation between questions

---

## Shortcode Usage

### Display a Single Question

   ```
   [lms_quiz2 item_id="1"]
   ```

### Display a Testlet (Group of Questions)

   ```
   [lms_quiz2 testlet_id="1"]
   ```

### Specify User (Optional)

```
[lms_quiz2 testlet_id="1" user_id="5"]
```

If `user_id` is not specified, the plugin uses the currently logged-in user.

---

## Question Types

### 1. Multiple Choice (Single Selection)
- Students select one option from a list
- Instant feedback: ✓ Correct or ✗ Incorrect
- Retry button available on incorrect answers

### 2. Multiple Choice (Multiple Selection)
- Students select all correct options using checkboxes
- Scoring: 1 point only if ALL correct options selected and NO incorrect options
- Question type: `mc-multi-select`
- Retry keeps current selections

### 3. Text Entry
- Students type a response (up to 1000 characters)
- No scoring (0 points)
- Used for reflective questions
- Question type: `text_entry`

### 4. Drag & Drop
- Students drag objects from a pool to appropriate dropzones
- Supports two layouts: two-column (side-by-side) or top/bottom
- Configurable titles for draggable objects and dropzones sections
- Dropzones can accept single or multiple objects
- Dropzones display objects in responsive grid columns (multiple objects per row)
- Visual feedback with green borders for correct and red borders for incorrect placements
- Submit Answer button remains enabled - students can continue dragging and re-submit until correct
- When correct, dragging is disabled and submit button is disabled
- Question type: `dragdrop1`
- Responsive design works on desktop, tablets (iOS/Android), and phones
- Two-column layout remains side-by-side on tablets (up to 900px width)
- Touch-optimized for mobile devices

---

## Creating Quiz Content

### Adding Items to Database

**Via SQL:**

```sql
-- Multiple Choice Question
INSERT INTO `wp3a_lms_quiz2_items` (`question_text`, `question_description`, `item_category`, `question_type`, `points`) 
VALUES ('What is 2 + 2?', 'Basic addition question', 'MATH001', 'multiple_choice', 1);

SET @item_id = LAST_INSERT_ID();

INSERT INTO `wp3a_lms_quiz2_options` (`item_id`, `option_text`, `is_correct`, `option_order`) VALUES 
(@item_id, '3', 0, 1),
(@item_id, '4', 1, 2),
(@item_id, '5', 0, 3),
(@item_id, '22', 0, 4);
```

**Via phpMyAdmin:**

1. Select the `wp3a_lms_quiz2_items` table
2. Click **Insert** tab
3. Fill in the question details
4. Note the `item_id` assigned
5. Go to `wp3a_lms_quiz2_options` table
6. Add options for that `item_id`

### Creating a Testlet

```sql
INSERT INTO `wp3a_lms_quiz2_testlets` (`testlet_name`, `testlet_description`, `testlet_category`) 
VALUES ('Math Quiz', 'Basic arithmetic questions', 'MATH_BASIC');

SET @testlet_id = LAST_INSERT_ID();

INSERT INTO `wp3a_lms_quiz2_testlet_items` (`testlet_id`, `item_id`, `item_order`) VALUES 
(@testlet_id, 1, 1),
(@testlet_id, 2, 2),
(@testlet_id, 3, 3);
```

---

## Category Fields

The system includes category fields for reporting and organization:

### Item Category (`item_category`)
- varchar(20) field in `items` table
- Unique identifier entered by item creator
- Examples: `MATH001`, `GEO001`, `PROG001`
- Copied to responses table for easy filtering

### Testlet Category (`testlet_category`)
- varchar(20) field in `testlets` table  
- Unique identifier entered by testlet creator
- Examples: `QUIZ001`, `EXAM_MID`, `PRACTICE_A`
- Copied to responses table when item answered as part of testlet

### Usage in Reporting

Both categories are stored in the responses table to enable efficient queries:

```sql
-- Get all responses for a specific item category
SELECT * FROM wp3a_lms_quiz2_responses 
WHERE item_category = 'MATH001';

-- Get all responses for a specific testlet category
SELECT * FROM wp3a_lms_quiz2_responses 
WHERE testlet_category = 'QUIZ001';
```

---

## Troubleshooting

### Plugin Not Appearing After Activation
- Clear WordPress cache
- Check file permissions (folders: 755, files: 644)
- Verify all plugin files uploaded correctly

### Database Errors
- Verify database prefix matches in both schema and plugin file
- Check that MySQL user has CREATE TABLE privileges
- Ensure InnoDB engine is available

### Shortcode Not Working
- Verify the item_id or testlet_id exists in database
- Check that status is 'active' in database
- View page source to check for JavaScript errors

### Questions Not Displaying
- Check browser console for JavaScript errors
- Verify jQuery is loaded on the page
- Ensure no theme/plugin conflicts

### Responses Not Saving
- Check database user has INSERT privileges
- Verify responses table exists
- Check PHP error logs for detailed messages
- Ensure user is logged in (or user_id is specified)

### CSS Not Loading Properly
- Clear browser cache
- Check theme compatibility
- Verify CSS file path in plugin

---

## Database Schema Details

### Items Table Fields
- `item_id` - Primary key (auto-increment)
- `question_text` - The question content
- `question_type` - `multiple_choice`, `mc-multi-select`, `text_entry`, or `dragdrop1`
- `question_description` - char(100) optional description of the question
- `item_category` - varchar(20) category identifier
- `points` - Points awarded for correct answer
- `status` - `active` or `inactive`

### Options Table Fields
- `option_id` - Primary key
- `item_id` - Foreign key to items
- `option_text` - The option content
- `is_correct` - 1 for correct, 0 for incorrect
- `option_order` - Display sequence

### Responses Table Fields
- `response_id` - Primary key
- `user_id` - WordPress user ID
- `item_id` - Foreign key to items
- `selected_option_id` - For single selection (NULL for multi-select and drag & drop)
- `selected_options_json` - JSON array for multi-select (NULL for drag & drop)
- `text_response` - For text entry questions (NULL for drag & drop)
- `dragdrop_response_json` - JSON mapping of draggable_id to dropzone_id for drag & drop
- `item_category` - Copied from item for reporting
- `testlet_category` - Copied from testlet (NULL if standalone)
- `attempt_number` - Sequential attempt counter
- `points_earned` - Points for this attempt
- `is_correct` - 1 or 0
- `responded_at` - Timestamp
- `ip_address` - User's IP address

---

## Security Notes

- All AJAX requests are protected with WordPress nonces
- SQL queries use prepared statements (wpdb->prepare)
- User inputs are sanitized
- Foreign key constraints maintain data integrity
- IP addresses logged for audit trail

---

## Performance Optimization

The schema includes indexes on:
- User ID and Item ID for fast lookup
- Category fields for reporting queries
- Response timestamps for date range queries
- Combined indexes for common query patterns

---

## Uninstallation

To remove the plugin:

1. Deactivate the plugin in WordPress admin
2. Delete the plugin files
3. **Optional:** Remove database tables (WARNING: This deletes all quiz data)

   ```sql
   DROP TABLE IF EXISTS `wp3a_lms_quiz2_responses`;
   DROP TABLE IF EXISTS `wp3a_lms_quiz2_testlet_items`;
   DROP TABLE IF EXISTS `wp3a_lms_quiz2_testlets`;
   DROP TABLE IF EXISTS `wp3a_lms_quiz2_options`;
   DROP TABLE IF EXISTS `wp3a_lms_quiz2_draggable_objects`;
   DROP TABLE IF EXISTS `wp3a_lms_quiz2_dropzones`;
   DROP TABLE IF EXISTS `wp3a_lms_quiz2_dragdrop_config`;
   DROP TABLE IF EXISTS `wp3a_lms_quiz2_items`;
   ```

---

## Support & Documentation

For additional help:
- Review the sample data in `lms_schema.sql`
- Check the project README.md
- Examine browser console for JavaScript errors
- Review PHP error logs for backend issues

---

## Version Information

- Plugin Version: 1.0.0
- Minimum WordPress: 5.0
- Minimum PHP: 7.4
- Database Engine: InnoDB
- Character Set: utf8mb4_unicode_ci

---

## Changelog

### Version 1.1.0
- Added drag & drop question type (`dragdrop1`)
- Configurable layouts: two-column and top/bottom
- Configurable section titles for draggable objects and dropzones
- Visual feedback with colored borders
- Touch-optimized for mobile devices
- Responsive grid layout for draggable objects in top/bottom mode

### Version 1.0.0
- Initial release
- Multiple choice questions (single and multiple selection)
- Text entry questions
- Testlet support with navigation
- Category tracking for items and testlets
- Session-based response retention
- Retry functionality
- Responsive design for mobile devices
