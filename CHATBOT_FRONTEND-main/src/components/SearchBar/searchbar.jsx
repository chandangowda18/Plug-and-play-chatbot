import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiSearch } from 'react-icons/fi';
import { HiOutlineSparkles, HiOutlinePaperAirplane } from "react-icons/hi2";
import './SearchBar.css';

const SearchBar = forwardRef(({
  placeholder = 'Ask Talisma Agent',
  onSearch,
  className = '',
  iconPosition = 'center',
  showClearButton = true,
  autoFocus = false,
  disabled = false,
  value,
  onChange,
  onFocus,
  onBlur,
  keepFocused = false,
  forceFocused = false,
  disableSuggestionsOnModuleOpen = false,
  ...props
}, ref) => {
  const [inputValue, setInputValue] = useState(value || '');
  const [isFocused, setIsFocused] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showSparkleIcon, setShowSparkleIcon] = useState(false);
  const [hoveredSuggestion, setHoveredSuggestion] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const internalInputRef = useRef(null);
  const containerRef = useRef(null);
  const shouldKeepSuggestionsVisible = useRef(false);
  const suggestionRefs = useRef([]);
  
  const suggestions = [
    "What kind of customer support and services does Talisma provide to its clients?",
    "What are the advantages of using Talisma in higher education institutions for managing student communication?",
    "How does Talisma integrate with other enterprise systems such as ERP or marketing automation platforms?"
  ];
  
  const inputRef = ref || internalInputRef;

  const isTextTruncated = (element) => {
    if (!element) return false;
    return element.scrollWidth > element.clientWidth;
  };

  useEffect(() => {
    if (forceFocused) {
      shouldKeepSuggestionsVisible.current = true;
      setIsFocused(true);
      setIsExpanded(true);
    } else {
      shouldKeepSuggestionsVisible.current = false;
    }
  }, [forceFocused]);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus, inputRef]);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  useEffect(() => {
    const handleSuggestionUIFocus = (event) => {
      if (event.target.classList.contains('suggestion-ui-input')) {
        setShowSuggestions(false);
        shouldKeepSuggestionsVisible.current = false;
      }
    };

    document.addEventListener('focusin', handleSuggestionUIFocus);
    return () => {
      document.removeEventListener('focusin', handleSuggestionUIFocus);
    };
  }, []);

  // Flip icons every 2 seconds with smooth north-south rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setShowSparkleIcon(prev => !prev);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    if (newValue.trim() && !disableSuggestionsOnModuleOpen && isFocused) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
    
    if (onChange) {
      onChange(newValue);
    }
  };

  const handleFocus = (e) => {
    setIsFocused(true);
    setIsExpanded(true);
    setShowSuggestions(false);
    shouldKeepSuggestionsVisible.current = false;
    if (onFocus) {
      onFocus(e);
    }
  };

  const handleBlur = (e) => {
    if (keepFocused) {
      e.preventDefault();
      return;
    }
    
    if (!shouldKeepSuggestionsVisible.current) {
      setIsFocused(false);
      setShowSuggestions(false);
      if (!inputValue.trim()) {
        setIsExpanded(false);
      }
    }
    
    if (onBlur) {
      onBlur(e);
    }
  };

  const handleClear = () => {
    setInputValue('');
    if (onChange) {
      onChange('');
    }
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInputValue(suggestion);
    setShowSuggestions(false);
    shouldKeepSuggestionsVisible.current = false;
    setHoveredSuggestion(null);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim() && onSearch) {
      setShowSuggestions(false);
      shouldKeepSuggestionsVisible.current = false;
      onSearch(inputValue.trim());
      setInputValue('');
    }
  };

  const handleSuggestionHover = (index, event) => {
    const textElement = suggestionRefs.current[index]?.querySelector('.suggestion-text');
    if (textElement && isTextTruncated(textElement)) {
      const rect = event.currentTarget.getBoundingClientRect();
      const dropdownRect = event.currentTarget.closest('.search-suggestions-dropdown').getBoundingClientRect();
      
      setTooltipPosition({
        top: rect.top - dropdownRect.top - 8,
        left: rect.right - dropdownRect.left - 10, 
        right: 'auto' 
      });
      setHoveredSuggestion(index);
    } else {
      setHoveredSuggestion(null);
    }
  };

  const handleSuggestionLeave = () => {
    setHoveredSuggestion(null);
  };

  return (
    <motion.div
      ref={containerRef}
      className={`search-bar-container ${className}`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      style={{
        display: 'flex',
        justifyContent: iconPosition === 'center' ? 'center' : 'flex-start',
        width: '100%',
        padding: iconPosition === 'center' ? '20px 0' : '0',
        position: 'relative',
      }}
    >
      <motion.div
        className="search-bar-wrapper"
        animate={{
          width: isExpanded ? '100%' : iconPosition === 'center' ? '400px' : '100%',
          maxWidth: isExpanded ? '680px' : iconPosition === 'center' ? '400px' : '100%',
        }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <div className="search-form">
          <motion.div
            className={`search-input-container ${isFocused ? 'focused' : ''} ${disabled ? 'disabled' : ''}`}
            whileHover={!disabled ? { scale: 1.01, y: -2 } : {}}
            whileTap={!disabled ? { scale: 0.99 } : {}}
          >
            <motion.div
              className="search-icon"
              animate={{
                scale: isFocused ? 1.1 : 1,
              }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              style={{ perspective: '1200px' }}
            >
              <AnimatePresence mode="wait">
                {showSparkleIcon ? (
                  <motion.div
                    key="sparkle"
                    initial={{ rotateX: -90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    exit={{ rotateX: 90, opacity: 0 }}
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                  >
                    <HiOutlineSparkles className="icon-search" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="search"
                    initial={{ rotateX: -90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    exit={{ rotateX: 90, opacity: 0 }}
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                  >
                    <FiSearch className="icon-search" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                }
              }}
              placeholder={placeholder}
              disabled={disabled}
              className="search-input"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              {...props}
            />

            <AnimatePresence>
              {showClearButton && inputValue && (
                <motion.button
                  type="button"
                  onClick={handleClear}
                  className="clear-button"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <FiX className="icon-clear" />
                </motion.button>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {inputValue && (
                <motion.button
                  type="submit"
                  className="submit-button"
                  onClick={handleSubmit}
                  initial={{ opacity: 0, x: 20, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20, scale: 0.8 }}
                  whileHover={{ scale: 1.05, y: -1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <HiOutlinePaperAirplane className="icon-submit" />
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>

          <AnimatePresence>
            {showSuggestions && (isFocused || forceFocused) && (
              <motion.div
                className="search-suggestions-dropdown"
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {suggestions.map((suggestion, index) => (
                  <motion.button
                    key={index}
                    ref={(el) => (suggestionRefs.current[index] = el)}
                    className="search-suggestion-item"
                    type="button"
                    onClick={() => handleSuggestionClick(suggestion)}
                    onMouseEnter={(e) => handleSuggestionHover(index, e)}
                    onMouseLeave={handleSuggestionLeave}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                    whileHover={{ scale: 1.01, backgroundColor: 'rgba(124, 58, 237, 0.08)' }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <HiOutlineSparkles className="suggestion-sparkle-icon" />
                    <span className="suggestion-text">{suggestion}</span>
                  </motion.button>
                ))}
                
                <AnimatePresence>
                  {hoveredSuggestion !== null && (
                    <motion.div
                      className="suggestion-tooltip"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 5 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: 'absolute',
                        top: `${tooltipPosition.top}px`,
                      }}
                    >
                      {suggestions[hoveredSuggestion]}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
});

SearchBar.displayName = 'SearchBar';
export default SearchBar;