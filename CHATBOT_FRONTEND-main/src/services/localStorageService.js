// Local Storage Service for Chat Messages
const STORAGE_KEY = 'talisma_chat_messages';
const STORAGE_VERSION = '1.0';

class LocalStorageService {
  constructor() {
    this.storageKey = STORAGE_KEY;
  }

  /**
   * Save chat messages to localStorage
   * @param {Array} messages - Array of chat message objects
   */
  saveMessages(messages) {
    try {
      const data = {
        version: STORAGE_VERSION,
        timestamp: new Date().toISOString(),
        messages: messages
      };
      localStorage.setItem(this.storageKey, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error saving messages to localStorage:', error);
      return false;
    }
  }

  /**
   * Load chat messages from localStorage
   * @returns {Array} Array of chat message objects or empty array
   */
  loadMessages() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) {
        return [];
      }

      const parsed = JSON.parse(data);
      
      if (!parsed.messages || !Array.isArray(parsed.messages)) {
        console.warn('Invalid data structure in localStorage');
        return [];
      }

      const messages = parsed.messages.map(msg => ({
        ...msg,
        timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date()
      }));

      return messages;
    } catch (error) {
      console.error('Error loading messages from localStorage:', error);
      return [];
    }
  }

  /**
   * Clear all chat messages from localStorage
   */
  clearMessages() {
    try {
      localStorage.removeItem(this.storageKey);
      return true;
    } catch (error) {
      console.error('Error clearing messages from localStorage:', error);
      return false;
    }
  }

  /**
   * Check if there are saved messages
   * @returns {boolean}
   */
  hasMessages() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) return false;
      
      const parsed = JSON.parse(data);
      return parsed.messages && parsed.messages.length > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get the number of saved messages
   * @returns {number}
   */
  getMessageCount() {
    try {
      const messages = this.loadMessages();
      return messages.length;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Get storage info
   * @returns {Object} Storage information
   */
  getStorageInfo() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) {
        return {
          exists: false,
          size: 0,
          messageCount: 0
        };
      }

      const parsed = JSON.parse(data);
      return {
        exists: true,
        size: new Blob([data]).size,
        messageCount: parsed.messages ? parsed.messages.length : 0,
        timestamp: parsed.timestamp,
        version: parsed.version
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return {
        exists: false,
        size: 0,
        messageCount: 0
      };
    }
  }
}

const localStorageService = new LocalStorageService();
export default localStorageService;
