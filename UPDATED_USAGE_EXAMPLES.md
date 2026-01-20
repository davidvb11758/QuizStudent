# Updated Usage Examples

## Shortcode Reference

### Single Item (Original)
Display a single quiz item:
```
[lms_quiz2 item_id="1"]
```

### Testlet (New)
Display a testlet with multiple items:
```
[lms_quiz2 testlet_id="1"]
```

### With Specific User
Specify a user ID (useful for testing or admin views):
```
[lms_quiz2 item_id="1" user_id="5"]
[lms_quiz2 testlet_id="1" user_id="5"]
```

### Using Current User
Leave out user_id to use the currently logged-in user:
```
[lms_quiz2 item_id="1"]
[lms_quiz2 testlet_id="1"]
```

## WordPress Page Examples

### Example 1: Simple Testlet
```html
<h1>Geography Quiz</h1>
<p>Test your knowledge of world geography!</p>

[lms_quiz2 testlet_id="1"]
```

### Example 2: Multiple Testlets on One Page
```html
<h2>Module 1: Geography</h2>
[lms_quiz2 testlet_id="1"]

<hr>

<h2>Module 2: Science</h2>
[lms_quiz2 testlet_id="2"]

<hr>

<h2>Module 3: History</h2>
[lms_quiz2 testlet_id="3"]
```

### Example 3: Mixed Content
```html
<h1>Chapter Assessment</h1>

<h2>Part A: Quick Questions</h2>
[lms_quiz2 item_id="10"]
[lms_quiz2 item_id="11"]

<h2>Part B: Comprehensive Section</h2>
[lms_quiz2 testlet_id="5"]

<h2>Part C: Bonus Question</h2>
[lms_quiz2 item_id="12"]
```

## Database Examples

### Create a Simple Testlet
```sql
-- Create testlet
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name, testlet_description) 
VALUES (
    'Basic Math Quiz', 
    'Test your basic arithmetic skills with these 5 questions'
);

SET @testlet_id = LAST_INSERT_ID();

-- Add items to testlet
INSERT INTO wp3a_lms_quiz2_testlet_items (testlet_id, item_id, item_order) VALUES
(@testlet_id, 1, 1),
(@testlet_id, 2, 2),
(@testlet_id, 3, 3),
(@testlet_id, 4, 4),
(@testlet_id, 5, 5);
```

### Create Testlet with Description
```sql
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name, testlet_description, status) 
VALUES (
    'Advanced Physics', 
    'Challenging questions covering thermodynamics, mechanics, and electromagnetism. Allow 20 minutes.',
    'active'
);
```

### Reuse Items Across Testlets
```sql
-- Item 1 appears in multiple testlets
INSERT INTO wp3a_lms_quiz2_testlet_items (testlet_id, item_id, item_order) VALUES
(1, 1, 1),  -- Item 1 is first in Testlet 1
(1, 2, 2),  -- Item 2 is second in Testlet 1
(2, 1, 3),  -- Item 1 is third in Testlet 2
(2, 5, 1),  -- Item 5 is first in Testlet 2
(3, 1, 2);  -- Item 1 is second in Testlet 3
```

## CSS Customization Examples

### Custom Testlet Header Colors
```css
/* Add to your theme's custom CSS */
.lms-quiz2-testlet-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 1.5rem;
    border-radius: 8px;
    color: white;
}

.lms-quiz2-testlet-title {
    color: white;
}

.lms-quiz2-testlet-description {
    color: rgba(255, 255, 255, 0.9);
}

.lms-quiz2-progress {
    background: rgba(255, 255, 255, 0.2);
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.3);
}
```

### Custom Feedback Colors
```css
/* Custom correct feedback */
.lms-quiz2-feedback-box.correct {
    background: #d4edda;
    border-color: #28a745;
}

.feedback-icon-svg.correct-icon {
    color: #28a745;
}

/* Custom incorrect feedback */
.lms-quiz2-feedback-box.incorrect {
    background: #f8d7da;
    border-color: #dc3545;
}

.feedback-icon-svg.incorrect-icon {
    color: #dc3545;
}
```

### Custom Navigation Buttons
```css
/* Branded navigation buttons */
.lms-quiz2-nav-btn {
    background: #667eea;
    color: white;
    border-color: #667eea;
}

.lms-quiz2-nav-btn:hover:not(:disabled) {
    background: #5568d3;
    border-color: #5568d3;
}
```

## JavaScript Customization Examples

### Track Testlet Progress
```javascript
// Add to your theme's custom JS
jQuery(document).ready(function($) {
    // Listen for item navigation
    $(document).on('click', '.lms-quiz2-next-btn, .lms-quiz2-prev-btn', function() {
        const container = $(this).closest('.lms-quiz2-container');
        const progress = container.find('.lms-quiz2-progress').text();
        console.log('Student navigated to: ' + progress);
        
        // Could send to analytics
        // gtag('event', 'testlet_navigation', { progress: progress });
    });
    
    // Listen for submissions
    $(document).on('click', '.lms-quiz2-submit-btn', function() {
        const container = $(this).closest('.lms-quiz2-container');
        const itemId = container.data('item-id');
        console.log('Student submitted item: ' + itemId);
    });
});
```

