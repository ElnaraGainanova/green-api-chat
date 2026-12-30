import { useState, FormEvent } from 'react';
import { PlusIcon } from '../Icons';
import styles from './styles.module.css';

interface SidebarProps {
  idInstance: string;
  chats: string[];
  activeChatId: string | null;
  onCreateChat: (chatId: string) => void;
  onSelectChat: (chatId: string) => void;
  onLogout: () => void;
}

const MIN_PHONE_DIGITS = 10;

export function Sidebar({
  idInstance,
  chats,
  activeChatId,
  onCreateChat,
  onSelectChat,
  onLogout,
}: SidebarProps) {
  const [phoneInput, setPhoneInput] = useState('');

  const normalizeDigits = (raw: string) => {
    let digits = raw.replace(/\D/g, '');
    if (digits.length === 11 && digits.startsWith('8')) {
      digits = '7' + digits.slice(1);
    }
    return digits;
  };

  const normalizedPhone = normalizeDigits(phoneInput);
  const isPhoneValid = normalizedPhone.length >= MIN_PHONE_DIGITS;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isPhoneValid) return;

    onCreateChat(`${normalizedPhone}@c.us`);
    setPhoneInput('');
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <h2 className={styles.headerTitle}>Чаты</h2>
        <button
          type="button"
          className={styles.logoutBtn}
          onClick={onLogout}
          title={`Инстанс ${idInstance}`}
        >
          Выйти ({idInstance})
        </button>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          type="tel"
          value={phoneInput}
          onChange={(e) => setPhoneInput(e.target.value)}
          placeholder="Новый чат (79991234567)"
        />
        <button
          className={styles.addBtn}
          type="submit"
          disabled={!isPhoneValid}
          title="Создать чат"
          aria-label="Создать чат"
        >
          <PlusIcon size={18} />
        </button>
      </form>

      <div className={styles.chatList}>
        {chats.map((chatId) => {
          const isActive = chatId === activeChatId;
          return (
            <button
              key={chatId}
              type="button"
              className={`${styles.chatItem} ${isActive ? styles.chatItemActive : ''}`}
              onClick={() => onSelectChat(chatId)}
            >
              <div className={styles.avatar}>{chatId.slice(0, 2)}</div>
              <div className={styles.chatInfo}>
                <div className={styles.chatTitle}>+{chatId.replace('@c.us', '')}</div>
                <div className={styles.chatSubtitle}>
                  {isActive ? 'Активный диалог' : 'Нажмите, чтобы открыть'}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
