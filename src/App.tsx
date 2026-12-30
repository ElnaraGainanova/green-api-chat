import { Credentials } from './types/chat';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useChatSession } from './hooks/useChatSession';
import { AuthForm } from './components/AuthForm/AuthForm';
import { Sidebar } from './components/Sidebar/Sidebar';
import { ChatWindow } from './components/ChatWindow/ChatWindow';
import styles from './App.module.css';

export function App() {
  const [creds, setCreds, removeCreds] = useLocalStorage<Credentials | null>(
    'green_api_creds',
    null
  );

  const {
    chats,
    activeChatId,
    messages,
    sendError,
    clearError,
    createChat,
    selectChat,
    closeActiveChat,
    sendTextMessage,
    resetChatSession,
  } = useChatSession(creds);

  const handleLogout = () => {
    removeCreds();
    resetChatSession();
  };

  if (!creds) {
    return <AuthForm onLogin={setCreds} />;
  }

  return (
    <div className={styles.layout}>
      <Sidebar
        idInstance={creds.idInstance}
        chats={chats}
        activeChatId={activeChatId}
        onCreateChat={createChat}
        onSelectChat={selectChat}
        onLogout={handleLogout}
      />
      <ChatWindow
        activeChatId={activeChatId}
        messages={messages}
        error={sendError}
        onClearError={clearError}
        onSendMessage={sendTextMessage}
        onBack={closeActiveChat}
      />
    </div>
  );
}

export default App;
