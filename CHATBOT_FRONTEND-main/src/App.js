import React, { useState, useRef, useEffect } from 'react';
import { HiOutlineSparkles } from "react-icons/hi2";
import SearchBar from './components/SearchBar/searchbar';
import SuggestionUI from './components/SuggestionUI/SuggestionUI';
import ChatButton from './components/ChatButton/ChatButton';
import ChatInteraction from './components/ChatInteraction/ChatInteraction';
import chatService from './services/chatService';
import localStorageService from './services/localStorageService';
import './App.css';

function App() {
  const [searchValue, setSearchValue] = useState('');
  const [isSuggestionUIOpen, setIsSuggestionUIOpen] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [showChatButton, setShowChatButton] = useState(false);
  const [isChatInteractionOpen, setIsChatInteractionOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [showWelcome, setShowWelcome] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const searchBarRef = useRef(null);

  // Load chat messages from localStorage on mount
  useEffect(() => {
    const savedMessages = localStorageService.loadMessages();
    if (savedMessages.length > 0) {
      setChatMessages(savedMessages);
      setShowWelcome(false);
      console.log(`Loaded ${savedMessages.length} messages from localStorage`);
    }
  }, []);

  // Save chat messages to localStorage whenever they change
  useEffect(() => {
    if (chatMessages.length > 0) {
      localStorageService.saveMessages(chatMessages);
      console.log(`Saved ${chatMessages.length} messages to localStorage`);
    }
  }, [chatMessages]);

  const handleSearch = (query) => {
    console.log('Searching for:', query);
    
    setIsSuggestionUIOpen(false);
    setShowChatButton(false);
    setIsSearchActive(true);
    
    const userMessage = {
      id: Date.now(),
      text: query,
      sender: 'user',
      timestamp: new Date(),
    };
    setChatMessages(prev => [...prev, userMessage]);
    setIsChatInteractionOpen(true);
    
    const botMessage = {
      id: Date.now() + 1,
      text: '',
      sender: 'bot',
      timestamp: new Date(),
    };
    setChatMessages(prev => [...prev, botMessage]);
    setIsTyping(true);
    
    let fullResponse = '';
    
    chatService.streamMessage({
      query: query,
      userId: 'talisma',
      onMessage: (data) => {
        fullResponse = data;
        setChatMessages(prev => 
          prev.map(msg => 
            msg.id === botMessage.id 
              ? { ...msg, text: fullResponse }
              : msg
          )
        );
      },
      onDone: () => {
        setIsTyping(false);
      },
      onError: (error) => {
        console.error('Error in chat stream:', error);
        setChatMessages(prev => 
          prev.map(msg => 
            msg.id === botMessage.id 
              ? { ...msg, text: 'Sorry, I encountered an error. Please try again.' }
              : msg
          )
        );
        setIsTyping(false);
      }
    });
  };

  const handleSearchFocus = () => {
    setIsSearchActive(true);
  };

  const handleSearchBlur = () => {
    if (showChatButton) {
      setIsSearchActive(false);
    }
  };

  useEffect(() => {
    if (isSuggestionUIOpen && searchBarRef.current) {
      const focusSearchBar = () => {
        if (searchBarRef.current) {
          searchBarRef.current.focus();
        }
      };
      
      focusSearchBar();
      requestAnimationFrame(focusSearchBar);
      setTimeout(focusSearchBar, 100);
    }
  }, [isSuggestionUIOpen]);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target) && 
          !event.target.closest('.suggestion-ui-container') &&
          !event.target.closest('.chat-interaction-container') &&
          showChatButton) { 
        setIsSearchActive(false);
        setIsSuggestionUIOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showChatButton]);

  const handleInputChange = (value) => {
    setSearchValue(value);
  };

  const openSuggestionUI = () => {
    setIsSuggestionUIOpen(true);
    setShowChatButton(false);
  };

  const closeSuggestionUI = () => {
    setIsSuggestionUIOpen(false);
    setShowChatButton(true);
  };

  const handleChatMessageSend = (message) => {
    setChatMessages(prev => {
      const existingMessageIndex = prev.findIndex(msg => msg.id === message.id);
      
      if (existingMessageIndex !== -1) {
        const updatedMessages = [...prev];
        updatedMessages[existingMessageIndex] = message;
        return updatedMessages;
      } else {
        if (message.sender === 'user') {
          setIsTyping(true);
        }
        return [...prev, message];
      }
    });
    
    if (message.sender === 'bot' && message.text && message.text.trim() !== '') {
      setIsTyping(false);
    }
  };

  const closeChatInteraction = () => {
    setIsChatInteractionOpen(false);
    setShowChatButton(true);
    setIsSuggestionUIOpen(false); 
    setIsTyping(false);
  };

  const returnToSuggestionUI = () => {
    setIsChatInteractionOpen(false);
    setIsSuggestionUIOpen(true);
    setShowChatButton(false);
    setIsTyping(false);
  };

  const closeChatInteractionCompletely = () => {
    setIsChatInteractionOpen(false);
    setShowChatButton(true);
    setIsTyping(false);
  };

  const handleNewChat = () => {
    // Cancel any ongoing response generation
    chatService.cancelStream();
    
    // Reset chat state
    setChatMessages([]);
    setShowWelcome(true);
    setIsTyping(false);
    
    // Clear messages from localStorage
    localStorageService.clearMessages();
    console.log('New chat started - cleared history and stopped any ongoing responses');
  };

  const handleCancelResponse = () => {
    chatService.cancelRequest();
    setIsTyping(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-6 bg-color">
      <div className="mt-0"> 
        <SearchBar
          ref={searchBarRef}
          placeholder="Ask Talisma Agent"
          onSearch={handleSearch}
          onChange={handleInputChange}
          onFocus={handleSearchFocus}
          onBlur={handleSearchBlur}
          onClick={() => !isChatInteractionOpen && openSuggestionUI()}
          value={searchValue}
          icon={HiOutlineSparkles}
          buttonIcon={HiOutlineSparkles}
          className="glow max-w-md"
          keepFocused={isSearchActive}
          forceFocused={isSuggestionUIOpen}
          disableSuggestionsOnModuleOpen={isChatInteractionOpen}
        />
      </div>
      
      <SuggestionUI 
        isOpen={isSuggestionUIOpen} 
        onClose={closeSuggestionUI}
        initialSearchValue={searchValue}
        onSendMessage={handleSearch}
        isTyping={isTyping}
        onCancelResponse={handleCancelResponse}
      />
      
      <ChatInteraction
        isOpen={isChatInteractionOpen}
        onClose={closeChatInteraction}
        onSendMessage={handleChatMessageSend}
        onNewChat={handleNewChat}
        messages={chatMessages}
        onCloseCompletely={closeChatInteractionCompletely}
        onReturnToSuggestionUI={returnToSuggestionUI}
        showWelcome={showWelcome}
        isTyping={isTyping}
        onSetIsTyping={setIsTyping}
        title="Talisma Agent"
        subtitle="I'm here to help you"
        width="800px"
        maxWidth="800px"
        height="840px"
        maxHeight="840px"
      />
      
      {showChatButton && (
        <ChatButton 
          onClick={openSuggestionUI}
          text="Ask Talisma Agent"
        />
      )}
    </div>
  );
}

export default App;
