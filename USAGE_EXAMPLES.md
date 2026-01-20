# LMS Quiz 2 - Usage Examples

Practical examples for using the quiz system in various scenarios.

## Basic Shortcode Usage

### Example 1: Simple Quiz Embed

```
[lms_quiz2 item_id="1"]
```

This displays quiz item #1 using the current logged-in user's ID.

### Example 2: Quiz with Specific User

```
[lms_quiz2 user_id="5" item_id="1"]
```

This displays quiz item #1 for user ID 5.

### Example 3: Multiple Quizzes on Same Page

```html
<h2>Geography Quiz</h2>
[lms_quiz2 item_id="1"]

<h2>Science Quiz</h2>
[lms_quiz2 item_id="2"]

<h2>Math Quiz</h2>
[lms_quiz2 item_id="3"]
```

## GenerateBlocks Integration

### Example 1: Quiz in Container Block

1. Add **GenerateBlocks Container**
2. Container Settings:
   ```
   Width: 100%
   Max Width: 800px
   Padding: 40px
   Margin: 40px auto
   Background: #f5f5f5
   Border Radius: 10px
   ```
3. Add **Custom HTML** block inside
4. Insert:
   ```html
   [lms_quiz2 item_id="1"]
   ```

### Example 2: Quiz with Header

```html
<!-- GenerateBlocks Headline -->
<h1>Weekly Knowledge Check</h1>

<!-- GenerateBlocks Text -->
<p>Test your understanding of this week's material.</p>

<!-- Custom HTML Block -->
[lms_quiz2 item_id="5"]
```

### Example 3: Styled Quiz Section

Use GenerateBlocks Pro v2.3 features:

1. **Outer Container**:
   - Background gradient
   - Box shadow
   - Padding: 60px 20px

2. **Inner Container**:
   - Max width: 800px
   - Background: white
   - Border radius: 15px
   - Padding: 40px

3. **Custom HTML**:
   ```html
   [lms_quiz2 item_id="1"]
   ```

## WordPress Page Examples

### Example 1: Dedicated Quiz Page

**Page Title**: Unit 1 Quiz  
**Content**:

```html
<div class="quiz-intro">
  <h2>Unit 1: Introduction to WordPress</h2>
  <p>This quiz covers the basics of WordPress. You have unlimited attempts.</p>
  <p><strong>Passing Score:</strong> 80%</p>
</div>

[lms_quiz2 item_id="10"]
```

### Example 2: Quiz Series Page

```html
<h1>Web Development Fundamentals</h1>

<div class="quiz-section">
  <h3>1. HTML Basics</h3>
  [lms_quiz2 item_id="20"]
</div>

<div class="quiz-section">
  <h3>2. CSS Fundamentals</h3>
  [lms_quiz2 item_id="21"]
</div>

<div class="quiz-section">
  <h3>3. JavaScript Introduction</h3>
  [lms_quiz2 item_id="22"]
</div>
```

### Example 3: Conditional Quiz Display

Using shortcode in PHP template:

```php
<?php
if (is_user_logged_in()) {
    $current_user_id = get_current_user_id();
    echo do_shortcode('[lms_quiz2 user_id="' . $current_user_id . '" item_id="1"]');
} else {
    echo '<p>Please <a href="/login">login</a> to take the quiz.</p>';
}
?>
```

## GeneratePress Elements

### Example 1: Hook Element (After Content)

1. Go to **Appearance → Elements**
2. Add New Element
3. Element Type: **Hook**
4. Hook: `generate_after_entry_content`
5. Content:
   ```html
   <div class="quiz-box">
     <h3>Quick Knowledge Check</h3>
     [lms_quiz2 item_id="1"]
   </div>
   ```
6. Display Rules: Show on specific categories/posts

### Example 2: Block Element (Reusable Quiz)

1. Add New Element
2. Element Type: **Block**
3. Content:
   ```html
   [lms_quiz2 item_id="1"]
   ```
4. Save as "Quiz Block 1"
5. Insert in any page using the Elements block

### Example 3: Layout Element

Create a full-width quiz layout:

1. Element Type: **Layout**
2. Add GenerateBlocks Container
3. Set to full width
4. Add quiz shortcode
5. Display on specific template

## Advanced Integration

### Example 1: Custom PHP Function

Add to theme's `functions.php`:

