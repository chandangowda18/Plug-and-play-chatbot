import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineSparkles } from "react-icons/hi2";
import './ChatButton.css';

const ChatButton = ({
  onClick,
  text = 'Ask Talisma Agent',
  icon: Icon = HiOutlineSparkles,
  position = 'bottom-right',
  variant = 'primary',
  size = 'medium',
  disabled = false,
  autoFocus = false,
  onFocus,
  onBlur,
  className = '',
  ...props
}) => {
  const buttonRef = useRef(null);

  // Handle auto-focus
  useEffect(() => {
    if (autoFocus && buttonRef.current && !disabled) {
      buttonRef.current.focus();
    }
  }, [autoFocus, disabled]);

  const getPositionClasses = () => {
    switch (position) {
      case 'bottom-left':
        return 'bottom-left';
      case 'bottom-right':
        return 'bottom-right';
      case 'top-left':
        return 'top-left';
      case 'top-right':
        return 'top-right';
      default:
        return 'bottom-right';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'small';
      case 'medium':
        return 'medium';
      case 'large':
        return 'large';
      default:
        return 'medium';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'primary';
      case 'secondary':
        return 'secondary';
      case 'success':
        return 'success';
      default:
        return 'primary';
    }
  };

  const buttonClasses = [
    'chat-button',
    getPositionClasses(),
    getSizeClasses(),
    getVariantClasses(),
    disabled ? 'disabled' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <motion.button
      ref={buttonRef}
      className={buttonClasses}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      onFocus={onFocus}
      onBlur={onBlur}
      whileHover={!disabled ? {
        scale: 1.05,
        y: -2
      } : {}}
      whileTap={!disabled ? {
        scale: 0.95
      } : {}}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.3,
        ease: 'easeOut'
      }}
      {...props}
    >
      <Icon className="chat-button-icon" />
      <span className="chat-button-text">{text}</span>
    </motion.button>
  );
};

export default ChatButton;