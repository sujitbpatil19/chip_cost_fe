'use client';

import { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleChat, addUserMessage, sendMessage } from '@/store/chatSlice';
import styles from './ChatPanel.module.scss';

export default function ChatPanel() {
  const dispatch = useDispatch();
  const open = useSelector(s => s.chat.open);
  const messages = useSelector(s => s.chat.messages);
  const sending = useSelector(s => s.chat.sending);
  const inputs = useSelector(s => s.project.inputs);
  const results = useSelector(s => s.results.outputs);
  const projectId = useSelector(s => s.project.current?.id);

  const [text, setText] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  async function handleSend() {
    if (!text.trim() || sending) return;
    const query = text.trim();
    setText('');
    dispatch(addUserMessage(query));
    dispatch(sendMessage({ query, projectState: inputs, results, projectId }));
  }

  if (!open) {
    return (
      <div className={styles.collapsed}>
        <button
          className={styles.expandBtn}
          onClick={() => dispatch(toggleChat())}
          title="Open AI Copilot"
        >
          <span className={styles.chatIcon}>💬</span>
          <span className={styles.rotatedText}>AI Copilot</span>
        </button>
      </div>
    );
  }

  return (
    <aside className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>🤖 AI Copilot</span>
        <button
          className={styles.closeBtn}
          onClick={() => dispatch(toggleChat())}
          title="Close panel"
        >
          ✕
        </button>
      </div>

      <div className={styles.messages} ref={scrollRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`${styles.message} ${styles[msg.role]}`}>
            <div className={styles.messageContent}>{msg.content}</div>
            {msg.sources && msg.sources.length > 0 && (
              <div className={styles.sources}>
                Sources: {msg.sources.map((s, j) => (
                  <a key={j} href={s.url} target="_blank" rel="noreferrer">
                    {s.title}{j < msg.sources.length - 1 ? ', ' : ''}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
        {sending && (
          <div className={`${styles.message} ${styles.assistant}`}>
            <div className={styles.thinking}>
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
      </div>

      <div className={styles.inputBar}>
        <input
          className={styles.input}
          placeholder="Ask about your project..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={sending}
        />
        <button
          className={styles.sendBtn}
          onClick={handleSend}
          disabled={sending || !text.trim()}
        >
          Send
        </button>
      </div>
    </aside>
  );
}
