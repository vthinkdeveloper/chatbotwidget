!function(){"use strict";class e{constructor(e={}){this.proxyUrl=e.proxyUrl||"api/v0/chat",this.conversationId=void 0===e.conversationId?"":e.conversationId,this.sessionId=e.sessionId||this.getOrCreateSessionId(),this.application=e.application||"bi",this.isOpen=!1,this.init()}init(){this.createWidget(),this.attachEventListeners()}createWidget(){let e=`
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
            `,t=document.createElement("div");t.innerHTML=e,document.body.appendChild(t),this.addStyles()}addStyles(){let e=document.createElement("style");e.textContent=`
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
            `,document.head.appendChild(e)}attachEventListeners(){let e=document.getElementById("chat-toggle-btn"),t=document.getElementById("chat-close-btn"),s=document.getElementById("chat-send-btn"),a=document.getElementById("chat-input");e.addEventListener("click",()=>this.toggleWidget()),t.addEventListener("click",()=>this.closeWidget()),s.addEventListener("click",()=>this.handleSend()),a.addEventListener("keypress",e=>{"Enter"===e.key&&this.handleSend()})}toggleWidget(){this.isOpen=!this.isOpen;let e=document.getElementById("ai-chat-widget");this.isOpen?(e.classList.add("open"),document.getElementById("chat-input").focus()):e.classList.remove("open")}closeWidget(){this.isOpen=!1,document.getElementById("ai-chat-widget").classList.remove("open")}async handleSend(){let e=document.getElementById("chat-input"),t=e.value.trim();if(!t)return;e.value="";let s=document.getElementById("chat-send-btn");s.disabled=!0,this.addMessage("user",t);let a=this.addMessage("loading","Thinking...");try{let i=await this.sendMessage(t);if(this.removeMessage(a),i&&!1===i.success){let n=i.message||i.data&&i.data.message||"Request failed. Please try again.";i.data&&i.data.conversation_id&&(this.conversationId=i.data.conversation_id),this.addMessage("error",n);return}let o="";if(i&&"object"==typeof i){let r=i.data||{};r&&"object"==typeof r&&("string"==typeof r.response&&(o=r.response),r.conversation_id&&(this.conversationId=r.conversation_id)),o||(o=i.response||i.message||"")}this.addMessage("assistant",o&&o.trim()?o:"")}catch(d){console.error("Chat error:",d),this.removeMessage(a);let c="Sorry, something went wrong. Please try again.";try{if("undefined"!=typeof navigator&&!1===navigator.onLine)c="You appear to be offline. Please check your connection.";else if(d&&"string"==typeof d.message){let l=/HTTP\s(\d+)/.exec(d.message);l&&l[1]&&(c=`Server error (${l[1]}). Please try again.`)}}catch(g){}this.addMessage("error",c)}finally{s.disabled=!1}}async sendMessage(e){let t={message:e,user_context:{session_id:this.sessionId,conversation_id:this.conversationId||"",application:this.application}},s=await fetch(this.proxyUrl,{method:"POST",headers:{"Content-Type":"application/json","X-XSRF-TOKEN":this.getCsrfToken()},credentials:"same-origin",body:JSON.stringify(t)});if(!s.ok){let a="";try{let i=await s.json();a=i&&(i.message||i.data&&i.data.message)||JSON.stringify(i)}catch(n){a=await s.text()}throw Error(`HTTP ${s.status}: ${a}`)}return await s.json()}getCsrfToken(){let e="XSRF-TOKEN=",t=decodeURIComponent(document.cookie),s=t.split(";");for(let a of s)if(0===(a=a.trim()).indexOf(e))return a.substring(e.length);return""}getOrCreateSessionId(){try{let e="ai_chat_session_id",t=localStorage.getItem(e);if(t&&"string"==typeof t&&""!==t.trim())return t;let s=Math.floor(Date.now()/1e3),a="bi_session_"+s+"_"+Math.random().toString(36).substr(2,9);return localStorage.setItem(e,a),a}catch(i){let n=Math.floor(Date.now()/1e3);return"bi_session_"+n+"_"+Math.random().toString(36).substr(2,9)}}addMessage(e,t){let s=document.getElementById("chat-messages"),a="msg_"+Date.now(),i=document.createElement("div");return i.id=a,i.className=`chat-message ${e}`,"assistant"===e?i.innerHTML=this.renderMarkdown(t):i.textContent=t,s.appendChild(i),s.scrollTop=s.scrollHeight,a}renderMarkdown(e){return e=(e=(e=(e=(e=(e=(e=(e=(e=(e=(e=(e=(e=(e=(e=e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")).replace(/```(\w+)?\n([\s\S]*?)```/g,"<pre><code>$2</code></pre>")).replace(/`([^`]+)`/g,"<code>$1</code>")).replace(/\*\*([^\*]+)\*\*/g,"<strong>$1</strong>")).replace(/__([^_]+)__/g,"<strong>$1</strong>")).replace(/\*([^\*]+)\*/g,"<em>$1</em>")).replace(/_([^_]+)_/g,"<em>$1</em>")).replace(/\[([^\]]+)\]\(([^\)]+)\)/g,'<a href="$2" target="_blank">$1</a>')).replace(/^### (.+)$/gm,"<h3>$1</h3>")).replace(/^## (.+)$/gm,"<h2>$1</h2>")).replace(/^# (.+)$/gm,"<h1>$1</h1>")).replace(/^\s*[-*]\s+(.+)$/gm,"<li>$1</li>")).replace(/(<li>.*<\/li>)/s,"<ul>$1</ul>")).replace(/^\s*\d+\.\s+(.+)$/gm,"<li>$1</li>")).replace(/\n/g,"<br>")}removeMessage(e){let t=document.getElementById(e);t&&t.remove()}}"loading"===document.readyState?document.addEventListener("DOMContentLoaded",()=>{window.aiChatWidget=new e}):window.aiChatWidget=new e}();
