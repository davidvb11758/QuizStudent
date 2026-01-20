# LMS Quiz 2 Simple - WordPress Plugin

A simple, responsive multiple-choice quiz system for WordPress that integrates seamlessly with GeneratePress Premium and GenerateBlocks Pro version 2.3.

## Features

✅ **Simple Multiple Choice Quizzes** - Create quiz items with 2 or more answer options  
✅ **Automatic Scoring** - Responses are automatically scored (1 point correct, 0 points incorrect)  
✅ **Multiple Attempts** - Students can retry questions multiple times  
✅ **Attempt Tracking** - Each attempt is stored with attempt number and timestamp  
✅ **Responsive Design** - Works perfectly on desktop browsers, iOS and Android tablets/phones  
✅ **WordPress Integration** - Uses WordPress user IDs for student tracking  
✅ **Shortcode Support** - Easy to embed with customizable parameters  
✅ **AJAX-Powered** - Smooth, no-page-reload experience  

## Installation

### Step 1: Database Setup

1. Import the database schema into your WordPress database:
   ```sql
   mysql -u your_username -p your_database < lms_schema.sql
   ```
   
   Or use phpMyAdmin to import the `lms_schema.sql` file.

2. The schema will create three tables:
   - `wp3a_lms_quiz2_items` - Quiz questions
   - `wp3a_lms_quiz2_options` - Multiple choice options
   - `wp3a_lms_quiz2_responses` - Student responses and scores

### Step 2: Plugin Installation

1. Create a new folder in your WordPress plugins directory:
   ```
   /wp-content/plugins/lms-quiz2-simple/
   ```

2. Copy the following files to this folder:
   ```
   lms-quiz2-simple/
   ├── lms-quiz2-plugin.php
   ├── css/
   │   └── lms-quiz2.css
   └── js/
       └── lms-quiz2.js
   ```

3. Activate the plugin from WordPress Admin → Plugins

## Database Structure

### Tables Overview

- **Items Table** (`wp3a_lms_quiz2_items`)
  - Stores quiz questions/items
  - Fields: item_id, question_text, question_type, question_description, item_category, points, status, timestamps

- **Options Table** (`wp3a_lms_quiz2_options`)
  - Stores multiple choice options for each item
  - Fields: option_id, item_id, option_text, is_correct, option_order

- **Responses Table** (`wp3a_lms_quiz2_responses`)
  - Stores student responses and scores
  - Fields: response_id, user_id, item_id, selected_option_id, attempt_number, points_earned, is_correct, responded_at, ip_address

## Usage

### Creating Quiz Items

#### Method 1: Using SQL

```sql
-- Insert a quiz question
INSERT INTO `wp3a_lms_quiz2_items` (`question_text`, `question_description`, `points`) VALUES 
('What is the capital of France?', 'Geography question', 1);

SET @item_id = LAST_INSERT_ID();

-- Insert answer options
INSERT INTO `wp3a_lms_quiz2_options` (`item_id`, `option_text`, `is_correct`, `option_order`) VALUES 
(@item_id, 'London', 0, 1),
(@item_id, 'Paris', 1, 2),
(@item_id, 'Berlin', 0, 3),
(@item_id, 'Madrid', 0, 4);
```

#### Method 2: Using phpMyAdmin

1. Go to phpMyAdmin
2. Navigate to `wp3a_lms_quiz2_items` table
3. Click "Insert" and add your question
4. Note the `item_id` that was created
5. Navigate to `wp3a_lms_quiz2_options` table
6. Add multiple rows for each answer option, marking one as correct (`is_correct` = 1)

### Embedding Quiz with Shortcode

#### Basic Usage

```
[lms_quiz2 item_id="1"]
```

This will use the current logged-in user's ID automatically.

#### With Custom User ID

```
[lms_quiz2 user_id="5" item_id="1"]
```

#### Parameters

- `user_id` (optional) - WordPress user ID. Defaults to current logged-in user
- `item_id` (required) - The quiz item ID to display

### Using with GenerateBlocks Pro

1. Create a new GenerateBlocks Container
2. Add a Custom HTML block inside
3. Insert the shortcode:
   ```html
   [lms_quiz2 item_id="1"]
   ```

### Using with Page Builders

The shortcode can be used in:
- WordPress Block Editor (Gutenberg) - Use Shortcode block
- Classic Editor - Insert shortcode directly
- GeneratePress Elements
- Any page builder that supports WordPress shortcodes

## File Structure

```
lms-quiz2-simple/
│
├── lms-quiz2-plugin.php          # Main plugin file
│   ├── Shortcode handler
│   ├── AJAX endpoints
│   └── Database operations
│
├── css/
│   └── lms-quiz2.css             # Responsive styles
│       ├── Desktop styles
│       ├── Tablet styles (iPad, Android)
│       ├── Mobile styles (iOS, Android)
│       └── Touch device enhancements
│
├── js/
│   └── lms-quiz2.js              # Frontend JavaScript
│       ├── Quiz loading
│       ├── User interaction
│       ├── AJAX submission
│       └── Feedback display
│
└── lms_schema.sql                # Database schema
```

