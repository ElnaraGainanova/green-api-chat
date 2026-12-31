import { useState, useMemo, useCallback } from 'react';
import { Credentials, Message, IncomingMessageEvent } from '../types/chat';
import { sendMessage } from '../api/greenApi';
import { useLocalStorage } from './useLocalStorage';
import { useChatPolling } from './useChatPolling';

export function useChatSession(creds: Credentials | null) {
  const [chats, setChats, removeChats] = useLocalStorage<string[]>('green_api_chats', []);
  const [activeChatId, setActiveChatId, removeActiveChatId] = useLocalStorage<
    string | null
  >('green_api_active_chat', null);
  const [messagesByChat, setMessagesByChat, removeMessagesByChat] = useLocalStorage<
    Record<string, Message[]>
  >('green_api_messages_by_chat', {});

  const [sendError, setSendError] = useState<string | null>(null);

  const messages = useMemo(
    () => (activeChatId ? (messagesByChat[activeChatId] ?? []) : []),
    [activeChatId, messagesByChat]
  );

  const bumpChatToTop = useCallback(
    (chatId: string) => {
      setChats((prev) =>
        prev[0] === chatId ? prev : [chatId, ...prev.filter((id) => id !== chatId)]
      );
    },
    [setChats]
  );

  const handleIncomingMessage = useCallback(
    ({ chatId, ...message }: IncomingMessageEvent) => {
      bumpChatToTop(chatId);

      setMessagesByChat((prev) => {
        const chatMessages = prev[chatId] ?? [];
        if (chatMessages.some((m) => m.id === message.id)) {
          return prev;
        }
        return {
          ...prev,
          [chatId]: [...chatMessages, message],
        };
      });
    },
    [bumpChatToTop, setMessagesByChat]
  );

  useChatPolling(creds, handleIncomingMessage);

  const createChat = useCallback(
    (chatId: string) => {
      bumpChatToTop(chatId);
      setActiveChatId(chatId);
      setSendError(null);
    },
    [bumpChatToTop, setActiveChatId]
  );

  const selectChat = useCallback(
    (chatId: string) => {
      setActiveChatId(chatId);
      setSendError(null);
    },
    [setActiveChatId]
  );

  const closeActiveChat = useCallback(() => {
    setActiveChatId(null);
    setSendError(null);
  }, [setActiveChatId]);

  const clearError = useCallback(() => setSendError(null), []);

  const resetChatSession = useCallback(() => {
    removeChats();
    removeActiveChatId();
    removeMessagesByChat();
    setSendError(null);
  }, [removeChats, removeActiveChatId, removeMessagesByChat]);

  const sendTextMessage = useCallback(
    async (text: string) => {
      if (!creds || !activeChatId) return;

      const currentChat = activeChatId;
      const timestamp = new Date().toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const tempId = `temp-${crypto.randomUUID()}`;
      const newMessage: Message = {
        id: tempId,
        text,
        sender: 'me',
        timestamp,
      };

      bumpChatToTop(currentChat);

      setMessagesByChat((prev) => ({
        ...prev,
        [currentChat]: [...(prev[currentChat] ?? []), newMessage],
      }));

      try {
        const data = await sendMessage(creds, currentChat, text);

        setMessagesByChat((prev) => ({
          ...prev,
          [currentChat]: (prev[currentChat] ?? []).map((m) =>
            m.id === tempId ? { ...m, id: data.idMessage ?? m.id } : m
          ),
        }));
      } catch (err) {
        setMessagesByChat((prev) => ({
          ...prev,
          [currentChat]: (prev[currentChat] ?? []).filter((m) => m.id !== tempId),
        }));
        setSendError(
          err instanceof Error ? err.message : 'Не удалось отправить сообщение'
        );
        throw err;
      }
    },
    [creds, activeChatId, bumpChatToTop, setMessagesByChat]
  );

  return {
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
  };
}