```php
function display_user_quiz($item_id) {
    if (!is_user_logged_in()) {
        return '<p>Please login to view quiz.</p>';
    }
    
    $user_id = get_current_user_id();
    return do_shortcode("[lms_quiz2 user_id='{$user_id}' item_id='{$item_id}']");
}

// Usage in template:
// echo display_user_quiz(1);
```

### Example 2: Widget Area

Add to sidebar or footer:

```php
// In functions.php
function quiz_widget_content() {
    echo '<div class="widget quiz-widget">';
    echo '<h3 class="widget-title">Daily Quiz</h3>';
    echo do_shortcode('[lms_quiz2 item_id="99"]');
    echo '</div>';
}
add_action('generate_before_footer_content', 'quiz_widget_content');
```

### Example 3: Dynamic Quiz Based on Post

```php
// In single.php or via hook
$post_id = get_the_ID();
$quiz_item_id = get_post_meta($post_id, 'quiz_item_id', true);

if ($quiz_item_id) {
    echo '<div class="post-quiz">';
    echo '<h3>Test Your Knowledge</h3>';
    echo do_shortcode("[lms_quiz2 item_id='{$quiz_item_id}']");
    echo '</div>';
}
```

## Mobile-Optimized Examples

### Example 1: Mobile-First Quiz Page

```html
<!-- Responsive container -->
<div style="max-width: 100%; padding: 1rem;">
  <h2 style="font-size: clamp(1.25rem, 5vw, 2rem);">Mobile Quiz</h2>
  <p style="font-size: clamp(0.9rem, 3vw, 1.125rem);">
    Optimized for phones and tablets
  </p>
  
  [lms_quiz2 item_id="1"]
</div>
```

### Example 2: Touch-Optimized Layout

The CSS automatically handles touch optimization, but you can enhance with:

```html
<style>
  .quiz-wrapper {
    padding: 1rem;
    -webkit-tap-highlight-color: transparent;
  }
  
  @media (max-width: 768px) {
    .quiz-wrapper {
      padding: 0.5rem;
    }
  }
</style>

<div class="quiz-wrapper">
  [lms_quiz2 item_id="1"]
</div>
```

## Custom Styling Examples

### Example 1: Branded Quiz

```css
/* Add to Customizer → Additional CSS */
.lms-quiz2-container {
    border: 3px solid #your-brand-color;
    background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.lms-quiz2-submit-btn {
    background: #your-brand-color;
    border-radius: 50px;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.lms-quiz2-submit-btn:hover {
    background: #your-brand-color-dark;
}
```

### Example 2: Dark Mode Quiz

```css
/* Dark theme styling */
.dark-quiz .lms-quiz2-container {
    background: #1a1a1a;
    color: #ffffff;
    border: 1px solid #333;
}

.dark-quiz .lms-quiz2-option {
    background: #2a2a2a;
    border-color: #404040;
    color: #ffffff;
}

.dark-quiz .lms-quiz2-option:hover {
    background: #333333;
    border-color: #666666;
}
```

Usage:
```html
<div class="dark-quiz">
  [lms_quiz2 item_id="1"]
</div>
```

### Example 3: Minimal Design

```css
.minimal-quiz .lms-quiz2-container {
    box-shadow: none;
    border: 1px solid #e0e0e0;
    padding: 1.5rem;
}

.minimal-quiz .lms-quiz2-option {
    border: 1px solid #ddd;
    border-radius: 4px;
    background: white;
}

.minimal-quiz .lms-quiz2-submit-btn {
    background: black;
    border-radius: 0;
    padding: 0.75rem 2rem;
}
```

## LMS Integration Examples

### Example 1: LearnDash Course Quiz

Add to LearnDash lesson:

```php
// In lesson template or via shortcode
add_shortcode('learndash_quiz', function($atts) {
    $atts = shortcode_atts(array(
        'item_id' => 1
    ), $atts);
    
    if (!sfwd_lms_has_access(get_the_ID())) {
        return '<p>Please enroll in this course to access the quiz.</p>';
    }
    
    return do_shortcode('[lms_quiz2 item_id="' . $atts['item_id'] . '"]');
});

// Usage: [learndash_quiz item_id="5"]
```

### Example 2: Tutor LMS Integration

```php
add_action('tutor_lesson/single/after/content', function() {
    $lesson_id = get_the_ID();
    $quiz_id = get_post_meta($lesson_id, 'tutor_quiz_item_id', true);
    
    if ($quiz_id) {
        echo '<div class="tutor-quiz-section">';
        echo '<h3>Lesson Quiz</h3>';
        echo do_shortcode("[lms_quiz2 item_id='{$quiz_id}']");
        echo '</div>';
    }
});
```