### Auto-advance on Correct Answer
```javascript
// Automatically go to next item when student gets it right
jQuery(document).ready(function($) {
    $(document).on('DOMNodeInserted', '.lms-quiz2-feedback', function(e) {
        const feedbackBox = $(e.target).find('.lms-quiz2-feedback-box.correct');
        
        if (feedbackBox.length > 0) {
            // Wait 2 seconds, then click Next
            setTimeout(function() {
                const nextBtn = feedbackBox.closest('.lms-quiz2-container')
                                          .find('.lms-quiz2-next-btn:not(:disabled)');
                if (nextBtn.length > 0) {
                    nextBtn.click();
                }
            }, 2000);
        }
    });
});
```

## PHP Customization Examples

### Filter Testlet Data
```php
// Add to your theme's functions.php
add_filter('lms_quiz2_testlet_data', function($testlet_data) {
    // Add custom field to testlet data
    if (isset($testlet_data['testlet'])) {
        $testlet_data['custom_field'] = 'Custom value';
    }
    return $testlet_data;
});
```

### Modify Feedback Message
```php
// Customize the feedback response
add_filter('lms_quiz2_submission_response', function($response_data) {
    if ($response_data['is_correct']) {
        $response_data['custom_message'] = 'Excellent work! You are correct!';
    } else {
        $response_data['custom_message'] = 'Not quite. Give it another try!';
    }
    return $response_data;
});
```

## Advanced Scenarios

### Scenario 1: Progressive Testlets
Create a series of testlets that must be completed in order:
```sql
-- Testlet 1: Beginner
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name, testlet_description) 
VALUES ('Level 1: Beginner', 'Start here - basic concepts');

-- Testlet 2: Intermediate  
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name, testlet_description) 
VALUES ('Level 2: Intermediate', 'Complete Level 1 first');

-- Testlet 3: Advanced
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name, testlet_description) 
VALUES ('Level 3: Advanced', 'Complete Levels 1 & 2 first');
```

WordPress page:
```html
<h1>Learning Path</h1>

<div class="level-1">
    <h2>🟢 Level 1: Beginner</h2>
    [lms_quiz2 testlet_id="1"]
</div>

<div class="level-2">
    <h2>🟡 Level 2: Intermediate</h2>
    [lms_quiz2 testlet_id="2"]
</div>

<div class="level-3">
    <h2>🔴 Level 3: Advanced</h2>
    [lms_quiz2 testlet_id="3"]
</div>
```

### Scenario 2: Topic-Based Assessment
Group items by topic:
```sql
-- Topic: Fractions
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name) VALUES ('Fractions');
SET @fractions = LAST_INSERT_ID();
INSERT INTO wp3a_lms_quiz2_testlet_items (testlet_id, item_id, item_order) VALUES
(@fractions, 10, 1), (@fractions, 11, 2), (@fractions, 12, 3);

-- Topic: Decimals
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name) VALUES ('Decimals');
SET @decimals = LAST_INSERT_ID();
INSERT INTO wp3a_lms_quiz2_testlet_items (testlet_id, item_id, item_order) VALUES
(@decimals, 13, 1), (@decimals, 14, 2), (@decimals, 15, 3);

-- Topic: Percentages
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name) VALUES ('Percentages');
SET @percentages = LAST_INSERT_ID();
INSERT INTO wp3a_lms_quiz2_testlet_items (testlet_id, item_id, item_order) VALUES
(@percentages, 16, 1), (@percentages, 17, 2), (@percentages, 18, 3);
```

### Scenario 3: Adaptive Learning
Reuse items with different difficulty levels:
```sql
-- Easy testlet - includes hints
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name, testlet_description) 
VALUES ('Practice Mode', 'Try these with helpful hints');
SET @easy = LAST_INSERT_ID();

-- Hard testlet - same items, no hints
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name, testlet_description) 
VALUES ('Test Mode', 'Same questions without hints');
SET @hard = LAST_INSERT_ID();

-- Both use the same items
INSERT INTO wp3a_lms_quiz2_testlet_items (testlet_id, item_id, item_order) VALUES
(@easy, 1, 1), (@easy, 2, 2), (@easy, 3, 3),
(@hard, 1, 1), (@hard, 2, 2), (@hard, 3, 3);
```

## Reporting Queries

