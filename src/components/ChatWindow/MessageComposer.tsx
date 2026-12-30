import { useState, useEffect, useRef, FormEvent, KeyboardEvent } from 'react';
import { ArrowUpIcon } from '../Icons';
import styles from './styles.module.css';

interface MessageComposerProps {
  onClearError: () => void;
  onSendMessage: (text: string) => Promise<void>;
}

const MAX_TEXTAREA_HEIGHT = 228;

export function MessageComposer({ onClearError, onSendMessage }: MessageComposerProps) {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    el.style.height = '40px';
    if (!text) {
      el.style.overflowY = 'hidden';
      return;
    }

    const nextHeight = Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > MAX_TEXTAREA_HEIGHT ? 'auto' : 'hidden';
  }, [text]);

  const sendMessage = async () => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    setText('');
    setIsSending(true);
    onClearError();

    try {
      await onSendMessage(trimmed);
    } catch {
      setText(trimmed);
    } finally {
      setIsSending(false);
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <form className={styles.composer} onSubmit={handleSubmit}>
      <textarea
        ref={textareaRef}
        className={styles.composerField}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Сообщение"
      />
      <div className={styles.sendAction}>
        <button
          className={styles.sendButton}
          type="submit"
          disabled={!text.trim() || isSending}
          title="Отправить"
          aria-label="Отправить"
        >
          <ArrowUpIcon size={20} />
        </button>
      </div>
    </form>
  );
}
