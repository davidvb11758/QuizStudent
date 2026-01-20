# Testlet Quick Start Guide

## What are Testlets?

A testlet is a small group of quiz items that students can navigate through sequentially. Think of it as a mini-quiz with multiple questions that students can move forward and backward through.

## Key Features

### ✅ Navigation
- Students can click **Previous** and **Next** buttons to move between items
- Progress indicator shows "Item X of Y"
- Navigation buttons are automatically disabled at boundaries

### ✅ Smart Retry
- **Correct answer**: No retry button (students got it right!)
- **Incorrect answer**: Retry button appears to let students try again
- Retry resets the item to default state

### ✅ Compact Feedback
- **Correct**: Green checkmark ✓ + "Correct!"
- **Incorrect**: Red X ✗ + "Sorry that is incorrect"
- Minimal, clean design that doesn't overwhelm

## Creating a Testlet

### Step 1: Create Testlet
```sql
INSERT INTO `wp3a_lms_quiz2_testlets` (`testlet_name`, `testlet_description`) 
VALUES ('My First Testlet', 'A sample testlet with multiple questions');

SET @testlet_id = LAST_INSERT_ID();
```

### Step 2: Link Items to Testlet
```sql
-- Assuming you have items with IDs 1, 2, 3
INSERT INTO `wp3a_lms_quiz2_testlet_items` (`testlet_id`, `item_id`, `item_order`) VALUES 
(@testlet_id, 1, 1),
(@testlet_id, 2, 2),
(@testlet_id, 3, 3);
```

### Step 3: Add Shortcode to Page
```
[lms_quiz2 testlet_id="1"]
```

## Shortcode Examples

### Display a Testlet
```
[lms_quiz2 testlet_id="1"]
```

### Display a Testlet for Specific User
```
[lms_quiz2 testlet_id="1" user_id="5"]
```

### Display a Single Item (Original)
```
[lms_quiz2 item_id="1"]
```

## Student Experience

1. **See Testlet Header**: Title, description, and progress (Item 1 of 3)
2. **Read Question**: First item displays
3. **Select Answer**: Choose from multiple choice options
4. **Submit Answer**: Click "Submit Answer" button
5. **Get Feedback**: 
   - ✓ Correct! (green, no retry)
   - ✗ Sorry that is incorrect (red, with Retry button)
6. **Navigate**: Use Previous/Next to move between items
7. **Retry if Wrong**: Click Retry to attempt the question again

## Visual Examples

### Testlet Header
```
┌─────────────────────────────────────────┐
│  Geography & Science Quiz               │
│  A small quiz about geography and...    │
│  Item 1 of 2                            │
└─────────────────────────────────────────┘
```

### Correct Answer Feedback
```
┌─────────────────────────────────────────┐
│  ✓ Correct!                             │
└─────────────────────────────────────────┘
```

### Incorrect Answer Feedback
```
┌─────────────────────────────────────────┐
│  ✗ Sorry that is incorrect     [Retry]  │
└─────────────────────────────────────────┘
```

### Navigation
```
┌─────────────────────────────────────────┐
│  [← Previous]              [Next →]     │
└─────────────────────────────────────────┘
```

## Database Schema Quick Reference

### Testlets Table
- `testlet_id`: Unique ID
- `testlet_name`: Display name
- `testlet_description`: Optional description
- `status`: 'active' or 'inactive'

### Testlet Items (Junction Table)
- `testlet_id`: Which testlet
- `item_id`: Which item/question
- `item_order`: Position in sequence (1, 2, 3...)

### Items Can Belong to Multiple Testlets
Yes! An item can be in multiple testlets:
```sql
-- Item 1 is in both Testlet A and Testlet B
INSERT INTO `wp3a_lms_quiz2_testlet_items` VALUES 
(1, 1, 1),  -- Testlet 1, Item 1, Order 1
(2, 1, 3);  -- Testlet 2, Item 1, Order 3
```

## Common Tasks

### Add Item to Existing Testlet
```sql
-- Find the highest order in testlet
SELECT MAX(item_order) FROM wp3a_lms_quiz2_testlet_items WHERE testlet_id = 1;

-- Add new item at end
INSERT INTO wp3a_lms_quiz2_testlet_items (testlet_id, item_id, item_order) 
VALUES (1, 5, 4);  -- Assuming max was 3
```

### Reorder Items in Testlet
```sql
-- Update item_order
UPDATE wp3a_lms_quiz2_testlet_items 
SET item_order = 1 
WHERE testlet_id = 1 AND item_id = 2;

UPDATE wp3a_lms_quiz2_testlet_items 
SET item_order = 2 
WHERE testlet_id = 1 AND item_id = 1;
```

### Remove Item from Testlet
```sql
DELETE FROM wp3a_lms_quiz2_testlet_items 
WHERE testlet_id = 1 AND item_id = 3;
```

### Delete Entire Testlet
```sql
-- This will cascade delete all testlet_items links
DELETE FROM wp3a_lms_quiz2_testlets WHERE testlet_id = 1;
```

### Find All Testlets for an Item
```sql
SELECT t.testlet_id, t.testlet_name, ti.item_order
FROM wp3a_lms_quiz2_testlets t
JOIN wp3a_lms_quiz2_testlet_items ti ON t.testlet_id = ti.testlet_id
WHERE ti.item_id = 1;
```

### Find All Items in a Testlet
```sql
SELECT i.item_id, i.question_text, ti.item_order
FROM wp3a_lms_quiz2_items i
JOIN wp3a_lms_quiz2_testlet_items ti ON i.item_id = ti.item_id
WHERE ti.testlet_id = 1
ORDER BY ti.item_order;
```

## Tips & Best Practices

1. **Order Matters**: Use `item_order` to control the sequence (1, 2, 3...)
2. **Reusable Items**: Items can be in multiple testlets
3. **Status Control**: Use `status = 'active'` to show/hide testlets
4. **Navigation Flow**: Students can skip around; consider if you need linear progression
5. **Mobile Friendly**: All features work on tablets and phones
6. **Attempt Tracking**: Each item tracks attempts separately, even within testlets

## Troubleshooting

### Testlet Not Showing
- Check `status = 'active'` in testlets table
- Verify items exist and are active
- Check testlet_items junction table has records

### Navigation Not Working
- Ensure JavaScript is loaded (check browser console)
- Verify `testlet_id` is passed in shortcode
- Check item_order is sequential

### Feedback Not Displaying Correctly
- Clear browser cache
- Verify CSS file is loaded
- Check for JavaScript errors in console

### Retry Button Always/Never Shows
- Check if submission was successful
- Verify JavaScript `is_correct` value
- Review browser console for errors

## Next Steps

1. ✅ Install the database schema updates
2. ✅ Upload the updated plugin files  
3. ✅ Create your first testlet
4. ✅ Add items to the testlet
5. ✅ Insert shortcode on a page
6. ✅ Test the student experience

For detailed technical information, see `TESTLET_ENHANCEMENT_SUMMARY.md`

