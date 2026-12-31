import { useEffect, useRef } from 'react';
import { Credentials, IncomingMessageEvent } from '../types/chat';
import { receiveNotification, deleteNotification } from '../api/greenApi';

const MIN_RETRY_DELAY = 5000;
const MAX_RETRY_DELAY = 30000;

export const useChatPolling = (
  creds: Credentials | null,
  onNewMessage: (msg: IncomingMessageEvent) => void
) => {
  const onNewMessageRef = useRef(onNewMessage);
  onNewMessageRef.current = onNewMessage;

  useEffect(() => {
    if (!creds) return;

    const abortController = new AbortController();
    let isMounted = true;
    let retryDelay = MIN_RETRY_DELAY;

    const poll = async () => {
      while (isMounted && !abortController.signal.aborted) {
        try {
          const notification = await receiveNotification(creds, abortController.signal);

          retryDelay = MIN_RETRY_DELAY;

          if (notification?.receiptId) {
            const { receiptId, body } = notification;

            if (body?.typeWebhook === 'incomingMessageReceived') {
              const rawChatId = body.senderData?.chatId;
              const phone = body.senderData?.senderPhoneNumber;
              const normalizedChatId = phone ? `${phone}@c.us` : rawChatId;

              const msgText =
                body.messageData?.textMessageData?.textMessage ||
                body.messageData?.extendedTextMessageData?.text;
              const msgDate = body.timestamp
                ? new Date(body.timestamp * 1000)
                : new Date();

              if (msgText && normalizedChatId && isMounted) {
                onNewMessageRef.current({
                  id: body.idMessage || crypto.randomUUID(),
                  chatId: normalizedChatId,
                  text: msgText,
                  sender: 'them',
                  timestamp: msgDate.toLocaleTimeString('ru-RU', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                });
              }
            }

            if (!isMounted || abortController.signal.aborted) {
              break;
            }

            await deleteNotification(creds, receiptId);
          }
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') {
            break;
          }
          console.error('Ошибка опроса GREEN-API:', error);
          await new Promise((resolve) => setTimeout(resolve, retryDelay));
          retryDelay = Math.min(retryDelay * 2, MAX_RETRY_DELAY);
        }
      }
    };

    poll();

    return () => {
      isMounted = false;
      abortController.abort();
    };
  }, [creds]);
};
