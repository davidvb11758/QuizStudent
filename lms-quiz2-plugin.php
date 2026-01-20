<?php
/**
 * Plugin Name: LMS Quiz 2 Simple
 * Plugin URI: https://example.com
 * Description: Simple multiple choice quiz system for WordPress with GeneratePress integration
 * Version: 1.0.0
 * Author: Your Name
 * Author URI: https://example.com
 * License: GPL v2 or later
 * Text Domain: lms-quiz2
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

class LMS_Quiz2_Simple {
    
    private $db_prefix = 'wp3a_';
    private $table_prefix = 'lms_quiz2_';
    
    public function __construct() {
        // Enqueue scripts and styles
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        
        // Register shortcode
        add_shortcode('lms_quiz2', array($this, 'quiz_shortcode'));
        
        // AJAX handlers
        add_action('wp_ajax_lms_quiz2_submit', array($this, 'handle_quiz_submit'));
        add_action('wp_ajax_nopriv_lms_quiz2_submit', array($this, 'handle_quiz_submit'));
        
        add_action('wp_ajax_lms_quiz2_load', array($this, 'handle_quiz_load'));
        add_action('wp_ajax_nopriv_lms_quiz2_load', array($this, 'handle_quiz_load'));
        
        add_action('wp_ajax_lms_quiz2_submit_dragdrop', array($this, 'handle_dragdrop_submit'));
        add_action('wp_ajax_nopriv_lms_quiz2_submit_dragdrop', array($this, 'handle_dragdrop_submit'));
    }
    
    /**
     * Enqueue scripts and styles
     */
    public function enqueue_scripts() {
        wp_enqueue_style(
            'lms-quiz2-style',
            plugin_dir_url(__FILE__) . 'css/lms-quiz2.css',
            array(),
            '1.0.0'
        );
        
        wp_enqueue_script(
            'lms-quiz2-script',
            plugin_dir_url(__FILE__) . 'js/lms-quiz2.js',
            array('jquery'),
            '1.0.0',
            true
        );
        
        // Localize script with AJAX URL and nonce
        wp_localize_script('lms-quiz2-script', 'lmsQuiz2Ajax', array(
            'ajaxurl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('lms_quiz2_nonce')
        ));
    }
    
    /**
     * Quiz shortcode handler
     * Usage: [lms_quiz2 user_id="1" item_id="1"] or [lms_quiz2 user_id="1" testlet_id="1"]
     */
    public function quiz_shortcode($atts) {
        $atts = shortcode_atts(array(
            'user_id' => get_current_user_id(),
            'item_id' => 0,
            'testlet_id' => 0
        ), $atts);
        
        $user_id = intval($atts['user_id']);
        $item_id = intval($atts['item_id']);
        $testlet_id = intval($atts['testlet_id']);
        
        // If user_id is 0, get current user
        if ($user_id == 0) {
            $user_id = get_current_user_id();
        }
        
        // Validate that either item_id or testlet_id is specified
        if ($item_id == 0 && $testlet_id == 0) {
            return '<div class="lms-quiz2-error">Error: No item ID or testlet ID specified.</div>';
        }
        
        ob_start();
        ?>
        <div class="lms-quiz2-container" 
             data-item-id="<?php echo esc_attr($item_id); ?>" 
             data-testlet-id="<?php echo esc_attr($testlet_id); ?>" 
             data-user-id="<?php echo esc_attr($user_id); ?>">
            <div class="lms-quiz2-loading">Loading quiz...</div>
            <div class="lms-quiz2-content" style="display:none;">
                <div class="lms-quiz2-testlet-header" style="display:none;">
                    <h2 class="lms-quiz2-testlet-title"></h2>
                    <p class="lms-quiz2-testlet-description"></p>
                    <div class="lms-quiz2-progress"></div>
                </div>
                <div class="lms-quiz2-question"></div>
                <div class="lms-quiz2-options"></div>
                <div class="lms-quiz2-submit-wrapper">
                    <button type="button" class="lms-quiz2-submit-btn" disabled>Submit Answer</button>
                </div>
                <div class="lms-quiz2-feedback"></div>
                <div class="lms-quiz2-navigation" style="display:none;">
                    <button type="button" class="lms-quiz2-nav-btn lms-quiz2-prev-btn" disabled>← Previous</button>
                    <button type="button" class="lms-quiz2-nav-btn lms-quiz2-next-btn" disabled>Next →</button>
                </div>
                <div class="lms-quiz2-attempts"></div>
            </div>
        </div>
        <?php
        return ob_get_clean();
    }
    
    /**
     * AJAX handler to load quiz data
     */
    public function handle_quiz_load() {
        check_ajax_referer('lms_quiz2_nonce', 'nonce');
        
        global $wpdb;
        $item_id = intval($_POST['item_id']);
        $testlet_id = intval($_POST['testlet_id']);
        $user_id = intval($_POST['user_id']);
        $reset = isset($_POST['reset']) ? intval($_POST['reset']) : 0;
        
        $response_data = array();
        
        // If testlet_id is provided, load testlet data
        if ($testlet_id > 0) {
            $testlets_table = $this->db_prefix . $this->table_prefix . 'testlets';
            $testlet_items_table = $this->db_prefix . $this->table_prefix . 'testlet_items';
            
            // Get testlet info
            $testlet = $wpdb->get_row($wpdb->prepare(
                "SELECT * FROM `{$testlets_table}` WHERE testlet_id = %d AND status = 'active'",
                $testlet_id
            ));
            
            if (!$testlet) {
                wp_send_json_error(array('message' => 'Testlet not found.'));
            }
            
            // Strip slashes from testlet text fields
            $testlet->testlet_name = stripslashes($testlet->testlet_name);
            if (!empty($testlet->testlet_description)) {
                $testlet->testlet_description = stripslashes($testlet->testlet_description);
            }
            
            // Get all items in testlet
            $items_table = $this->db_prefix . $this->table_prefix . 'items';
            $testlet_items = $wpdb->get_results($wpdb->prepare(
                "SELECT i.item_id, i.question_text, i.question_type, i.points, ti.item_order 
                 FROM `{$testlet_items_table}` ti
                 JOIN `{$items_table}` i ON ti.item_id = i.item_id
                 WHERE ti.testlet_id = %d AND i.status = 'active'
                 ORDER BY ti.item_order ASC",
                $testlet_id
            ));
            
            if (empty($testlet_items)) {
                wp_send_json_error(array('message' => 'No items found in testlet.'));
            }
            
            // Strip slashes from testlet items question text
            foreach ($testlet_items as $testlet_item) {
                $testlet_item->question_text = stripslashes($testlet_item->question_text);
            }
            
            $response_data['testlet'] = $testlet;
            $response_data['testlet_items'] = $testlet_items;
            $response_data['is_testlet'] = true;
            
            // If specific item_id is requested within testlet, use it; otherwise use first item
            if ($item_id == 0) {
                $item_id = $testlet_items[0]->item_id;
            }
        }
        
        // Get specific quiz item
        $items_table = $this->db_prefix . $this->table_prefix . 'items';
        $item = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM `{$items_table}` WHERE item_id = %d AND status = 'active'",
            $item_id
        ));
        
        if (!$item) {
            wp_send_json_error(array('message' => 'Quiz item not found.'));
        }
        
        // Strip slashes from text fields to prevent displaying backslashes before apostrophes
        $item->question_text = stripslashes($item->question_text);
        if (!empty($item->question_description)) {
            $item->question_description = stripslashes($item->question_description);
        }
        
        // Parse text_entry_config if it exists
        $text_entry_config = null;
        if ($item->question_type === 'text_entry' && !empty($item->text_entry_config)) {
            $text_entry_config = json_decode(stripslashes($item->text_entry_config), true);
            // Strip slashes from each prompt to prevent displaying backslashes before apostrophes/quotes
            if ($text_entry_config && isset($text_entry_config['entries']) && is_array($text_entry_config['entries'])) {
                foreach ($text_entry_config['entries'] as &$entry) {
                    if (isset($entry['prompt'])) {
                        $entry['prompt'] = stripslashes($entry['prompt']);
                    }
                }
                unset($entry); // Unset reference
            }
        }
        
        // Get options (for multiple choice questions)
        $options_table = $this->db_prefix . $this->table_prefix . 'options';
        $options = $wpdb->get_results($wpdb->prepare(
            "SELECT option_id, option_text, option_order FROM `{$options_table}` 
             WHERE item_id = %d ORDER BY option_order ASC",
            $item_id
        ));
        
        // Strip slashes from option text
        foreach ($options as $option) {
            $option->option_text = stripslashes($option->option_text);
        }
        
        // Get drag & drop data if question type is dragdrop1
        $dragdrop_config = null;
        $draggable_objects = array();
        $dropzones = array();
        
        if ($item->question_type === 'dragdrop1') {
            // Get drag & drop configuration
            $config_table = $this->db_prefix . $this->table_prefix . 'dragdrop_config';
            $dragdrop_config = $wpdb->get_row($wpdb->prepare(
                "SELECT config_id, item_id, layout_type, max_width, draggables_title, dropzones_title FROM `{$config_table}` WHERE item_id = %d",
                $item_id
            ));
            
            // Strip slashes from config titles
            if ($dragdrop_config) {
                $dragdrop_config->draggables_title = stripslashes($dragdrop_config->draggables_title);
                $dragdrop_config->dropzones_title = stripslashes($dragdrop_config->dropzones_title);
            }
            
            // Get draggable objects
            $draggables_table = $this->db_prefix . $this->table_prefix . 'draggable_objects';
            $draggable_objects = $wpdb->get_results($wpdb->prepare(
                "SELECT draggable_id, object_text, correct_dropzone_id, object_order 
                 FROM `{$draggables_table}` 
                 WHERE item_id = %d 
                 ORDER BY object_order ASC",
                $item_id
            ));
            
            // Strip slashes from draggable object text
            foreach ($draggable_objects as $obj) {
                $obj->object_text = stripslashes($obj->object_text);
            }
            
            // Get dropzones
            $dropzones_table = $this->db_prefix . $this->table_prefix . 'dropzones';
            $dropzones = $wpdb->get_results($wpdb->prepare(
                "SELECT dropzone_id, zone_label, allows_multiple, zone_order 
                 FROM `{$dropzones_table}` 
                 WHERE item_id = %d 
                 ORDER BY zone_order ASC",
                $item_id
            ));
            
            // Strip slashes from dropzone labels
            foreach ($dropzones as $zone) {
                $zone->zone_label = stripslashes($zone->zone_label);
            }
        }
        
        // Get attempt count
        $responses_table = $this->db_prefix . $this->table_prefix . 'responses';
        $attempt_count = $wpdb->get_var($wpdb->prepare(
            "SELECT COUNT(*) FROM `{$responses_table}` WHERE user_id = %d AND item_id = %d",
            $user_id,
            $item_id
        ));
        
        // Get user's previous attempts
        $attempts = $wpdb->get_results($wpdb->prepare(
            "SELECT attempt_number, points_earned, is_correct, responded_at 
             FROM `{$responses_table}` 
             WHERE user_id = %d AND item_id = %d 
             ORDER BY attempt_number DESC 
             LIMIT 5",
            $user_id,
            $item_id
        ));
        
        // If reset flag is set, don't load previous responses (initial page load)
        if ($reset) {
            $response_data['item'] = $item;
            $response_data['options'] = $options;
            $response_data['attempt_count'] = 0;
            $response_data['attempts'] = array();
            $response_data['last_correct'] = false;
            $response_data['last_selected_option_id'] = null;
            $response_data['last_selected_options'] = null;
            $response_data['last_text_response'] = null;
            
            // Add drag & drop data if applicable
            if ($item->question_type === 'dragdrop1') {
                $response_data['dragdrop_config'] = $dragdrop_config;
                $response_data['draggable_objects'] = $draggable_objects;
                $response_data['dropzones'] = $dropzones;
            }
            
            // Add text entry config if applicable
            if ($item->question_type === 'text_entry' && $text_entry_config) {
                $response_data['text_entry_config'] = $text_entry_config;
            }
        } else {
            // Get last response to determine if user got it correct and which option/text they submitted
            $last_response = $wpdb->get_row($wpdb->prepare(
                "SELECT is_correct, selected_option_id, selected_options_json, text_response FROM `{$responses_table}` 
                 WHERE user_id = %d AND item_id = %d 
                 ORDER BY attempt_number DESC 
                 LIMIT 1",
                $user_id,
                $item_id
            ));
            
            $response_data['item'] = $item;
            $response_data['options'] = $options;
            $response_data['attempt_count'] = intval($attempt_count);
            $response_data['attempts'] = $attempts;
            $response_data['last_correct'] = ($last_response && $last_response->is_correct == 1);
            $response_data['last_selected_option_id'] = ($last_response && $last_response->selected_option_id ? intval($last_response->selected_option_id) : null);
            $response_data['last_selected_options'] = ($last_response && $last_response->selected_options_json ? json_decode($last_response->selected_options_json, true) : null);
            $response_data['last_text_response'] = ($last_response && $last_response->text_response ? stripslashes($last_response->text_response) : null);
            
            // Add drag & drop data if applicable
            if ($item->question_type === 'dragdrop1') {
                $response_data['dragdrop_config'] = $dragdrop_config;
                $response_data['draggable_objects'] = $draggable_objects;
                $response_data['dropzones'] = $dropzones;
            }
            
            // Add text entry config if applicable
            if ($item->question_type === 'text_entry' && $text_entry_config) {
                $response_data['text_entry_config'] = $text_entry_config;
            }
        }
        
        wp_send_json_success($response_data);
    }
    
    /**
     * AJAX handler to submit quiz response
     */
    public function handle_quiz_submit() {
        check_ajax_referer('lms_quiz2_nonce', 'nonce');
        
        global $wpdb;
        
        $item_id = intval($_POST['item_id']);
        $user_id = intval($_POST['user_id']);
        $testlet_id = isset($_POST['testlet_id']) ? intval($_POST['testlet_id']) : 0;
        $selected_option_id = isset($_POST['selected_option_id']) ? intval($_POST['selected_option_id']) : 0;
        $selected_options = isset($_POST['selected_options']) ? $_POST['selected_options'] : array();
        $text_response = isset($_POST['text_response']) ? sanitize_textarea_field($_POST['text_response']) : '';
        $text_responses = isset($_POST['text_responses']) ? $_POST['text_responses'] : array();
        
        // Validate basic inputs
        if (!$item_id || !$user_id) {
            wp_send_json_error(array('message' => 'Invalid submission data.'));
        }
        
        // Get item details
        $items_table = $this->db_prefix . $this->table_prefix . 'items';
        $item = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM `{$items_table}` WHERE item_id = %d",
            $item_id
        ));
        
        if (!$item) {
            wp_send_json_error(array('message' => 'Item not found.'));
        }
        
        // Get item_category
        $item_category = $item->item_category;
        
        // Get testlet_category if testlet_id is provided
        $testlet_category = null;
        if ($testlet_id > 0) {
            $testlets_table = $this->db_prefix . $this->table_prefix . 'testlets';
            $testlet = $wpdb->get_row($wpdb->prepare(
                "SELECT testlet_category FROM `{$testlets_table}` WHERE testlet_id = %d",
                $testlet_id
            ));
            if ($testlet) {
                $testlet_category = $testlet->testlet_category;
            }
        }
        
        $is_correct = 0;
        $points_earned = 0;
        $responses_table = $this->db_prefix . $this->table_prefix . 'responses';
        $selected_options_json = null;
        
        // Handle different question types
        if ($item->question_type === 'text_entry') {
            // Text entry - no correct/incorrect, 0 points
            
            // Check if this is a multi-entry text item
            if (!empty($item->text_entry_config)) {
                $config = json_decode($item->text_entry_config, true);
                
                if ($config && isset($config['entries']) && is_array($config['entries'])) {
                    // Multi-entry text item
                    if (empty($text_responses) || !is_array($text_responses)) {
                        wp_send_json_error(array('message' => 'Please enter your response(s).'));
                    }
                    
                    // Validate required entries
                    $combined_text = array();
                    $entry_count = count($config['entries']);
                    
                    // Check for max_length configuration
                    $max_length = isset($config['max_length']) ? intval($config['max_length']) : null;
                    
                    for ($i = 0; $i < $entry_count; $i++) {
                        $entry_config = $config['entries'][$i];
                        $is_required = isset($entry_config['required']) && $entry_config['required'];
                        $entry_text = isset($text_responses[$i]) ? sanitize_textarea_field($text_responses[$i]) : '';
                        
                        // Check required field validation
                        if ($is_required && empty(trim($entry_text))) {
                            wp_send_json_error(array('message' => 'Please complete all required text entries.'));
                        }
                        
                        // Validate max_length if set
                        if ($max_length && strlen($entry_text) > $max_length) {
                            wp_send_json_error(array('message' => sprintf('Text entry cannot exceed %d characters.', $max_length)));
                        }
                        
                        // Add to combined text with prefix
                        if (!empty(trim($entry_text))) {
                            $combined_text[] = '[Entry ' . ($i + 1) . '] ' . $entry_text;
                        }
                    }
                    
                    // Combine all entries
                    $text_response = implode("\n\n", $combined_text);
                    
                    if (empty($text_response)) {
                        wp_send_json_error(array('message' => 'Please enter at least one response.'));
                    }
                } else {
                    // Single text entry (legacy or no config)
                    if (empty($text_response)) {
                        wp_send_json_error(array('message' => 'Please enter a response.'));
                    }
                    
                    // Check for max_length configuration even for single entry
                    if (!empty($item->text_entry_config)) {
                        $single_config = json_decode($item->text_entry_config, true);
                        if ($single_config && isset($single_config['max_length'])) {
                            $max_length = intval($single_config['max_length']);
                            if (strlen($text_response) > $max_length) {
                                wp_send_json_error(array('message' => sprintf('Text entry cannot exceed %d characters.', $max_length)));
                            }
                        }
                    }
                }
            } else {
                // Single text entry (no config)
                if (empty($text_response)) {
                    wp_send_json_error(array('message' => 'Please enter a response.'));
                }
            }
            
            $is_correct = 0; // Not applicable for text entry
            $points_earned = 0;
            
        } elseif ($item->question_type === 'mc-multi-select') {
            // Multiple choice - multiple selection
            if (empty($selected_options) || !is_array($selected_options)) {
                wp_send_json_error(array('message' => 'Please select at least one option.'));
            }
            
            // Sanitize selected options to integers
            $selected_options = array_map('intval', $selected_options);
            
            // Get all options for this item
            $options_table = $this->db_prefix . $this->table_prefix . 'options';
            $all_options = $wpdb->get_results($wpdb->prepare(
                "SELECT option_id, is_correct FROM `{$options_table}` WHERE item_id = %d",
                $item_id
            ));
            
            if (!$all_options) {
                wp_send_json_error(array('message' => 'No options found for this item.'));
            }
            
            // Build arrays of correct and incorrect option IDs
            $correct_option_ids = array();
            $all_option_ids = array();
            foreach ($all_options as $option) {
                $all_option_ids[] = intval($option->option_id);
                if (intval($option->is_correct) === 1) {
                    $correct_option_ids[] = intval($option->option_id);
                }
            }
            
            // Validate that all selected options are valid
            foreach ($selected_options as $opt_id) {
                if (!in_array($opt_id, $all_option_ids)) {
                    wp_send_json_error(array('message' => 'Invalid option selected.'));
                }
            }
            
            // Sort arrays for comparison
            sort($selected_options);
            sort($correct_option_ids);
            
            // Check if selected options exactly match correct options
            $is_correct = ($selected_options === $correct_option_ids) ? 1 : 0;
            $points_earned = $is_correct ? intval($item->points) : 0;
            
            // Store selected options as JSON
            $selected_options_json = json_encode($selected_options);
            
        } else {
            // Multiple choice - single selection
            if (!$selected_option_id) {
                wp_send_json_error(array('message' => 'Please select an option.'));
            }
            
            $options_table = $this->db_prefix . $this->table_prefix . 'options';
            $selected_option = $wpdb->get_row($wpdb->prepare(
                "SELECT * FROM `{$options_table}` WHERE option_id = %d AND item_id = %d",
                $selected_option_id,
                $item_id
            ));
            
            if (!$selected_option) {
                wp_send_json_error(array('message' => 'Invalid option selected.'));
            }
            
            $is_correct = intval($selected_option->is_correct);
            $points_earned = $is_correct ? intval($item->points) : 0;
        }
        
        // Get next attempt number
        $attempt_number = $wpdb->get_var($wpdb->prepare(
            "SELECT COALESCE(MAX(attempt_number), 0) + 1 FROM `{$responses_table}` 
             WHERE user_id = %d AND item_id = %d",
            $user_id,
            $item_id
        ));
        
        // Get user's IP address
        $ip_address = $this->get_user_ip();
        
        // Insert response
        $inserted = $wpdb->insert(
            $responses_table,
            array(
                'user_id' => $user_id,
                'item_id' => $item_id,
                'selected_option_id' => $selected_option_id ? $selected_option_id : null,
                'selected_options_json' => $selected_options_json,
                'text_response' => $text_response ? $text_response : null,
                'item_category' => $item_category,
                'testlet_category' => $testlet_category,
                'attempt_number' => $attempt_number,
                'points_earned' => $points_earned,
                'is_correct' => $is_correct,
                'ip_address' => $ip_address
            ),
            array('%d', '%d', '%d', '%s', '%s', '%s', '%s', '%d', '%d', '%d', '%s')
        );
        
        if ($inserted === false) {
            wp_send_json_error(array('message' => 'Failed to save response.'));
        }
        
        // Prepare response based on question type
        if ($item->question_type === 'text_entry') {
            wp_send_json_success(array(
                'is_text_entry' => true,
                'points_earned' => $points_earned,
                'attempt_number' => $attempt_number,
                'text_response' => $text_response
            ));
        } elseif ($item->question_type === 'mc-multi-select') {
            wp_send_json_success(array(
                'is_multi_select' => true,
                'is_correct' => $is_correct,
                'points_earned' => $points_earned,
                'attempt_number' => $attempt_number,
                'selected_options' => $selected_options
            ));
        } else {
            // Get the correct option text for feedback
            $options_table = $this->db_prefix . $this->table_prefix . 'options';
            $correct_option = $wpdb->get_row($wpdb->prepare(
                "SELECT option_text FROM `{$options_table}` 
                 WHERE item_id = %d AND is_correct = 1 LIMIT 1",
                $item_id
            ));
            
            wp_send_json_success(array(
                'is_correct' => $is_correct,
                'points_earned' => $points_earned,
                'attempt_number' => $attempt_number,
                'correct_answer' => $correct_option->option_text,
                'selected_text' => $selected_option->option_text
            ));
        }
    }
    
    /**
     * AJAX handler to submit drag & drop response
     */
    public function handle_dragdrop_submit() {
        check_ajax_referer('lms_quiz2_nonce', 'nonce');
        
        global $wpdb;
        
        $item_id = intval($_POST['item_id']);
        $user_id = intval($_POST['user_id']);
        $testlet_id = isset($_POST['testlet_id']) ? intval($_POST['testlet_id']) : 0;
        $dragdrop_response = isset($_POST['dragdrop_response']) ? sanitize_text_field($_POST['dragdrop_response']) : '';
        $is_correct = isset($_POST['is_correct']) ? intval($_POST['is_correct']) : 0;
        
        // Validate basic inputs
        if (!$item_id || !$user_id || empty($dragdrop_response)) {
            wp_send_json_error(array('message' => 'Invalid submission data.'));
        }
        
        // Get item details
        $items_table = $this->db_prefix . $this->table_prefix . 'items';
        $item = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM `{$items_table}` WHERE item_id = %d",
            $item_id
        ));
        
        if (!$item || $item->question_type !== 'dragdrop1') {
            wp_send_json_error(array('message' => 'Invalid drag & drop item.'));
        }
        
        // Get item_category
        $item_category = $item->item_category;
        
        // Get testlet_category if testlet_id is provided
        $testlet_category = null;
        if ($testlet_id > 0) {
            $testlets_table = $this->db_prefix . $this->table_prefix . 'testlets';
            $testlet = $wpdb->get_row($wpdb->prepare(
                "SELECT testlet_category FROM `{$testlets_table}` WHERE testlet_id = %d",
                $testlet_id
            ));
            if ($testlet) {
                $testlet_category = $testlet->testlet_category;
            }
        }
        
        $points_earned = $is_correct ? intval($item->points) : 0;
        $responses_table = $this->db_prefix . $this->table_prefix . 'responses';
        
        // Get next attempt number
        $attempt_number = $wpdb->get_var($wpdb->prepare(
            "SELECT COALESCE(MAX(attempt_number), 0) + 1 FROM `{$responses_table}` 
             WHERE user_id = %d AND item_id = %d",
            $user_id,
            $item_id
        ));
        
        // Get user's IP address
        $ip_address = $this->get_user_ip();
        
        // Insert response
        $inserted = $wpdb->insert(
            $responses_table,
            array(
                'user_id' => $user_id,
                'item_id' => $item_id,
                'selected_option_id' => null,
                'selected_options_json' => null,
                'text_response' => null,
                'dragdrop_response_json' => $dragdrop_response,
                'item_category' => $item_category,
                'testlet_category' => $testlet_category,
                'attempt_number' => $attempt_number,
                'points_earned' => $points_earned,
                'is_correct' => $is_correct,
                'ip_address' => $ip_address
            ),
            array('%d', '%d', '%d', '%s', '%s', '%s', '%s', '%s', '%d', '%d', '%d', '%s')
        );
        
        if ($inserted === false) {
            wp_send_json_error(array('message' => 'Failed to save response.'));
        }
        
        wp_send_json_success(array(
            'is_correct' => $is_correct,
            'points_earned' => $points_earned,
            'attempt_number' => $attempt_number
        ));
    }
    
    /**
     * Get user's IP address
     */
    private function get_user_ip() {
        if (!empty($_SERVER['HTTP_CLIENT_IP'])) {
            $ip = $_SERVER['HTTP_CLIENT_IP'];
        } elseif (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
            $ip = $_SERVER['HTTP_X_FORWARDED_FOR'];
        } else {
            $ip = $_SERVER['REMOTE_ADDR'];
        }
        return $ip;
    }
}

// Initialize the plugin
new LMS_Quiz2_Simple();