## How It Works

1. **Quiz Loading**: When a page with the shortcode loads, JavaScript makes an AJAX call to fetch the quiz question and options

2. **User Selection**: Student selects an answer option, which enables the submit button

3. **Answer Submission**: On submit, an AJAX call sends the selected answer to the server

4. **Scoring**: Server checks if answer is correct, calculates points, and stores in database

5. **Feedback**: User sees immediate feedback with correct/incorrect status and score

6. **Multiple Attempts**: User can try again, with each attempt stored separately with attempt number

## Responsive Design

The plugin is fully responsive and tested on:

- ✅ **Desktop Browsers**: Chrome, Firefox, Safari, Edge
- ✅ **iOS Devices**: iPhone, iPad (Safari, Chrome)
- ✅ **Android Devices**: Phones and Tablets (Chrome, Firefox)

### Breakpoints

- Desktop: > 1024px
- Tablet: 768px - 1024px
- Mobile: < 768px
- Small Mobile: < 375px

## Database Configuration

### Current Settings

- Database prefix: `wp3a_`
- Table prefix: `lms_quiz2_`
- Engine: InnoDB
- Charset: utf8mb4
- Collation: utf8mb4_unicode_ci
- ID fields: bigint(20)
- Integer fields: int(11)

### To Change Database Prefix

Edit `lms-quiz2-plugin.php`:

```php
private $db_prefix = 'wp3a_';        // Change this
private $table_prefix = 'lms_quiz2_'; // And/or this
```

Then update the SQL schema file accordingly.

## Security Features

- ✅ WordPress nonce verification on all AJAX requests
- ✅ Input sanitization and validation
- ✅ Prepared SQL statements to prevent injection
- ✅ User capability checks (can be extended)
- ✅ IP address logging for audit trail

## Customization

### Styling

Edit `css/lms-quiz2.css` to customize:
- Colors and branding
- Fonts and typography
- Spacing and layout
- Button styles
- Feedback messages

### Functionality

Edit `lms-quiz2-plugin.php` to:
- Add user capability checks
- Modify scoring logic
- Add email notifications
- Integrate with LMS plugins
- Add quiz time limits

### JavaScript Behavior

Edit `js/lms-quiz2.js` to:
- Add animations
- Modify feedback display
- Add countdown timers
- Customize user interactions

## Sample Data

The schema includes two sample quiz items that you can use for testing:

1. **Geography Question**: "What is the capital of France?"
2. **Science Question**: "Which planet is known as the Red Planet?"

To remove sample data, delete the INSERT statements from `lms_schema.sql` before importing.

## Troubleshooting

### Quiz doesn't load
- Check that the item_id exists in the database
- Verify the item status is 'active'
- Check browser console for JavaScript errors

### Submit button not working
- Ensure jQuery is loaded
- Check for JavaScript conflicts with other plugins
- Verify AJAX URL is correct in browser console

### Responses not saving
- Check database table names match the configuration
- Verify user has proper permissions
- Check WordPress debug log for errors

### Styling issues
- Clear browser cache
- Check for CSS conflicts with theme
- Verify CSS file is enqueued properly

## Browser Console Testing

Test AJAX functionality in browser console:

```javascript
// Check if quiz is initialized
console.log(lmsQuiz2Ajax);

// Should show: { ajaxurl: "...", nonce: "..." }
```

## WordPress Compatibility

- **Minimum WordPress Version**: 5.0
- **Tested up to**: 6.4
- **PHP Version**: 7.4 or higher
- **GeneratePress**: Premium version
- **GenerateBlocks**: Pro version 2.3

## Support & Development

### Adding More Question Types

The system is designed to support multiple question types. Current implementation supports:
- Multiple choice (single answer)

Future expansions could include:
- Multiple select (checkboxes)
- True/False
- Short answer
- Essay questions

### Integration Options

Can be integrated with:
- LearnDash
- LifterLMS
- Tutor LMS
- WooCommerce (for paid quizzes)
- MemberPress (for member-only quizzes)

## License

This plugin is licensed under GPL v2 or later.

## Credits

Developed for use with WordPress, GeneratePress Premium, and GenerateBlocks Pro version 2.3.

---

## Quick Start Checklist

- [ ] Import `lms_schema.sql` to create database tables
- [ ] Copy plugin files to `/wp-content/plugins/lms-quiz2-simple/`
- [ ] Activate plugin in WordPress admin
- [ ] Add quiz items and options to database
- [ ] Insert shortcode `[lms_quiz2 item_id="X"]` in page/post
- [ ] Test on desktop and mobile devices
- [ ] Customize styling if needed

---

**Questions or Issues?** Check the troubleshooting section or review the code comments for detailed explanations.

