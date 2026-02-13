import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronUp, FiChevronDown, FiRefreshCw, FiMaximize2, FiMinimize2, FiMinus, FiStopCircle, FiX } from 'react-icons/fi';
import { HiOutlineSparkles, HiOutlineMicrophone, HiOutlinePaperAirplane } from "react-icons/hi2";
import chatService from '../../services/chatService';
import SuggestionUI from '../SuggestionUI/SuggestionUI';
import './ChatInteraction.css';

const ChatInteraction = ({
  isOpen = false,
  onClose,
  onSendMessage,
  onNewChat,
  messages = [],
  placeholder = 'Type your message...',
  disabled = false,
  className = '',
  title = 'Talisma Agent',
  subtitle = 'I\'m here to help you',
  width = '100%',
  maxWidth = '1200px',
  height = 'auto',
  maxHeight = '90vh',
  onCloseCompletely,
  onReturnToSuggestionUI,
  showWelcome = false,
  isTyping = false,
  onSetIsTyping,
  ...props
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isDocked, setIsDocked] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(null);
  const [tooltipPos, setTooltipPos] = useState();
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const suggestionButtonRefs = useRef({});

  const toggleSuggestions = () => {
    setShowSuggestions(!showSuggestions);
  };

  const suggestions = [
    "Want to know more about Talisma",
    "How can Talisma help my business", 
    "Schedule Talisma Agent Demo"
  ];

  const containerClasses = [
    'chat-interaction-container',
    isDocked ? 'docked' : '',
    disabled ? 'disabled' : '',
    className
  ].filter(Boolean).join(' ');

  const lastMessageId = useRef(null);
  
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.id !== lastMessageId.current) {
        lastMessageId.current = lastMessage.id;
        scrollToBottom();
      }
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scrollToBottom = (instant = false) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: instant ? 'auto' : 'smooth',
        block: 'end'
      });
    }
  };
  
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToBottom(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleMouseEnter = (index) => {
    const button = suggestionButtonRefs.current[index];
    if (button) {
      const textSpan = button.querySelector('.chat-suggestion-text');
      if (textSpan) {
        const isOverflowing = textSpan.scrollWidth > textSpan.clientWidth;
        if (isOverflowing) {
          const rect = button.getBoundingClientRect();
          const buttonCenter = rect.left + (rect.width / 2);
          setTooltipPos({
            top: rect.top - 42, 
            left: buttonCenter,
            width: rect.width
          });
          setTooltipVisible(index);
        }
      }
    }
  };
  const handleMouseLeave = () => {
    setTooltipVisible(null);
  };

  const handleSuggestionClick = (suggestion) => {
    setInputValue(suggestion);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 0);
    
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  const handleSendMessage = async () => {
    if (inputValue.trim() && !disabled) {
      const message = {
        id: Date.now(),
        text: inputValue.trim(),
        sender: 'user',
        timestamp: new Date(),
      };
      
      if (onSendMessage) {
        onSendMessage(message);
      }
      
      setInputValue('');
      if (onSetIsTyping) onSetIsTyping(true);
      
      const botMessage = {
        id: Date.now() + 1,
        text: '',
        sender: 'bot',
        timestamp: new Date(),
      };
      
      if (onSendMessage) {
        onSendMessage(botMessage);
      }
      
      let fullResponse = '';
 
      chatService.streamMessage({
        query: message.text,
        userId: 'talisma',
        onMessage: (data) => {
          fullResponse += data;
          if (onSendMessage) {
            onSendMessage({ ...botMessage, text: fullResponse });
          }
        },
        onError: (err) => {
          console.error('Error getting chat response:', err);
          if (onSendMessage) {
            onSendMessage({ ...botMessage, text: 'Sorry, I encountered an error. Please try again.', isError: true });
          }
          if (onSetIsTyping) onSetIsTyping(false);
        },
        onDone: () => {
          if (onSendMessage) {
            onSendMessage({ ...botMessage, text: fullResponse, showActions: true });
          }
          if (onSetIsTyping) onSetIsTyping(false);
        }
    });
    }
  };
 
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleToggleDock = () => {
    setIsDocked(!isDocked);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    }
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const handleClose = () => {
    if (isDocked) {
      if (onCloseCompletely) {
        onCloseCompletely();
      }
    } else {
      if (onReturnToSuggestionUI) {
        onReturnToSuggestionUI();
      } else if (onClose) {
        onClose();
      }
    }
  };

  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat();
    }
    setInputValue('');
    if (onSetIsTyping) onSetIsTyping(false);
  };

  const handleCancelResponse = () => {
    const wasStreaming = chatService.cancelStream();
    if (wasStreaming && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.sender === 'bot') {
        const cancellationMessage = {
          id: Date.now(),
          text: 'Response cancelled by user.',
          sender: 'bot',
          timestamp: new Date(),
          isCancelled: true
        };
        
        if (onSendMessage) {
          onSendMessage({
            ...lastMessage,
            text: lastMessage.text || ''
          });
          onSendMessage(cancellationMessage);
        }
      }
    }
    if (onSetIsTyping) onSetIsTyping(false);
  };
 
  // const handleActionClick = (actionText) => {
  //    const message = {
  //     id: Date.now(),
  //     text: actionText,
  //     sender: 'user',
  //     timestamp: new Date(),
  //   };
    
  //   if (onSendMessage) {
  //     onSendMessage(message);
  //   }
    
  //   if (onSetIsTyping) onSetIsTyping(true);
    
  //   const botMessage = {  
  //     id: Date.now() + 1,
  //     text: '',
  //     sender: 'bot',
  //     timestamp: new Date(),
  //   };
    
  //   if (onSendMessage) {
  //     onSendMessage(botMessage);
  //   }
 
  //   let fullResponse = '';
 
  //   chatService.streamMessage({
  //     query: message.text,
  //     userId: 'talisma',
  //     onMessage: (data) => {
  //       fullResponse += data;
  //       if (onSendMessage) {
  //         onSendMessage({ ...botMessage, text: fullResponse });
  //       }
  //     },
  //     onError: (err) => {
  //       console.error('Error getting chat response:', err);
  //       if (onSendMessage) {
  //         onSendMessage({ ...botMessage, text: 'Sorry, I encountered an error. Please try again.', isError: true });
  //       }
  //       if (onSetIsTyping) onSetIsTyping(false);
  //     },
  //     onDone: () => {
  //       if (onSendMessage) {
  //         onSendMessage({ ...botMessage, text: fullResponse, showActions: true });
  //       }
  //       if (onSetIsTyping) onSetIsTyping(false);
  //     }
  //   });
  // };
 
  const formatTime = (date) => {
    if (!date) {
      return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = (message) => {
    const isUser = message.sender === 'user';
    
    if (!isUser && (!message.text || message.text.trim() === '')) {
      return null;
    }
    
    if (isUser) {
      return (
        <motion.div
          key={message.id}
          className="chat-user-message"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="user-message-bubble">{message.text}</div>
          <div className="user-message-info">
            <span className="user-name">You</span>
            <span className="message-separator">•</span>
            <span className="sent-time">Sent: {formatTime(message.timestamp || new Date())}</span>
          </div>
        </motion.div>
      );
    } else {
      return (
        <motion.div
          key={message.id}
          className="chat-bot-message"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="bot-avatar">
            <HiOutlineSparkles className="bot-icon" />
          </div>
          <div className="bot-message-content">
            <div className={`bot-message-text ${
              message.isCancelled || message.text === 'Response cancelled by user.' ? 'cancelled-message' : 
              message.isError || message.text === 'Sorry, I encountered an error. Please try again.' ? 'error-message' : 
              ''
            }`}>{message.text}</div>
            <div className="bot-message-timestamp">
              {title} • {formatTime(message.timestamp || new Date())}
            </div>
          </div>
        </motion.div>
      );
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="chat-interaction-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={containerClasses}
            style={{ width, maxWidth, height, maxHeight }}
            initial={{ y: 50, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 50, opacity: 0, scale: 0.95 }}
            transition={{ 
              type: 'spring', 
              stiffness: 300, 
              damping: 25
            }}
            onClick={(e) => e.stopPropagation()}
            {...props}
          >
            {/* Header Section*/}
            <div className="chat-header">
              <div className="header-title-area">
                <div className="header-logo">
                  <HiOutlineSparkles className="header-logo-icon" />
                </div>
                <div className="header-text">
                  <h3 className="header-title">Talisma Agent</h3>
                  <div className="header-status">
                    <div className="status-dot"></div>
                    <span>Active</span>
                  </div>
                </div>
              </div>
              <div className="header-controls">
                <button className="header-control-btn" onClick={handleNewChat} title="Start New Chat">
                  <FiRefreshCw />
                </button>
                <button className="header-control-btn" onClick={handleToggleDock}>
                  {isDocked ? <FiMaximize2 /> : <FiMinimize2 />}
                </button>
                <button className="header-control-btn" onClick={handleClose}>
                  <FiMinus />
                </button>
              </div>
            </div>
            
          
            <div className="chat-messages-container">
              <div className="chat-messages">
                {/* Date Display */}
                {messages.length > 0 && (
                  <div className="chat-date-display">
                    {formatDate(messages[0].timestamp)}
                  </div>
                )}
                
                {/* Welcome Section */}
                {/* {showWelcome && (
                  <div className="welcome-section">
                    <div className="welcome-title">
                      Need support?
                      <br />
                      <span className="suggestion-ui-highlight">TalismaAgent</span> is here to help.
                    </div>
                  </div>
                )} */}
                
                {/* Regular Messages */}
                {messages.map(renderMessage)}
                
                {isTyping && (
                  <motion.div
                    className="chat-typing-indicator"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="typing-avatar">
                      <HiOutlineSparkles className="bot-icon" />
                    </div>
                    <div className="typing-content">
                      <div className="typing-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </div>
            
            {/* Divider with Toggle Button */}
            <div className="chat-divider">
              <button 
                className={`suggestion-toggle-btn ${showSuggestions ? 'active' : ''}`}
                onClick={toggleSuggestions}
                title={showSuggestions ? 'Hide suggestions' : 'Show suggestions'}
                aria-label={showSuggestions ? 'Hide suggestions' : 'Show suggestions'}
              >
                {showSuggestions ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
              </button>
            </div>
            
            <div className="chat-input-container-suggestion">
              {/* Suggestions */}
              <div className={`chat-suggestions ${!showSuggestions ? 'collapsed' : ''}`}>
                {suggestions.map((text, index) => (
                  <div key={index} className="chat-suggestion-button-wrapper">
                    <button
                      ref={(el) => suggestionButtonRefs.current[index] = el}
                      className={`chat-suggestion-btn ${isTyping ? 'disabled' : ''}`}
                      onClick={() => !isTyping && handleSuggestionClick(text)}
                      onMouseEnter={() => !isTyping && handleMouseEnter(index)}
                      onMouseLeave={handleMouseLeave}
                      disabled={isTyping}
                      title={isTyping ? 'Please wait for the current response to complete' : ''}
                    >
                      <HiOutlineSparkles className="chat-sparkle-icon" />
                      <span className="chat-suggestion-text">{text}</span>
                    </button>

                    {/* Tooltip */}
                    <AnimatePresence>
                      {tooltipVisible === index && (
                        <motion.div
                          className="chat-suggestion-tooltip"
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
              </div>
              
              {/* Input Field */}
              <div className={`chat-input-section-suggestion ${isTyping ? 'response-loading' : ''}`}>
                <div className={`chat-input-wrapper-suggestion ${isInputFocused ? 'focused' : ''}`}>
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={isTyping ? 'Generating response...' : placeholder}
                    className="chat-input-suggestion"
                    onFocus={() => {
                      if (!isTyping) {
                        setIsInputFocused(true);
                        scrollToBottom();
                      }
                    }}
                    onBlur={() => !isTyping && setIsInputFocused(false)}
                    disabled={disabled || isTyping}
                  />
                  {inputValue && !isTyping && (
                    <button 
                      className="chat-clear-btn-suggestion"
                      onClick={() => setInputValue('')}
                      title="Clear input"
                      disabled={isTyping}
                    >
                      <FiX />
                    </button>
                  )}
                  <button 
                    className="chat-mic-btn-suggestion"
                    onClick={() => {}}
                    title={isTyping ? 'Please wait...' : 'Voice input'}
                    disabled={isTyping}
                  >
                    <HiOutlineMicrophone />
                  </button>
                </div>
                <button
                  className="chat-send-btn-suggestion"
                  onClick={isTyping ? handleCancelResponse : handleSendMessage}
                  disabled={(!isTyping && !inputValue.trim()) || disabled}
                  title={isTyping ? "Stop response" : "Send message"}
                >
                  {isTyping ? <FiStopCircle /> : <HiOutlinePaperAirplane />}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ChatInteraction;