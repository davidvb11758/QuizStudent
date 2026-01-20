# Changelog

All notable changes to the LMS Quiz 2 Simple plugin will be documented in this file.

## [1.1.0] - 2024-10-16

### Added
- **Drag & Drop Question Type (`dragdrop1`)**
  - New interactive question type allowing students to drag objects into dropzones
  - Support for multiple draggable objects per item
  - Support for multiple dropzones per item
  - Configurable dropzone capacity (single object or multiple objects)
  - Two layout options:
    - Two-column layout: draggable objects on left, dropzones on right
    - Top/bottom layout: draggable objects on top (in responsive grid), dropzones on bottom
  - Configurable section titles for draggable objects and dropzones
  - Visual feedback with green borders for correct placements and red borders for incorrect
  - No retry button - Submit Answer button stays enabled for continued attempts
  - Students can continue dragging and re-submit until all objects are correctly placed
  - When correct, dragging is disabled and submit button is disabled

- **Database Tables for Drag & Drop**
  - `wp3a_lms_quiz2_draggable_objects` - stores draggable objects with correct dropzone references
  - `wp3a_lms_quiz2_dropzones` - stores dropzone configurations
  - `wp3a_lms_quiz2_dragdrop_config` - stores layout type, max width, and section titles

- **Enhanced Responses Table**
  - Added `dragdrop_response_json` field to store drag & drop answer mappings

- **Sample Drag & Drop Questions**
  - Animals & Legs question (2-column layout)
  - Emotions question (top/bottom layout)

### Changed
- Updated CSS with tighter spacing for drag & drop elements
- Removed blue container around draggable objects - objects now display directly under title
- Top/bottom layout now arranges draggable objects in responsive grid columns (auto-fill, min 180px)
- Drag & drop feedback now matches multiple-choice styling
- Submit button used for drag & drop (removed separate "Check Answers" button)
- Dropzones now display objects in responsive grid layout (multiple columns)
- Draggable objects are narrower when placed in dropzones (improves space efficiency)
- Objects maintain consistent size when in pool (even when pool is empty)
- Two-column layout remains side-by-side on tablets (up to 900px width, stacks at 768px)

### Improved
- Touch optimization for iOS and Android devices
- Responsive design adjustments for mobile phones and tablets
- Pointer events API used for better cross-device compatibility
- Grid layout collapses to single column on small screens (< 600px)
- Better tablet support with wider breakpoint for two-column layout
- Dropzone grid adapts: 140px min columns on desktop, 120px on tablets, single column on phones

---

## [1.0.0] - 2024-10-01

### Added
- Initial release of LMS Quiz 2 Simple plugin
- **Multiple Choice Questions (Single Selection)**
  - Radio button interface
  - Instant feedback with checkmark (correct) or X (incorrect)
  - Retry button on incorrect answers
  
- **Multiple Choice Questions (Multiple Selection)**
  - Checkbox interface (`mc-multi-select` type)
  - All correct answers must be selected for full points
  - Retry maintains current selections

- **Text Entry Questions**
  - Text area with 1000 character limit
  - Character counter
  - No scoring (reflective questions)
  - `text_entry` question type

- **Testlet Support**
  - Group multiple items into testlets
  - Previous/Next navigation between items
  - Progress indicator
  - Testlet category tracking

- **Category System**
  - Item categories (varchar 20) for organization
  - Testlet categories for reporting
  - Categories copied to responses table for efficient queries

- **Database Schema**
  - Items table with question types
  - Options table with correct answer flags
  - Responses table with attempt tracking
  - Testlets and testlet_items tables for grouping
  - Foreign key constraints for data integrity
  - Indexes for performance optimization

- **AJAX Functionality**
  - Nonce-protected AJAX requests
  - Real-time submission without page reload
  - Error handling and user feedback

- **Responsive Design**
  - Mobile-friendly interface
  - Touch-optimized for tablets and phones
  - Works on iOS, Android, and desktop browsers

- **Session-Based State Retention**
  - Answers persist when navigating between testlet items
  - State resets on page reload

- **Sample Data**
  - Geography and science questions
  - Reflection text entry question
  - Programming languages multi-select question
  - Sample testlet with all question types

### Security
- WordPress nonce verification on all AJAX calls
- Prepared SQL statements via wpdb
- Input sanitization
- IP address logging for audit trail

### Performance
- Indexed database columns for fast queries
- Composite indexes for common query patterns
- Category denormalization in responses table

