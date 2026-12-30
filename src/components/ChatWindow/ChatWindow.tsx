import { Message } from '../../types/chat';
import { ArrowLeftIcon } from '../Icons';
import { MessageList } from './MessageList';
import { MessageComposer } from './MessageComposer';
import styles from './styles.module.css';

interface ChatWindowProps {
  activeChatId: string | null;
  messages: Message[];
  error: string | null;
  onClearError: () => void;
  onSendMessage: (text: string) => Promise<void>;
  onBack?: () => void;
}

export function ChatWindow({
  activeChatId,
  messages,
  error,
  onClearError,
  onSendMessage,
  onBack,
}: ChatWindowProps) {
  if (!activeChatId) {
    return <main className={styles.conversation} />;
  }

  return (
    <main className={styles.conversation}>
      <header className={styles.topbar}>
        {onBack && (
          <button
            type="button"
            className={styles.backButton}
            onClick={onBack}
            title="Назад"
            aria-label="Назад"
          >
            <ArrowLeftIcon size={20} />
          </button>
        )}
        <div className={styles.peerAvatar}>{activeChatId.slice(0, 2)}</div>
        <div className={styles.peerTitle}>+{activeChatId.replace('@c.us', '')}</div>
      </header>

      {error && (
        <div className={styles.alertBanner} role="alert">
          <span>{error}</span>
          <button
            type="button"
            className={styles.alertClose}
            onClick={onClearError}
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>
      )}

      <MessageList activeChatId={activeChatId} messages={messages} />

      <MessageComposer
        key={activeChatId}
        onClearError={onClearError}
        onSendMessage={onSendMessage}
      />
    </main>
  );
}
