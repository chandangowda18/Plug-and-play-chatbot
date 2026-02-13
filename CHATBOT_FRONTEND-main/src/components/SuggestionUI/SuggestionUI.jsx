import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiStopCircle, FiMinus } from 'react-icons/fi';
import { HiOutlinePaperAirplane, HiOutlineMicrophone } from 'react-icons/hi2';
import { HiOutlineSparkles } from 'react-icons/hi2';
import './SuggestionUI.css';

const SuggestionUI = ({ 
  isOpen, 
  onClose, 
  initialSearchValue = '', 
  onSendMessage,
  isTyping = false,
  onCancelResponse
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [inputValue, setInputValue] = useState(initialSearchValue);
  const [tooltipVisible, setTooltipVisible] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const [micTooltipVisible, setMicTooltipVisible] = useState(false);
  const [micTooltipPos, setMicTooltipPos] = useState({ top: 0, left: 0 });
  const buttonRefs = useRef({});
  const micButtonRef = useRef(null);

  const updateTooltipPosition = (button, index) => {
    const rect = button.getBoundingClientRect();
    const buttonWidth = rect.width;
    
    // Calculate tooltip position
    let left = rect.left + buttonWidth / 2;
    
    // Ensure tooltip stays within viewport
    const tooltipWidth = Math.min(buttonWidth, 300); // Max width for tooltip
    const viewportWidth = window.innerWidth;
    
    if (left + tooltipWidth / 2 > viewportWidth - 10) {
      left = viewportWidth - tooltipWidth / 2 - 10;
    } else if (left - tooltipWidth / 2 < 10) {
      left = tooltipWidth / 2 + 10;
    }
    
    setTooltipPos({
      top: rect.top - 42,
      left: left,
      width: buttonWidth
    });
    setTooltipVisible(index);
  };

  const suggestions = [
    "Want to know more about Talisma",
    "How can Talisma help my business", 
    "Schedule Talisma Agent Demo"
  ];

  const handleSuggestionClick = (suggestion) => {
    setInputValue(suggestion);
    setTimeout(() => {
      const inputElement = document.querySelector('.suggestion-ui-input');
      if (inputElement) {
        inputElement.focus();
      }
    }, 0);
    
    setTimeout(() => {
      onSendMessage(suggestion);
      setInputValue('');
    }, 100);
  };

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const handleClear = () => {
    setInputValue('');
  };

  // const handleMouseEnter = (index) => {
  //   const button = buttonRefs.current[index];
  //   if (button) {
  //     const textSpan = button.querySelector('.suggestion-ui-text');
  //     if (textSpan) {
  //       const isOverflowing = textSpan.scrollWidth > textSpan.clientWidth;
  //       if (isOverflowing) {
  //         const rect = button.getBoundingClientRect();
  //         setTooltipPos({
  //           top: rect.top - 42,
  //           left: rect.left + rect.width / 2
  //         });
  //         setTooltipVisible(index);
  //       }
  //     }
  //   }
  // };

  // const handleMouseLeave = () => {
  //   setTooltipVisible(null);
  // };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="suggestion-ui-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="suggestion-ui-container"
            initial={{ y: 100, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 100, opacity: 0, scale: 0.95 }}
            transition={{ 
              type: 'spring', 
              stiffness: 280, 
              damping: 24
            }}
            onClick={(e) => e.stopPropagation()} 
          >
            <div className="suggestion-ui-header">
              <button className="suggestion-ui-close-btn" onClick={onClose}>
                <FiMinus />
              </button>
            </div>

            <div className="suggestion-ui-content">
              {/* Title Section */}
              <motion.div 
                className="suggestion-ui-title-section"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <h2 className="suggestion-ui-title" style={{ color: '#6748BF', textShadow: '0 4px 8px rgba(0,0,0,0.15)', fontWeight: '600' }}>Need support? <span className="gradient-text" style={{ fontSize: 'inherit', fontWeight: '600' }}>TalismaAgent</span> is here to help.</h2>
              </motion.div>

              {/* Suggestions */}
              <motion.div 
                className="suggestion-ui-suggestions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {suggestions.map((text, index) => (
                  <div key={index} className="suggestion-ui-button-wrapper">
                    <motion.button
                      ref={(el) => buttonRefs.current[index] = el}
                      className="suggestion-ui-suggestion-btn"
                      onMouseEnter={(e) => {
                        updateTooltipPosition(e.currentTarget, index);
                      }}
                      onMouseLeave={() => setTooltipVisible(null)}
                      onFocus={(e) => {
                        updateTooltipPosition(e.currentTarget, index);
                      }}
                      onBlur={() => setTooltipVisible(null)}
                      onClick={() => handleSuggestionClick(text)}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                    >
                      <HiOutlineSparkles className="suggestion-ui-sparkle-icon" />
                      <span className="suggestion-ui-text">{text}</span>
                    </motion.button>
                    
                    {/* Tooltip */}
                    <AnimatePresence>
                      {tooltipVisible === index && (
                        <motion.div
                          className="suggestion-ui-tooltip"
                          style={{
                            top: `${tooltipPos.top}px`,
                            left: `${tooltipPos.left}px`,
                            minWidth: `${tooltipPos.width}px`,
                            transform: 'translateX(-50%)'
                          }}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.2 }}
                        >
                          {text}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </motion.div>

              {/* Search Bar */}
              <motion.div 
                className="suggestion-ui-input-section"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className={`suggestion-ui-search-bar ${isSearchFocused ? 'focused' : ''}`}>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask me about products and features..."
                    className="suggestion-ui-input"
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                  />
                  <AnimatePresence>
                    {inputValue && (
                      <motion.button
                        type="button"
                        onClick={handleClear}
                        className="suggestion-ui-clear-btn"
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
                  <button 
                    className="suggestion-ui-mic-btn"
                    title="Voice input"
                  >
                    <HiOutlineMicrophone />
                  </button>
                </div>
                <button 
                  className="suggestion-ui-send-btn"
                  onClick={isTyping ? onCancelResponse : handleSend}
                  disabled={isTyping ? false : !inputValue.trim()}
                >
                  {isTyping ? <FiStopCircle /> : <HiOutlinePaperAirplane />}
                </button>
              </motion.div>

              {/* Footer */}
              <motion.div 
                className="suggestion-ui-footer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SuggestionUI;