### Example 3: MemberPress Restriction

```php
function mepr_quiz_shortcode($atts) {
    $atts = shortcode_atts(array(
        'item_id' => 1,
        'membership_id' => 0
    ), $atts);
    
    if (!is_user_logged_in()) {
        return '<p>Please login to access this quiz.</p>';
    }
    
    if ($atts['membership_id'] > 0) {
        if (!current_user_has_membership($atts['membership_id'])) {
            return '<p>This quiz requires a membership. <a href="/pricing">Subscribe now</a>.</p>';
        }
    }
    
    return do_shortcode('[lms_quiz2 item_id="' . $atts['item_id'] . '"]');
}
add_shortcode('member_quiz', 'mepr_quiz_shortcode');

// Usage: [member_quiz item_id="1" membership_id="123"]
```

## Database Query Examples

### Example 1: Get User's Quiz Score

```php
global $wpdb;
$user_id = get_current_user_id();
$item_id = 1;

$score = $wpdb->get_var($wpdb->prepare(
    "SELECT SUM(points_earned) 
     FROM wp3a_lms_quiz2_responses 
     WHERE user_id = %d AND item_id = %d",
    $user_id, $item_id
));

echo "Your total score: " . $score;
```

### Example 2: Display User's Best Attempt

```php
global $wpdb;
$user_id = get_current_user_id();
$item_id = 1;

$best_attempt = $wpdb->get_row($wpdb->prepare(
    "SELECT * FROM wp3a_lms_quiz2_responses 
     WHERE user_id = %d AND item_id = %d 
     ORDER BY points_earned DESC, attempt_number ASC 
     LIMIT 1",
    $user_id, $item_id
));

if ($best_attempt) {
    echo "Best score: {$best_attempt->points_earned} points (Attempt #{$best_attempt->attempt_number})";
}
```

### Example 3: Show Quiz Leaderboard

```php
global $wpdb;
$item_id = 1;

$leaderboard = $wpdb->get_results($wpdb->prepare(
    "SELECT r.user_id, u.display_name, MAX(r.points_earned) as best_score
     FROM wp3a_lms_quiz2_responses r
     JOIN wp_users u ON r.user_id = u.ID
     WHERE r.item_id = %d
     GROUP BY r.user_id
     ORDER BY best_score DESC
     LIMIT 10",
    $item_id
));

echo '<ol class="quiz-leaderboard">';
foreach ($leaderboard as $entry) {
    echo "<li>{$entry->display_name}: {$entry->best_score} points</li>";
}
echo '</ol>';
```

## Troubleshooting Examples

### Example 1: Debug Quiz Not Loading

Add to page temporarily:

```html
<script>
console.log('Quiz AJAX Config:', lmsQuiz2Ajax);
</script>

[lms_quiz2 item_id="1"]

<script>
jQuery(document).ready(function($) {
    console.log('Quiz containers found:', $('.lms-quiz2-container').length);
});
</script>
```

### Example 2: Test Database Connection

Create a test page with:

```php
<?php
global $wpdb;
$count = $wpdb->get_var("SELECT COUNT(*) FROM wp3a_lms_quiz2_items");
echo "Quiz items in database: " . $count;
?>
```

### Example 3: Verify User ID

```php
<?php
if (is_user_logged_in()) {
    $user_id = get_current_user_id();
    $user_info = get_userdata($user_id);
    echo "Logged in as: {$user_info->display_name} (ID: {$user_id})";
    echo do_shortcode('[lms_quiz2 item_id="1"]');
} else {
    echo "Not logged in";
}
?>
```

## Tips & Best Practices

### 1. Performance
- Limit number of quizzes per page (max 3-5)
- Use caching for database queries
- Optimize images in quiz questions

### 2. User Experience
- Provide clear instructions before quiz
- Show attempt limits if applicable
- Display progress indicators for multiple questions

### 3. Accessibility
- Ensure sufficient color contrast
- Use semantic HTML
- Test with screen readers

### 4. Mobile Optimization
- Test on actual devices
- Ensure touch targets are 44x44px minimum
- Use readable font sizes (minimum 16px)

### 5. Security
- Validate user permissions
- Limit attempts to prevent abuse
- Log IP addresses for audit trail

---

These examples should cover most use cases. Mix and match as needed for your specific requirements!

