import { memo, useEffect, useRef } from 'react';
import { Message } from '../../types/chat';
import styles from './styles.module.css';

interface MessageListProps {
  activeChatId: string;
  messages: Message[];
}

export const MessageList = memo(function MessageList({
  activeChatId,
  messages,
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeChatId]);

  return (
    <div className={styles.messageList}>
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`${styles.messageBubble} ${
            msg.sender === 'me' ? styles.messageOutgoing : styles.messageIncoming
          }`}
        >
          <span className={styles.messageText}>{msg.text}</span>
          <span className={styles.messageMeta}>
            <span className={styles.messageTime}>{msg.timestamp}</span>
          </span>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
});
