class ChatService {
  constructor() {
    this.baseUrl = 'http://localhost:4000';
    this.eventSource = null;
  }
 
  streamMessage({ query, userId = 'talisma', onMessage, onError, onDone }) {
    // Cancel any existing stream
    if (this.eventSource) {
      this.eventSource.close();
    }
 
    // Build query string
    const params = new URLSearchParams({
      query,
      userId
    }).toString();
 
    // Create EventSource connection
    this.eventSource = new EventSource(`${this.baseUrl}/chat/stream?${params}`);
 
    this.eventSource.addEventListener('message', (event) => {
      if (event.data !== '[DONE]') {
        if (onMessage) {
          onMessage(
            event.data
              .replace(/\\n/g, '\n')
              .replace(/\*\*/g, '')
          );
        }
      } else {
        if (onDone) onDone();
        this.eventSource.close();
      }
    });
 
    this.eventSource.addEventListener('error', (err) => {
      if (onError) onError(err);
      this.eventSource.close();
    });
  }
 
  cancelStream() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }
}
 
export default new ChatService();