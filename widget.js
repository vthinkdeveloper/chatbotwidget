/**
 * Chat Widget for BI Application
 * Simply inject this script into your BI Application HTML
 */
(function() {
    'use strict';

    class ChatWidget {
        constructor(options = {}) {
            this.proxyUrl = (options.proxyUrl || 'api/v0/chat');
            // Start with empty conversation id for the first request; server will return one
            this.conversationId = (options.conversationId === undefined ? '' : options.conversationId);
            this.sessionId = options.sessionId || this.getOrCreateSessionId();
            this.application = options.application || 'bi';
            this.isOpen = false;

            this.init();
        }

        init() {
            this.createWidget();
            this.attachEventListeners();
        }

        createWidget() {
            const widgetHTML = `
                <div id="ai-chat-widget" class="ai-chat-widget">
                    <div class="chat-header">
                        <span class="chat-title">AI Assistant</span>
                        <button class="chat-close" id="chat-close-btn">&times;</button>
                    </div>
                    <div class="chat-messages" id="chat-messages"></div>
                    <div class="chat-input-container">
                        <input type="text" id="chat-input" class="chat-input" placeholder="Ask me anything..." />
                        <button class="chat-send-btn" id="chat-send-btn">Send</button>
                    </div>
                </div>
                <button class="chat-toggle-btn" id="chat-toggle-btn">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                </button>
            `;

            const container = document.createElement('div');
            container.innerHTML = widgetHTML;
            document.body.appendChild(container);

            this.addStyles();
        }

        addStyles() {
            const style = document.createElement('style');
            style.textContent = `
                .ai-chat-widget {
                    position: fixed;
                    bottom: 80px;
                    right: 20px;
                    width: 350px;
                    height: 500px;
                    background: white;
                    border-radius: 10px;
                    box-shadow: 0 5px 40px rgba(0,0,0,0.16);
                    display: none;
                    flex-direction: column;
                    z-index: 9999;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }

                .ai-chat-widget.open {
                    display: flex;
                }

                .chat-header {
                    background: #007bff;
                    color: white;
                    padding: 15px;
                    border-radius: 10px 10px 0 0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .chat-title {
                    font-weight: 600;
                    font-size: 16px;
                }

                .chat-close {
                    background: none;
                    border: none;
                    color: white;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                }

                .chat-messages {
                    flex: 1;
                    overflow-y: auto;
                    padding: 15px;
                    background: #f5f5f5;
                }

                .chat-message {
                    margin-bottom: 10px;
                    padding: 10px;
                    border-radius: 8px;
                    max-width: 80%;
                    word-wrap: break-word;
                    white-space: pre-wrap;
                }

                .chat-message.user {
                    background: #007bff;
                    color: white;
                    margin-left: auto;
                    text-align: right;
                }

                .chat-message.assistant {
                    background: white;
                    color: #333;
                }

                .chat-message.assistant h1,
                .chat-message.assistant h2,
                .chat-message.assistant h3 {
                    margin: 10px 0 5px 0;
                    font-weight: 600;
                }

                .chat-message.assistant h1 { font-size: 18px; }
                .chat-message.assistant h2 { font-size: 16px; }
                .chat-message.assistant h3 { font-size: 14px; }

                .chat-message.assistant code {
                    background: #f4f4f4;
                    padding: 2px 6px;
                    border-radius: 3px;
                    font-family: 'Courier New', monospace;
                    font-size: 13px;
                }

                .chat-message.assistant pre {
                    background: #f4f4f4;
                    padding: 10px;
                    border-radius: 5px;
                    overflow-x: auto;
                    margin: 10px 0;
                }

                .chat-message.assistant pre code {
                    background: none;
                    padding: 0;
                }

                .chat-message.assistant ul,
                .chat-message.assistant ol {
                    margin: 10px 0;
                    padding-left: 20px;
                }

                .chat-message.assistant li {
                    margin: 5px 0;
                }

                .chat-message.assistant a {
                    color: #007bff;
                    text-decoration: underline;
                }

                .chat-message.assistant a:hover {
                    color: #0056b3;
                }

                .chat-message.assistant strong {
                    font-weight: 600;
                }

                .chat-message.assistant em {
                    font-style: italic;
                }

                .chat-message.error {
                    background: #f8d7da;
                    color: #721c24;
                    border: 1px solid #f5c6cb;
                }

                .chat-message.loading {
                    background: white;
                    color: #666;
                    font-style: italic;
                }

                .chat-input-container {
                    display: flex;
                    padding: 15px;
                    border-top: 1px solid #ddd;
                    background: white;
                    border-radius: 0 0 10px 10px;
                }

                .chat-input {
                    flex: 1;
                    border: 1px solid #ddd;
                    border-radius: 5px;
                    padding: 10px;
                    font-size: 14px;
                    outline: none;
                }

                .chat-input:focus {
                    border-color: #007bff;
                }

                .chat-send-btn {
                    background: #007bff;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    padding: 10px 20px;
                    margin-left: 10px;
                    cursor: pointer;
                    font-size: 14px;
                    font-weight: 600;
                }

                .chat-send-btn:hover {
                    background: #0056b3;
                }

                .chat-send-btn:disabled {
                    background: #ccc;
                    cursor: not-allowed;
                }

                .chat-toggle-btn {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: #007bff;
                    color: white;
                    border: none;
                    cursor: pointer;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 9998;
                }

                .chat-toggle-btn:hover {
                    background: #0056b3;
                }
            `;
            document.head.appendChild(style);
        }

        attachEventListeners() {
            const toggleBtn = document.getElementById('chat-toggle-btn');
            const closeBtn = document.getElementById('chat-close-btn');
            const sendBtn = document.getElementById('chat-send-btn');
            const input = document.getElementById('chat-input');

            toggleBtn.addEventListener('click', () => this.toggleWidget());
            closeBtn.addEventListener('click', () => this.closeWidget());
            sendBtn.addEventListener('click', () => this.handleSend());
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSend();
                }
            });
        }

        toggleWidget() {
            this.isOpen = !this.isOpen;
            const widget = document.getElementById('ai-chat-widget');
            if (this.isOpen) {
                widget.classList.add('open');
                document.getElementById('chat-input').focus();
            } else {
                widget.classList.remove('open');
            }
        }

        closeWidget() {
            this.isOpen = false;
            document.getElementById('ai-chat-widget').classList.remove('open');
        }

        async handleSend() {
            const input = document.getElementById('chat-input');
            const message = input.value.trim();

            if (!message) return;

            input.value = '';
            const sendBtn = document.getElementById('chat-send-btn');
            sendBtn.disabled = true;

            this.addMessage('user', message);
            const loadingId = this.addMessage('loading', 'Thinking...');

            try {
                const response = await this.sendMessage(message);
                this.removeMessage(loadingId);

                // If server indicates failure but HTTP was OK, show friendly error
                if (response && response.success === false) {
                    const serverMsg = (response.message || (response.data && response.data.message)) || 'Request failed. Please try again.';
                    if (response.data && response.data.conversation_id) {
                        this.conversationId = response.data.conversation_id;
                    }
                    this.addMessage('error', serverMsg);
                    return;
                }

                // Parse server response and update conversation id
                let assistantText = '';
                if (response && typeof response === 'object') {
                    const data = response.data || {};
                    if (data && typeof data === 'object') {
                        if (typeof data.response === 'string') {
                            assistantText = data.response;
                        }
                        if (data.conversation_id) {
                            this.conversationId = data.conversation_id;
                        }
                    }
                    if (!assistantText) {
                        assistantText = response.response || response.message || '';
                    }
                }
                this.addMessage('assistant', (assistantText && assistantText.trim()) ? assistantText : '');
            } catch (error) {
                console.error('Chat error:', error);
                this.removeMessage(loadingId);
                let friendly = 'Sorry, something went wrong. Please try again.';
                try {
                    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
                        friendly = 'You appear to be offline. Please check your connection.';
                    } else if (error && typeof error.message === 'string') {
                        const m = /HTTP\s(\d+)/.exec(error.message);
                        if (m && m[1]) {
                            friendly = `Server error (${m[1]}). Please try again.`;
                        }
                    }
                } catch (_) {
                    // ignore
                }
                this.addMessage('error', friendly);
            } finally {
                sendBtn.disabled = false;
            }
        }

        async sendMessage(userMessage) {
            const payload = {
                message: userMessage,
                user_context: {
                    session_id: this.sessionId,
                    conversation_id: this.conversationId || '',
                    application: this.application
                }
            };

            const response = await fetch(this.proxyUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': this.getCsrfToken()
                },
                credentials: 'same-origin',
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                let errorText = '';
                try {
                    const errJson = await response.json();
                    errorText = (errJson && (errJson.message || (errJson.data && errJson.data.message))) || JSON.stringify(errJson);
                } catch (_) {
                    errorText = await response.text();
                }
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }

            return await response.json();
        }

        getCsrfToken() {
            const name = 'XSRF-TOKEN=';
            const decodedCookie = decodeURIComponent(document.cookie);
            const cookieArray = decodedCookie.split(';');

            for(let cookie of cookieArray) {
                cookie = cookie.trim();
                if (cookie.indexOf(name) === 0) {
                    return cookie.substring(name.length);
                }
            }
            return '';
        }

        getOrCreateSessionId() {
            try {
                const key = 'ai_chat_session_id';
                let existing = localStorage.getItem(key);
                if (existing && typeof existing === 'string' && existing.trim() !== '') {
                    return existing;
                }
                const seconds = Math.floor(Date.now() / 1000);
                const newId = 'bi_session_' + seconds + '_' + Math.random().toString(36).substr(2, 9);
                localStorage.setItem(key, newId);
                return newId;
            } catch (_) {
                const seconds = Math.floor(Date.now() / 1000);
                return 'bi_session_' + seconds + '_' + Math.random().toString(36).substr(2, 9);
            }
        }

        addMessage(type, content) {
            const messagesDiv = document.getElementById('chat-messages');
            const messageId = 'msg_' + Date.now();
            const messageDiv = document.createElement('div');
            messageDiv.id = messageId;
            messageDiv.className = `chat-message ${type}`;

            // Render markdown for assistant messages
            if (type === 'assistant') {
                messageDiv.innerHTML = this.renderMarkdown(content);
            } else {
                messageDiv.textContent = content;
            }

            messagesDiv.appendChild(messageDiv);
            messagesDiv.scrollTop = messagesDiv.scrollHeight;
            return messageId;
        }

        renderMarkdown(text) {
            // Escape HTML first
            text = text.replace(/&/g, '&amp;')
                      .replace(/</g, '&lt;')
                      .replace(/>/g, '&gt;');

            // Code blocks (```code```)
            text = text.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');

            // Inline code (`code`)
            text = text.replace(/`([^`]+)`/g, '<code>$1</code>');

            // Bold (**text** or __text__)
            text = text.replace(/\*\*([^\*]+)\*\*/g, '<strong>$1</strong>');
            text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');

            // Italic (*text* or _text_)
            text = text.replace(/\*([^\*]+)\*/g, '<em>$1</em>');
            text = text.replace(/_([^_]+)_/g, '<em>$1</em>');

            // Links [text](url)
            text = text.replace(/\[([^\]]+)\]\(([^\)]+)\)/g, '<a href="$2" target="_blank">$1</a>');

            // Headers (# Header)
            text = text.replace(/^### (.+)$/gm, '<h3>$1</h3>');
            text = text.replace(/^## (.+)$/gm, '<h2>$1</h2>');
            text = text.replace(/^# (.+)$/gm, '<h1>$1</h1>');

            // Unordered lists (- item or * item)
            text = text.replace(/^\s*[-*]\s+(.+)$/gm, '<li>$1</li>');
            text = text.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');

            // Ordered lists (1. item)
            text = text.replace(/^\s*\d+\.\s+(.+)$/gm, '<li>$1</li>');

            // Line breaks
            text = text.replace(/\n/g, '<br>');

            return text;
        }

        removeMessage(messageId) {
            const message = document.getElementById(messageId);
            if (message) {
                message.remove();
            }
        }
    }

    // Auto-initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.aiChatWidget = new ChatWidget();
        });
    } else {
        window.aiChatWidget = new ChatWidget();
    }

})();
