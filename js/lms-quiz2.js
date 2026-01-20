/**
 * LMS Quiz 2 Simple - Frontend JavaScript
 * Handles quiz loading, user interaction, and AJAX submissions with testlet support
 */

(function($) {
    'use strict';
    
    class LMSQuiz2 {
        constructor(container) {
            this.container = $(container);
            this.itemId = this.container.data('item-id');
            this.testletId = this.container.data('testlet-id');
            this.userId = this.container.data('user-id');
            this.selectedOptionId = null;
            this.selectedOptions = []; // For multi-select questions
            
            // Testlet specific properties
            this.isTestlet = false;
            this.testletItems = [];
            this.currentItemIndex = 0;
            this.testletData = null;
            
            // Session tracking - track which items have been answered in THIS session
            this.sessionAnsweredItems = {};
            
            this.init();
        }
        
        init() {
            this.loadQuiz(null, true); // Initial load with reset flag
            this.bindEvents();
        }
        
        /**
         * Load quiz data via AJAX
         */
        loadQuiz(specificItemId = null, isInitialLoad = false) {
            const itemToLoad = specificItemId || this.itemId;
            
            $.ajax({
                url: lmsQuiz2Ajax.ajaxurl,
                type: 'POST',
                data: {
                    action: 'lms_quiz2_load',
                    nonce: lmsQuiz2Ajax.nonce,
                    item_id: itemToLoad,
                    testlet_id: this.testletId,
                    user_id: this.userId,
                    reset: isInitialLoad ? 1 : 0
                },
                success: (response) => {
                    if (response.success) {
                        this.renderQuiz(response.data);
                    } else {
                        this.showError(response.data.message || 'Failed to load quiz.');
                    }
                },
                error: () => {
                    this.showError('Network error. Please try again.');
                }
            });
        }
        
    /**
     * Render quiz HTML
     */
    renderQuiz(data) {
        const { item, options, attempt_count, attempts, is_testlet, testlet, testlet_items, last_correct, last_selected_option_id, last_selected_options, last_text_response, dragdrop_config, draggable_objects, dropzones, text_entry_config } = data;
        
        // Debug: Always log item info
        console.log('Quiz2SIMPLE - renderQuiz called for item_id:', item ? item.item_id : 'NO ITEM');
        console.log('Quiz2SIMPLE - question_type:', item ? item.question_type : 'NO ITEM');
        console.log('Quiz2SIMPLE - text_entry_config exists?', !!text_entry_config);
        console.log('Quiz2SIMPLE - text_entry_config value:', text_entry_config);
            
            // Debug: Log full data for text_entry items
            if (item && item.question_type === 'text_entry') {
                console.log('Quiz2SIMPLE - Full data object:', data);
                console.log('Quiz2SIMPLE - text_entry_config from destructure:', text_entry_config);
            }
            
            // Store testlet data if this is a testlet
            if (is_testlet) {
                this.isTestlet = true;
                this.testletData = testlet;
                this.testletItems = testlet_items;
                
                // Find current item index
                this.currentItemIndex = this.testletItems.findIndex(ti => ti.item_id == item.item_id);
                if (this.currentItemIndex === -1) this.currentItemIndex = 0;
                
                // Update current item ID
                this.itemId = item.item_id;
                
                // Render testlet header
                this.renderTestletHeader();
            }
            
            // Hide loading, show content
            this.container.find('.lms-quiz2-loading').hide();
            this.container.find('.lms-quiz2-content').show();
            
            // Render question
            this.container.find('.lms-quiz2-question').html(
                `<h3 class="lms-quiz2-question-text">${item.question_text}</h3>`
            );
            
            // Render input based on question type
            if (item.question_type === 'dragdrop1') {
                // Render drag & drop interface
                this.renderDragDrop(dragdrop_config, draggable_objects, dropzones);
            } else if (item.question_type === 'text_entry') {
                // Render text entry box(es)
                const $optionsContainer = this.container.find('.lms-quiz2-options');
                $optionsContainer.empty();
                
                // Check if multi-entry config exists
                if (text_entry_config && text_entry_config.entries && text_entry_config.entries.length > 0) {
                    // Multi-entry text - build using jQuery DOM methods to safely handle special characters
                    const $wrapper = $('<div>').addClass('lms-quiz2-multi-text-entry-wrapper');
                    
                    // Debug: Log text_entry_config to console
                    console.log('Quiz2SIMPLE - text_entry_config:', text_entry_config);
                    console.log('Quiz2SIMPLE - mode:', text_entry_config.mode);
                    console.log('Quiz2SIMPLE - max_length:', text_entry_config.max_length);
                    console.log('Quiz2SIMPLE - layout:', text_entry_config.layout);
                    
                    // Read configuration: mode, max_length, and layout
                    const isShortMode = text_entry_config.mode === 'short';
                    // Use max_length if explicitly set (including 0), otherwise default based on mode
                    let maxLength = 1000;
                    if (text_entry_config.max_length !== undefined && text_entry_config.max_length !== null) {
                        maxLength = parseInt(text_entry_config.max_length, 10);
                    } else if (isShortMode) {
                        // If mode is short but max_length not set, default to 20
                        maxLength = 20;
                    }
                    const isTwoColumnLayout = text_entry_config.layout && text_entry_config.layout.type === 'two-column';
                    const questionWidth = (isTwoColumnLayout && text_entry_config.layout.column_widths && text_entry_config.layout.column_widths.question) 
                        ? text_entry_config.layout.column_widths.question 
                        : 70;
                    const answerWidth = (isTwoColumnLayout && text_entry_config.layout.column_widths && text_entry_config.layout.column_widths.answer) 
                        ? text_entry_config.layout.column_widths.answer 
                        : 30;
                    
                    console.log('Quiz2SIMPLE - Parsed config - isShortMode:', isShortMode, 'maxLength:', maxLength, 'isTwoColumnLayout:', isTwoColumnLayout);
                    
                    text_entry_config.entries.forEach((entry, index) => {
                        const position = entry.position || 'top';
                        // Get prompt and ensure it's a string, handling any escaped characters
                        let prompt = String(entry.prompt || '');
                        // Remove any remaining backslashes before apostrophes/quotes that might have slipped through
                        prompt = prompt.replace(/\\(['"])/g, '$1');
                        // Also handle any HTML entity encoding issues for both single and double quotes
                        prompt = prompt.replace(/&#039;/g, "'").replace(/&apos;/g, "'").replace(/&quot;/g, '"');
                        const isRequired = entry.required === true; // Strict boolean check
                        
                        // Build the entry group using jQuery DOM methods
                        const $entryGroup = $('<div>').addClass('lms-quiz2-text-entry-group')
                            .attr('data-entry-index', index)
                            .attr('data-position', position);
                        
                        // Apply two-column layout class and styles if configured
                        if (isTwoColumnLayout) {
                            $entryGroup.addClass('two-column-layout');
                            // Apply inline styles for column widths
                            $entryGroup.css('--question-width', questionWidth + '%');
                            $entryGroup.css('--answer-width', answerWidth + '%');
                        }
                        
                        // Build prompt div
                        const $promptDiv = $('<div>').addClass('text-entry-prompt');
                        $promptDiv.html(prompt); // Use .html() to safely insert HTML content
                        if (isRequired) {
                            $promptDiv.append(' <span class="text-entry-required">*</span>');
                        }
                        
                        // Build textarea with dynamic maxlength
                        const placeholderText = maxLength === 20 
                            ? `Enter your response (up to ${maxLength} characters)...`
                            : `Enter your response (up to ${maxLength} characters)...`;
                        const $textarea = $('<textarea>')
                            .addClass('lms-quiz2-text-entry')
                            .attr('data-entry-index', index)
                            .attr('data-required', isRequired)
                            .attr('data-max-length', maxLength)
                            .attr('maxlength', maxLength)
                            .attr('placeholder', placeholderText);
                        
                        // Add short-answer class for styling if short mode
                        if (isShortMode) {
                            $textarea.addClass('short-answer-mode');
                        }
                        
                        // Build character count with dynamic max
                        const $charCount = $('<div>').addClass('lms-quiz2-char-count')
                            .attr('data-max-length', maxLength);
                        $charCount.html('<span class="char-current" data-entry-index="' + index + '">0</span> / ' + maxLength + ' characters');
                        
                        // Assemble based on position and layout
                        if (isTwoColumnLayout) {
                            // Two-column layout: always use horizontal layout regardless of position setting
                            const $layoutDiv = $('<div>').addClass('text-entry-layout-two-column');
                            $layoutDiv.append($promptDiv);
                            $layoutDiv.append($textarea);
                            $entryGroup.append($layoutDiv);
                        } else if (position === 'left') {
                            // Horizontal layout: prompt on left, textarea on right
                            const $layoutDiv = $('<div>').addClass('text-entry-layout-left');
                            $layoutDiv.append($promptDiv);
                            $layoutDiv.append($textarea);
                            $entryGroup.append($layoutDiv);
                        } else {
                            // Vertical layout: prompt on top, textarea below
                            $entryGroup.append($promptDiv);
                            $entryGroup.append($textarea);
                        }
                        
                        $entryGroup.append($charCount);
                        $wrapper.append($entryGroup);
                    });
                    
                    $optionsContainer.append($wrapper);
                } else {
                    // Single text entry (legacy)
                    // Check for max_length in text_entry_config even for single entry
                    console.log('Quiz2SIMPLE - Single entry - text_entry_config:', text_entry_config);
                    const maxLength = (text_entry_config && text_entry_config.max_length !== undefined && text_entry_config.max_length !== null) 
                        ? parseInt(text_entry_config.max_length, 10) 
                        : 1000;
                    const isShortMode = text_entry_config && text_entry_config.mode === 'short';
                    console.log('Quiz2SIMPLE - Single entry - maxLength:', maxLength, 'isShortMode:', isShortMode);
                    
                    const $wrapper = $('<div>').addClass('lms-quiz2-text-entry-wrapper');
                    const $textarea = $('<textarea>')
                        .addClass('lms-quiz2-text-entry')
                        .attr('name', 'quiz_text')
                        .attr('data-max-length', maxLength)
                        .attr('maxlength', maxLength)
                        .attr('placeholder', `Enter your response here (up to ${maxLength} characters)...`);
                    
                    // Add short-answer class for styling if short mode
                    if (isShortMode) {
                        $textarea.addClass('short-answer-mode');
                    }
                    
                    const $charCount = $('<div>').addClass('lms-quiz2-char-count')
                        .attr('data-max-length', maxLength);
                    $charCount.html('<span class="char-current">0</span> / ' + maxLength + ' characters');
                    $wrapper.append($textarea);
                    $wrapper.append($charCount);
                    $optionsContainer.append($wrapper);
                }
            } else if (item.question_type === 'mc-multi-select') {
                // Render multiple choice options with checkboxes
                let optionsHtml = '<div class="lms-quiz2-options-list">';
                options.forEach(option => {
                    optionsHtml += `
                        <div class="lms-quiz2-option" data-option-id="${option.option_id}">
                            <label>
                                <input type="checkbox" name="quiz_option_multi" value="${option.option_id}">
                                <span class="lms-quiz2-option-text">${option.option_text}</span>
                            </label>
                        </div>
                    `;
                });
                optionsHtml += '</div>';
                this.container.find('.lms-quiz2-options').html(optionsHtml);
            } else {
                // Render multiple choice options with radio buttons
                let optionsHtml = '<div class="lms-quiz2-options-list">';
                options.forEach(option => {
                    optionsHtml += `
                        <div class="lms-quiz2-option" data-option-id="${option.option_id}">
                            <label>
                                <input type="radio" name="quiz_option" value="${option.option_id}">
                                <span class="lms-quiz2-option-text">${option.option_text}</span>
                            </label>
                        </div>
                    `;
                });
                optionsHtml += '</div>';
                this.container.find('.lms-quiz2-options').html(optionsHtml);
            }
            
            // Reset submit button state properly (except for drag & drop which enables it)
            if (item.question_type !== 'dragdrop1') {
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', true).text('Submit Answer');
            }
            
            // Clear feedback
            this.container.find('.lms-quiz2-feedback').empty();
            
            // Show navigation for testlets
            if (this.isTestlet) {
                this.updateNavigation();
                this.container.find('.lms-quiz2-navigation').show();
            }
            
            // Do NOT render attempt history
            
            // Store if last attempt was correct
            this.lastCorrect = last_correct;
            
            // Check if this item was answered in the CURRENT session
            const answeredInSession = this.sessionAnsweredItems[item.item_id];
            
            // Only restore state if item was answered in THIS session
            if (answeredInSession) {
                if (item.question_type === 'dragdrop1' && answeredInSession.isDragDrop) {
                    // Restore drag & drop state
                    const placements = answeredInSession.placements;
                    const isCorrect = answeredInSession.isCorrect;
                    
                    // Wait for drag & drop to be fully rendered, then restore placements
                    setTimeout(() => {
                        // Restore each draggable object to its previous location
                        Object.keys(placements).forEach(draggableId => {
                            const dropzoneId = placements[draggableId];
                            const $draggable = this.container.find(`.dd-draggable[data-draggable-id="${draggableId}"]`);
                            
                            if (dropzoneId !== null) {
                                // Move to dropzone
                                const $dropzone = this.container.find(`.dd-dropzone[data-dropzone-id="${dropzoneId}"]`);
                                const dropzoneContent = $dropzone.find('.dd-dropzone-content');
                                dropzoneContent.append($draggable);
                            }
                            // If null, object stays in pool (already there)
                        });
                        
                        // Re-check and show feedback
                        this.restoreDragDropFeedback(isCorrect);
                    }, 100);
                } else if (item.question_type === 'text_entry') {
                    // Restore text response
                    const textarea = this.container.find('.lms-quiz2-text-entry');
                    textarea.val(answeredInSession.textResponse);
                    textarea.prop('disabled', true);
                    
                    // Update character count for all entries
                    const $textareas = this.container.find('.lms-quiz2-text-entry');
                    $textareas.each((i, el) => {
                        const $el = $(el);
                        const entryIndex = $el.data('entry-index');
                        const textValue = $el.val();
                        const charCount = textValue.length;
                        
                        if (entryIndex !== undefined) {
                            // Multi-entry: update specific counter
                            this.container.find(`.char-current[data-entry-index="${entryIndex}"]`).text(charCount);
                        } else {
                            // Single entry: update single counter
                            this.container.find('.char-current').text(charCount);
                        }
                    });
                    
                    // Show submitted feedback
                    let feedbackHtml = `
                        <div class="lms-quiz2-feedback-box text-submitted">
                            <div class="feedback-content">
                                <svg class="feedback-icon-svg submitted-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                                </svg>
                                <span class="feedback-text">Response was submitted.</span>
                            </div>
                        </div>
                    `;
                    this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
                    this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
                } else if (item.question_type === 'mc-multi-select') {
                    // Restore multi-select checkboxes
                    if (answeredInSession.selectedOptions && answeredInSession.selectedOptions.length > 0) {
                        answeredInSession.selectedOptions.forEach(optId => {
                            const checkbox = this.container.find(`input[name="quiz_option_multi"][value="${optId}"]`);
                            checkbox.prop('checked', true);
                            checkbox.closest('.lms-quiz2-option').addClass('selected');
                        });
                        
                        // Store the selected options
                        this.selectedOptions = answeredInSession.selectedOptions;
                        
                        if (answeredInSession.isCorrect) {
                            // Show correct feedback
                            let feedbackHtml = `
                                <div class="lms-quiz2-feedback-box correct">
                                    <div class="feedback-content">
                                        <svg class="feedback-icon-svg correct-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                                        </svg>
                                        <span class="feedback-text">Correct!</span>
                                    </div>
                                </div>
                            `;
                            this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
                            this.container.find('input[name="quiz_option_multi"]').prop('disabled', true);
                            this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
                        } else {
                            // Show incorrect feedback with retry option
                            let feedbackHtml = `
                                <div class="lms-quiz2-feedback-box incorrect">
                                    <div class="feedback-content">
                                        <svg class="feedback-icon-svg incorrect-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
                                        </svg>
                                        <span class="feedback-text">Sorry that is incorrect</span>
                                    </div>
                                    <button type="button" class="lms-quiz2-retry-btn">Retry</button>
                                </div>
                            `;
                            this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
                            this.container.find('input[name="quiz_option_multi"]').prop('disabled', true);
                            this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
                        }
                    }
                } else {
                    // Select the option that was answered in this session (single select)
                    const optionToSelect = this.container.find(`input[name="quiz_option"][value="${answeredInSession.selectedOptionId}"]`);
                    optionToSelect.prop('checked', true);
                    optionToSelect.closest('.lms-quiz2-option').addClass('selected');
                    
                    // Store the selected option ID
                    this.selectedOptionId = answeredInSession.selectedOptionId;
                    
                    if (answeredInSession.isCorrect) {
                        // Show correct feedback
                        let feedbackHtml = `
                            <div class="lms-quiz2-feedback-box correct">
                                <div class="feedback-content">
                                    <svg class="feedback-icon-svg correct-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                                    </svg>
                                    <span class="feedback-text">Correct!</span>
                                </div>
                            </div>
                        `;
                        this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
                        this.container.find('input[name="quiz_option"]').prop('disabled', true);
                        this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
                    } else {
                        // Show incorrect feedback with retry option
                        let feedbackHtml = `
                            <div class="lms-quiz2-feedback-box incorrect">
                                <div class="feedback-content">
                                    <svg class="feedback-icon-svg incorrect-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
                                    </svg>
                                    <span class="feedback-text">Sorry that is incorrect</span>
                                </div>
                                <button type="button" class="lms-quiz2-retry-btn">Retry</button>
                            </div>
                        `;
                        this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
                        this.container.find('input[name="quiz_option"]').prop('disabled', true);
                        this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
                    }
                }
            }
        }
        
        /**
         * Render drag & drop interface
         */
        renderDragDrop(config, draggableObjects, dropzones) {
            const layoutClass = config.layout_type === 'top-bottom' ? 'layout-top-bottom' : 'layout-two-column';
            const draggablesTitle = config.draggables_title || 'Draggable Objects';
            const dropzonesTitle = config.dropzones_title || 'Drop Zones';
            
            let html = `<div class="lms-quiz2-dragdrop-container ${layoutClass}" style="max-width: ${config.max_width}px;">`;
            
            // Objects section
            html += '<div class="dd-objects-section">';
            html += `<div class="dd-section-title">${draggablesTitle}</div>`;
            html += '<div class="dd-objects-pool" id="dd-objects-pool">';
            
            // Render draggable objects
            draggableObjects.forEach(obj => {
                html += `<div class="dd-draggable" data-draggable-id="${obj.draggable_id}" data-correct-dropzone="${obj.correct_dropzone_id}">${obj.object_text}</div>`;
            });
            
            html += '</div></div>';
            
            // Dropzones section
            html += '<div class="dd-dropzones-section">';
            html += `<div class="dd-section-title">${dropzonesTitle}</div>`;
            html += '<div class="dd-dropzones-container">';
            
            // Render dropzones
            dropzones.forEach(zone => {
                html += `<div class="dd-dropzone" data-dropzone-id="${zone.dropzone_id}" data-allows-multiple="${zone.allows_multiple}">`;
                html += `<div class="dd-dropzone-header">${zone.zone_label}</div>`;
                html += '<div class="dd-dropzone-content"></div>';
                html += '</div>';
            });
            
            html += '</div></div>';
            html += '</div>';
            
            this.container.find('.lms-quiz2-options').html(html);
            
            // Initialize drag & drop functionality
            this.initDragDrop();
            
            // Enable submit button and set text
            this.container.find('.lms-quiz2-submit-btn').prop('disabled', false).text('Submit Answer');
        }
        
        /**
         * Initialize drag & drop functionality
         */
        initDragDrop() {
            let dragged = null;
            let ghost = null;
            let dragStartParent = null;
            let isDraggingEnabled = true;
            
            const moveGhost = (x, y) => {
                if (!ghost) return;
                ghost.style.left = x + 'px';
                ghost.style.top = y + 'px';
            };
            
            const updatePoolState = () => {
                const pool = this.container.find('#dd-objects-pool');
                if (pool.find('.dd-draggable').length === 0) {
                    pool.addClass('empty');
                } else {
                    pool.removeClass('empty');
                }
            };
            
            // Bind drag events to all draggable objects
            const bindDraggableEvents = (item) => {
                item.on('pointerdown', (e) => {
                    // Don't allow dragging if disabled
                    if (!isDraggingEnabled || item.hasClass('disabled')) {
                        return;
                    }
                    
                    dragStartParent = item.parent()[0];
                    dragged = item[0];
                    
                    try { 
                        dragged.setPointerCapture(e.pointerId); 
                    } catch (err) {}
                    
                    // Create ghost
                    ghost = dragged.cloneNode(true);
                    ghost.classList.add('dd-ghost');
                    document.body.appendChild(ghost);
                    moveGhost(e.clientX, e.clientY);
                });
                
                item.on('pointermove', (e) => {
                    if (!ghost || !isDraggingEnabled) return;
                    moveGhost(e.clientX, e.clientY);
                });
                
                item.on('pointerup', (e) => {
                    if (!dragged || !isDraggingEnabled) {
                        if (ghost) {
                            ghost.remove();
                            ghost = null;
                        }
                        dragged = null;
                        return;
                    }
                    
                    const under = document.elementFromPoint(e.clientX, e.clientY);
                    const dropzone = under ? $(under).closest('.dd-dropzone') : null;
                    const pool = this.container.find('#dd-objects-pool');
                    
                    if (dropzone && dropzone.length > 0) {
                        const allowsMultiple = dropzone.data('allows-multiple') === 1;
                        const dropzoneContent = dropzone.find('.dd-dropzone-content');
                        
                        // If single-object dropzone and already has an object
                        if (!allowsMultiple && dropzoneContent.find('.dd-draggable').length > 0) {
                            // Move existing object back to pool
                            const existingObj = dropzoneContent.find('.dd-draggable').first();
                            pool.append(existingObj);
                        }
                        
                        // Add dragged object to dropzone
                        dropzoneContent.append($(dragged));
                        
                        // Remove drag-over class
                        dropzone.removeClass('drag-over');
                    } else {
                        // Drop back to pool
                        pool.append($(dragged));
                    }
                    
                    // Clear feedback when objects are moved
                    this.container.find('.lms-quiz2-feedback').empty();
                    this.container.find('.dd-draggable').removeClass('correct incorrect');
                    
                    // Update pool state
                    updatePoolState();
                    
                    // Clean up
                    if (ghost) {
                        ghost.remove();
                        ghost = null;
                    }
                    dragged = null;
                    dragStartParent = null;
                });
            };
            
            // Bind events to all draggable objects
            this.container.find('.dd-draggable').each((i, el) => {
                bindDraggableEvents($(el));
            });
            
            // Handle drag-over effect for dropzones
            this.container.find('.dd-dropzone').on('pointerenter', function() {
                if (ghost) {
                    $(this).addClass('drag-over');
                }
            }).on('pointerleave', function() {
                $(this).removeClass('drag-over');
            });
            
            // Store reference to disable dragging function
            this.disableDragDrop = () => {
                isDraggingEnabled = false;
                this.container.find('.dd-draggable').addClass('disabled');
            };
            
            this.enableDragDrop = () => {
                isDraggingEnabled = true;
                this.container.find('.dd-draggable').removeClass('disabled');
            };
            
            // Initial pool state
            updatePoolState();
        }
        
        /**
         * Submit drag & drop answer
         */
        submitDragDropAnswer() {
            let allCorrect = true;
            let anyPlaced = false;
            
            // Check each draggable object
            this.container.find('.dd-draggable').each((i, el) => {
                const $el = $(el);
                const correctDropzoneId = $el.data('correct-dropzone');
                const currentDropzone = $el.closest('.dd-dropzone');
                
                // Remove previous feedback
                $el.removeClass('correct incorrect');
                
                if (currentDropzone.length > 0) {
                    anyPlaced = true;
                    const currentDropzoneId = currentDropzone.data('dropzone-id');
                    
                    if (currentDropzoneId === correctDropzoneId) {
                        $el.addClass('correct');
                    } else {
                        $el.addClass('incorrect');
                        allCorrect = false;
                    }
                } else {
                    // Object is still in pool - incorrect
                    allCorrect = false;
                }
            });
            
            const isCorrect = allCorrect && anyPlaced;
            
            // Display feedback using same style as multiple choice
            let feedbackHtml = '<div class="lms-quiz2-feedback-box ' + (isCorrect ? 'correct' : 'incorrect') + '">';
            
            if (isCorrect) {
                feedbackHtml += `
                    <div class="feedback-content">
                        <svg class="feedback-icon-svg correct-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                        </svg>
                        <span class="feedback-text">Correct!</span>
                    </div>
                `;
                
                // Disable dragging and submit button
                if (this.disableDragDrop) {
                    this.disableDragDrop();
                }
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
            } else {
                feedbackHtml += `
                    <div class="feedback-content">
                        <svg class="feedback-icon-svg incorrect-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
                        </svg>
                        <span class="feedback-text">Sorry that is incorrect</span>
                    </div>
                `;
                
                // No retry button - keep submit button enabled and dragging enabled
                // Students can continue dragging and re-submit
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', false);
            }
            
            feedbackHtml += '</div>';
            
            this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
            
            // Track this item as answered in the current session for drag & drop
            // Store current placements for restoration when navigating in testlets
            const currentPlacements = {};
            this.container.find('.dd-draggable').each((i, el) => {
                const $el = $(el);
                const draggableId = $el.data('draggable-id');
                const currentDropzone = $el.closest('.dd-dropzone');
                
                if (currentDropzone.length > 0) {
                    currentPlacements[draggableId] = currentDropzone.data('dropzone-id');
                } else {
                    currentPlacements[draggableId] = null; // In pool
                }
            });
            
            this.sessionAnsweredItems[this.itemId] = {
                isDragDrop: true,
                isCorrect: isCorrect,
                placements: currentPlacements
            };
            
            // Save response
            this.saveDragDropResponse(isCorrect);
        }
        
        /**
         * Restore drag & drop feedback after navigation
         */
        restoreDragDropFeedback(isCorrect) {
            // Check each draggable object and apply correct/incorrect classes
            this.container.find('.dd-draggable').each((i, el) => {
                const $el = $(el);
                const correctDropzoneId = $el.data('correct-dropzone');
                const currentDropzone = $el.closest('.dd-dropzone');
                
                $el.removeClass('correct incorrect');
                
                if (currentDropzone.length > 0) {
                    const currentDropzoneId = currentDropzone.data('dropzone-id');
                    
                    if (currentDropzoneId === correctDropzoneId) {
                        $el.addClass('correct');
                    } else {
                        $el.addClass('incorrect');
                    }
                }
            });
            
            // Display feedback
            let feedbackHtml = '<div class="lms-quiz2-feedback-box ' + (isCorrect ? 'correct' : 'incorrect') + '">';
            
            if (isCorrect) {
                feedbackHtml += `
                    <div class="feedback-content">
                        <svg class="feedback-icon-svg correct-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                        </svg>
                        <span class="feedback-text">Correct!</span>
                    </div>
                `;
                
                // Disable dragging and submit button
                if (this.disableDragDrop) {
                    this.disableDragDrop();
                }
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
            } else {
                feedbackHtml += `
                    <div class="feedback-content">
                        <svg class="feedback-icon-svg incorrect-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
                        </svg>
                        <span class="feedback-text">Sorry that is incorrect</span>
                    </div>
                `;
                
                // Keep submit button enabled and dragging enabled
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', false);
            }
            
            feedbackHtml += '</div>';
            this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
        }
        
        /**
         * Save drag & drop response
         */
        saveDragDropResponse(isCorrect) {
            // Collect current state
            const responseData = {};
            
            this.container.find('.dd-draggable').each((i, el) => {
                const $el = $(el);
                const draggableId = $el.data('draggable-id');
                const currentDropzone = $el.closest('.dd-dropzone');
                
                if (currentDropzone.length > 0) {
                    responseData[draggableId] = currentDropzone.data('dropzone-id');
                } else {
                    responseData[draggableId] = null; // In pool
                }
            });
            
            // Submit via AJAX
            $.ajax({
                url: lmsQuiz2Ajax.ajaxurl,
                type: 'POST',
                data: {
                    action: 'lms_quiz2_submit_dragdrop',
                    nonce: lmsQuiz2Ajax.nonce,
                    item_id: this.itemId,
                    user_id: this.userId,
                    testlet_id: this.testletId || 0,
                    dragdrop_response: JSON.stringify(responseData),
                    is_correct: isCorrect ? 1 : 0
                },
                success: (response) => {
                    // Response saved successfully
                    console.log('Drag & drop response saved');
                },
                error: () => {
                    console.error('Failed to save drag & drop response');
                }
            });
        }
        
        /**
         * Render testlet header
         */
        renderTestletHeader() {
            if (!this.isTestlet) return;
            
            // Hide the testlet header section completely
            const header = this.container.find('.lms-quiz2-testlet-header');
            header.hide();
        }
        
        /**
         * Update navigation buttons state
         */
        updateNavigation() {
            if (!this.isTestlet) return;
            
            const prevBtn = this.container.find('.lms-quiz2-prev-btn');
            const nextBtn = this.container.find('.lms-quiz2-next-btn');
            
            // Enable/disable previous button
            if (this.currentItemIndex > 0) {
                prevBtn.prop('disabled', false);
            } else {
                prevBtn.prop('disabled', true);
            }
            
            // Enable/disable next button
            if (this.currentItemIndex < this.testletItems.length - 1) {
                nextBtn.prop('disabled', false);
            } else {
                nextBtn.prop('disabled', true);
            }
            
            // Update progress display in navigation area
            const progressHtml = `Item ${this.currentItemIndex + 1} of ${this.testletItems.length}`;
            
            // Remove existing progress if present
            this.container.find('.lms-quiz2-progress-inline').remove();
            
            // Add progress between Previous and Next buttons
            const navContainer = this.container.find('.lms-quiz2-navigation');
            if (navContainer.find('.lms-quiz2-progress-inline').length === 0) {
                navContainer.find('.lms-quiz2-prev-btn').after(
                    `<div class="lms-quiz2-progress-inline">${progressHtml}</div>`
                );
            } else {
                navContainer.find('.lms-quiz2-progress-inline').html(progressHtml);
            }
            
            // Update header (which will hide it)
            this.renderTestletHeader();
        }
        
        /**
         * Render attempt history
         */
        renderAttempts(attempts, totalCount) {
            let attemptsHtml = `<div class="lms-quiz2-attempts-header">Previous Attempts: ${totalCount}</div>`;
            attemptsHtml += '<div class="lms-quiz2-attempts-list">';
            
            attempts.forEach(attempt => {
                const status = attempt.is_correct == 1 ? 'correct' : 'incorrect';
                const icon = attempt.is_correct == 1 ? '✓' : '✗';
                const date = new Date(attempt.responded_at).toLocaleString();
                
                attemptsHtml += `
                    <div class="lms-quiz2-attempt ${status}">
                        <span class="attempt-icon">${icon}</span>
                        <span class="attempt-number">Attempt #${attempt.attempt_number}</span>
                        <span class="attempt-score">${attempt.points_earned} pts</span>
                        <span class="attempt-date">${date}</span>
                    </div>
                `;
            });
            
            attemptsHtml += '</div>';
            this.container.find('.lms-quiz2-attempts').html(attemptsHtml);
        }
        
        /**
         * Bind event handlers
         */
        bindEvents() {
            // Handle radio button option selection
            this.container.on('change', 'input[name="quiz_option"]', (e) => {
                this.selectedOptionId = $(e.target).val();
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', false);
                
                // Remove previous selection highlights
                this.container.find('.lms-quiz2-option').removeClass('selected');
                // Add highlight to selected option
                $(e.target).closest('.lms-quiz2-option').addClass('selected');
            });
            
            // Handle checkbox option selection (multi-select)
            this.container.on('change', 'input[name="quiz_option_multi"]', (e) => {
                // Collect all checked options
                this.selectedOptions = [];
                this.container.find('input[name="quiz_option_multi"]:checked').each((i, el) => {
                    this.selectedOptions.push(parseInt($(el).val()));
                });
                
                // Enable/disable submit button based on selection
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', this.selectedOptions.length === 0);
                
                // Toggle highlight on clicked option
                if ($(e.target).is(':checked')) {
                    $(e.target).closest('.lms-quiz2-option').addClass('selected');
                } else {
                    $(e.target).closest('.lms-quiz2-option').removeClass('selected');
                }
            });
            
            // Handle text entry input
            this.container.on('input', '.lms-quiz2-text-entry', (e) => {
                const $textarea = $(e.target);
                const textValue = $textarea.val();
                const charCount = textValue.length;
                const entryIndex = $textarea.data('entry-index');
                const maxLength = parseInt($textarea.data('max-length') || $textarea.attr('maxlength') || 1000, 10);
                
                // Get the character count element
                let $charCurrent, $charCount;
                if (entryIndex !== undefined) {
                    // Multi-entry: update specific counter
                    $charCurrent = this.container.find(`.char-current[data-entry-index="${entryIndex}"]`);
                    $charCount = $charCurrent.closest('.lms-quiz2-char-count');
                } else {
                    // Single entry: update single counter
                    $charCurrent = this.container.find('.char-current');
                    $charCount = $charCurrent.closest('.lms-quiz2-char-count');
                }
                
                // Update character count display
                $charCurrent.text(charCount);
                
                // Update the "max" part of the display if needed
                const currentDisplay = $charCount.text();
                if (!currentDisplay.includes(maxLength.toString())) {
                    $charCount.html($charCurrent.clone().wrap('<span>').parent().html() + ' / ' + maxLength + ' characters');
                }
                
                // Add visual feedback when approaching/exceeding limit
                $charCount.removeClass('char-warning char-error');
                const percentUsed = (charCount / maxLength) * 100;
                if (charCount >= maxLength) {
                    $charCount.addClass('char-error');
                } else if (percentUsed >= 80) {
                    $charCount.addClass('char-warning');
                }
                
                // Update character count for this specific entry
                if (entryIndex !== undefined) {
                    // Multi-entry: check required fields
                    let hasRequiredText = true;
                    let hasAnyText = false;
                    
                    this.container.find('.lms-quiz2-text-entry').each((i, el) => {
                        const $el = $(el);
                        const isRequired = $el.data('required');
                        const val = $el.val().trim();
                        
                        if (val.length > 0) {
                            hasAnyText = true;
                        }
                        
                        if (isRequired && val.length === 0) {
                            hasRequiredText = false;
                        }
                    });
                    
                    // Enable submit button if all required fields have text
                    this.container.find('.lms-quiz2-submit-btn').prop('disabled', !hasAnyText || !hasRequiredText);
                } else {
                    // Single entry: update single counter
                    this.container.find('.lms-quiz2-submit-btn').prop('disabled', textValue.trim().length === 0);
                }
            });
            
            // Handle submit button
            this.container.on('click', '.lms-quiz2-submit-btn', () => {
                this.submitAnswer();
            });
            
            // Handle retry button
            this.container.on('click', '.lms-quiz2-retry-btn', () => {
                this.resetQuiz();
            });
            
            // Handle navigation - Previous
            this.container.on('click', '.lms-quiz2-prev-btn', () => {
                this.navigatePrevious();
            });
            
            // Handle navigation - Next
            this.container.on('click', '.lms-quiz2-next-btn', () => {
                this.navigateNext();
            });
        }
        
        /**
         * Navigate to previous item in testlet
         */
        navigatePrevious() {
            if (!this.isTestlet || this.currentItemIndex <= 0) return;
            
            this.currentItemIndex--;
            const prevItem = this.testletItems[this.currentItemIndex];
            this.loadQuiz(prevItem.item_id);
        }
        
        /**
         * Navigate to next item in testlet
         */
        navigateNext() {
            if (!this.isTestlet || this.currentItemIndex >= this.testletItems.length - 1) return;
            
            this.currentItemIndex++;
            const nextItem = this.testletItems[this.currentItemIndex];
            this.loadQuiz(nextItem.item_id);
        }
        
        /**
         * Submit answer via AJAX
         */
        submitAnswer() {
            const textarea = this.container.find('.lms-quiz2-text-entry');
            const isTextEntry = textarea.length > 0;
            const isMultiSelect = this.container.find('input[name="quiz_option_multi"]').length > 0;
            const isDragDrop = this.container.find('.lms-quiz2-dragdrop-container').length > 0;
            
            // Handle drag & drop submissions differently
            if (isDragDrop) {
                this.submitDragDropAnswer();
                return;
            }
            
            let submitData = {
                action: 'lms_quiz2_submit',
                nonce: lmsQuiz2Ajax.nonce,
                item_id: this.itemId,
                user_id: this.userId,
                testlet_id: this.testletId || 0
            };
            
            if (isTextEntry) {
                // Check if this is multi-entry or single entry
                const multiEntryWrapper = this.container.find('.lms-quiz2-multi-text-entry-wrapper');
                
                if (multiEntryWrapper.length > 0) {
                    // Multi-entry text
                    const textResponses = [];
                    let hasError = false;
                    let errorMessage = '';
                    
                    this.container.find('.lms-quiz2-text-entry').each((i, el) => {
                        const $el = $(el);
                        const isRequired = $el.data('required');
                        const textValue = $el.val().trim();
                        const maxLength = parseInt($el.data('max-length') || $el.attr('maxlength') || 1000, 10);
                        
                        // Validate required fields
                        if (isRequired && !textValue) {
                            hasError = true;
                            errorMessage = 'Please complete all required text entries.';
                            return false; // Exit loop
                        }
                        
                        // Validate max_length if set (and less than 1000, meaning it was configured)
                        if (maxLength < 1000 && textValue.length > maxLength) {
                            hasError = true;
                            errorMessage = `Text entry cannot exceed ${maxLength} characters.`;
                            return false; // Exit loop
                        }
                        
                        // Add to array (empty strings for optional unfilled fields)
                        textResponses.push($el.val());
                    });
                    
                    if (hasError) {
                        this.showError(errorMessage);
                        return;
                    }
                    
                    // Check if at least one entry has text
                    const hasAnyText = textResponses.some(text => text.trim().length > 0);
                    if (!hasAnyText) {
                        this.showError('Please enter at least one response.');
                        return;
                    }
                    
                    submitData.text_responses = textResponses;
                } else {
                    // Single entry text
                    const textValue = textarea.val().trim();
                    if (!textValue) {
                        this.showError('Please enter a response.');
                        return;
                    }
                    
                    // Validate max_length if set (read from textarea data attribute)
                    const maxLength = parseInt(textarea.data('max-length') || textarea.attr('maxlength') || 1000, 10);
                    if (maxLength < 1000 && textValue.length > maxLength) {
                        this.showError(`Text entry cannot exceed ${maxLength} characters.`);
                        return;
                    }
                    
                    submitData.text_response = textValue;
                }
            } else if (isMultiSelect) {
                if (!this.selectedOptions || this.selectedOptions.length === 0) {
                    this.showError('Please select at least one answer.');
                    return;
                }
                submitData.selected_options = this.selectedOptions;
            } else {
                if (!this.selectedOptionId) {
                    this.showError('Please select an answer.');
                    return;
                }
                submitData.selected_option_id = this.selectedOptionId;
            }
            
            // Disable submit button
            this.container.find('.lms-quiz2-submit-btn').prop('disabled', true).text('Submitting...');
            
            $.ajax({
                url: lmsQuiz2Ajax.ajaxurl,
                type: 'POST',
                data: submitData,
                success: (response) => {
                    if (response.success) {
                        this.showFeedback(response.data);
                    } else {
                        this.showError(response.data.message || 'Failed to submit answer.');
                        this.container.find('.lms-quiz2-submit-btn').prop('disabled', false).text('Submit Answer');
                    }
                },
                error: () => {
                    this.showError('Network error. Please try again.');
                    this.container.find('.lms-quiz2-submit-btn').prop('disabled', false).text('Submit Answer');
                }
            });
        }
        
        /**
         * Show feedback after submission
         */
        showFeedback(data) {
            // Check if this is a text entry response
            if (data.is_text_entry) {
                // Track text entry response in session
                this.sessionAnsweredItems[this.itemId] = {
                    textResponse: data.text_response,
                    isTextEntry: true
                };
                
                // Show submitted feedback
                let feedbackHtml = `
                    <div class="lms-quiz2-feedback-box text-submitted">
                        <div class="feedback-content">
                            <svg class="feedback-icon-svg submitted-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                            </svg>
                            <span class="feedback-text">Response was submitted.</span>
                        </div>
                    </div>
                `;
                
                this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
                
                // Disable textarea
                this.container.find('.lms-quiz2-text-entry').prop('disabled', true);
                
                // Disable submit button
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
            } else if (data.is_multi_select) {
                // Multiple choice - multiple selection response
                const { is_correct, points_earned, attempt_number, selected_options } = data;
                
                // Track this item as answered in the current session
                this.sessionAnsweredItems[this.itemId] = {
                    selectedOptions: selected_options,
                    isCorrect: is_correct
                };
                
                let feedbackHtml = '<div class="lms-quiz2-feedback-box ' + (is_correct ? 'correct' : 'incorrect') + '">';
                
                if (is_correct) {
                    feedbackHtml += `
                        <div class="feedback-content">
                            <svg class="feedback-icon-svg correct-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                            </svg>
                            <span class="feedback-text">Correct!</span>
                        </div>
                    `;
                } else {
                    feedbackHtml += `
                        <div class="feedback-content">
                            <svg class="feedback-icon-svg incorrect-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
                            </svg>
                            <span class="feedback-text">Sorry that is incorrect</span>
                        </div>
                    `;
                    // Only show retry button when incorrect
                    feedbackHtml += `<button type="button" class="lms-quiz2-retry-btn">Retry</button>`;
                }
                
                feedbackHtml += '</div>';
                
                this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
                
                // Disable all checkboxes
                this.container.find('input[name="quiz_option_multi"]').prop('disabled', true);
                
                // Disable submit button
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
                
                // Do NOT highlight the correct answer when incorrect
            } else {
                // Multiple choice - single selection response
                const { is_correct, points_earned, attempt_number, correct_answer, selected_text } = data;
                
                // Track this item as answered in the current session
                this.sessionAnsweredItems[this.itemId] = {
                    selectedOptionId: this.selectedOptionId,
                    isCorrect: is_correct
                };
                
                let feedbackHtml = '<div class="lms-quiz2-feedback-box ' + (is_correct ? 'correct' : 'incorrect') + '">';
                
                if (is_correct) {
                    feedbackHtml += `
                        <div class="feedback-content">
                            <svg class="feedback-icon-svg correct-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                            </svg>
                            <span class="feedback-text">Correct!</span>
                        </div>
                    `;
                } else {
                    feedbackHtml += `
                        <div class="feedback-content">
                            <svg class="feedback-icon-svg incorrect-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"/>
                            </svg>
                            <span class="feedback-text">Sorry that is incorrect</span>
                        </div>
                    `;
                    // Only show retry button when incorrect
                    feedbackHtml += `<button type="button" class="lms-quiz2-retry-btn">Retry</button>`;
                }
                
                feedbackHtml += '</div>';
                
                this.container.find('.lms-quiz2-feedback').html(feedbackHtml);
                
                // Disable all options
                this.container.find('input[name="quiz_option"]').prop('disabled', true);
                
                // Disable submit button
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', true);
                
                // Do NOT highlight the correct answer when incorrect
            }
        }
        
        /**
         * Reset quiz for another attempt
         */
        resetQuiz() {
            const isMultiSelect = this.container.find('input[name="quiz_option_multi"]').length > 0;
            const isDragDrop = this.container.find('.lms-quiz2-dragdrop-container').length > 0;
            
            if (isDragDrop) {
                // For drag & drop: clear feedback and remove correct/incorrect classes
                // Note: No retry button for drag & drop - submit stays enabled
                this.container.find('.lms-quiz2-feedback').empty();
                this.container.find('.dd-draggable').removeClass('correct incorrect');
                
                // Remove this item from session tracking
                delete this.sessionAnsweredItems[this.itemId];
            } else if (isMultiSelect) {
                // For multi-select: keep selections, just enable submit button and clear feedback
                this.container.find('input[name="quiz_option_multi"]').prop('disabled', false);
                
                // Clear feedback
                this.container.find('.lms-quiz2-feedback').empty();
                
                // Enable submit button if there are selections
                const hasSelections = this.container.find('input[name="quiz_option_multi"]:checked').length > 0;
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', !hasSelections).text('Submit Answer');
                
                // Remove this item from session tracking (so it appears fresh)
                delete this.sessionAnsweredItems[this.itemId];
            } else {
                // For single-select: clear selection
                this.selectedOptionId = null;
                this.container.find('input[name="quiz_option"]').prop('checked', false).prop('disabled', false);
                this.container.find('.lms-quiz2-option').removeClass('selected correct-answer');
                
                // Clear feedback
                this.container.find('.lms-quiz2-feedback').empty();
                
                // Reset submit button to initial state
                this.container.find('.lms-quiz2-submit-btn').prop('disabled', true).text('Submit Answer');
                
                // Remove this item from session tracking (so it appears fresh)
                delete this.sessionAnsweredItems[this.itemId];
            }
        }
        
        /**
         * Show error message
         */
        showError(message) {
            this.container.find('.lms-quiz2-loading').hide();
            this.container.find('.lms-quiz2-content').show();
            this.container.find('.lms-quiz2-feedback').html(
                `<div class="lms-quiz2-error">${message}</div>`
            );
        }
    }
    
    // Initialize all quiz containers on page load
    $(document).ready(function() {
        $('.lms-quiz2-container').each(function() {
            new LMSQuiz2(this);
        });
    });
    
})(jQuery);