### Get Testlet Completion Rate
```sql
SELECT 
    t.testlet_id,
    t.testlet_name,
    COUNT(DISTINCT ti.item_id) as total_items,
    COUNT(DISTINCT CASE WHEN r.is_correct = 1 THEN r.item_id END) as items_correct,
    (COUNT(DISTINCT CASE WHEN r.is_correct = 1 THEN r.item_id END) * 100.0 / COUNT(DISTINCT ti.item_id)) as completion_rate
FROM wp3a_lms_quiz2_testlets t
JOIN wp3a_lms_quiz2_testlet_items ti ON t.testlet_id = ti.testlet_id
LEFT JOIN wp3a_lms_quiz2_responses r ON ti.item_id = r.item_id AND r.user_id = 1
WHERE t.testlet_id = 1
GROUP BY t.testlet_id, t.testlet_name;
```

### Get Student Progress in Testlet
```sql
SELECT 
    i.item_id,
    i.question_text,
    ti.item_order,
    CASE 
        WHEN MAX(r.is_correct) = 1 THEN 'Completed'
        WHEN COUNT(r.response_id) > 0 THEN 'In Progress'
        ELSE 'Not Started'
    END as status,
    COUNT(r.response_id) as attempts,
    MAX(r.responded_at) as last_attempt
FROM wp3a_lms_quiz2_testlet_items ti
JOIN wp3a_lms_quiz2_items i ON ti.item_id = i.item_id
LEFT JOIN wp3a_lms_quiz2_responses r ON i.item_id = r.item_id AND r.user_id = 1
WHERE ti.testlet_id = 1
GROUP BY i.item_id, i.question_text, ti.item_order
ORDER BY ti.item_order;
```

### Find Items Used in Multiple Testlets
```sql
SELECT 
    i.item_id,
    i.question_text,
    COUNT(DISTINCT ti.testlet_id) as testlet_count,
    GROUP_CONCAT(t.testlet_name SEPARATOR ', ') as testlets
FROM wp3a_lms_quiz2_items i
JOIN wp3a_lms_quiz2_testlet_items ti ON i.item_id = ti.item_id
JOIN wp3a_lms_quiz2_testlets t ON ti.testlet_id = t.testlet_id
GROUP BY i.item_id, i.question_text
HAVING testlet_count > 1
ORDER BY testlet_count DESC;
```

## Migration from Single Items

### Convert Existing Single-Item Pages to Testlets
```sql
-- Step 1: Create testlet for existing page
INSERT INTO wp3a_lms_quiz2_testlets (testlet_name, testlet_description) 
VALUES ('Chapter 5 Quiz', 'Converted from individual items');

SET @new_testlet = LAST_INSERT_ID();

-- Step 2: Add items that were previously separate
-- Old page had: [lms_quiz2 item_id="20"] [lms_quiz2 item_id="21"] [lms_quiz2 item_id="22"]
INSERT INTO wp3a_lms_quiz2_testlet_items (testlet_id, item_id, item_order) VALUES
(@new_testlet, 20, 1),
(@new_testlet, 21, 2),
(@new_testlet, 22, 3);

-- Step 3: Update WordPress page
-- Replace multiple shortcodes with one:
-- [lms_quiz2 testlet_id="X"] where X is @new_testlet
```

## Best Practices

1. **Naming Convention**: Use clear, descriptive testlet names
   ```sql
   -- Good
   'Module 3: Photosynthesis Quiz'
   'Chapter 7 Practice Test'
   
   -- Bad
   'Test 1'
   'Quiz'
   ```

2. **Logical Ordering**: Use `item_order` thoughtfully
   ```sql
   -- Start simple, progress to complex
   INSERT INTO wp3a_lms_quiz2_testlet_items (testlet_id, item_id, item_order) VALUES
   (1, 101, 1),  -- Easy question
   (1, 102, 2),  -- Medium question
   (1, 103, 3);  -- Hard question
   ```

3. **Item Reuse**: Leverage the many-to-many relationship
   ```sql
   -- Same items in practice and test modes
   -- Practice mode (testlet 1): items 1, 2, 3
   -- Test mode (testlet 2): items 1, 2, 3, 4, 5
   ```

4. **Status Management**: Use status field for visibility control
   ```sql
   -- Hide testlet during maintenance
   UPDATE wp3a_lms_quiz2_testlets SET status = 'inactive' WHERE testlet_id = 5;
   
   -- Re-enable when ready
   UPDATE wp3a_lms_quiz2_testlets SET status = 'active' WHERE testlet_id = 5;
   ```

## Troubleshooting Common Issues

### Issue: Testlet shows empty
**Solution**: Check that items are linked correctly
```sql
SELECT * FROM wp3a_lms_quiz2_testlet_items WHERE testlet_id = 1;
```

### Issue: Wrong item order
**Solution**: Update item_order values
```sql
UPDATE wp3a_lms_quiz2_testlet_items 
SET item_order = 1 
WHERE testlet_id = 1 AND item_id = 5;
```

### Issue: Navigation buttons not working
**Solution**: Check browser console for JavaScript errors and verify testlet_id in shortcode

### Issue: Retry button showing when correct
**Solution**: Clear browser cache and check JavaScript updates are loaded

