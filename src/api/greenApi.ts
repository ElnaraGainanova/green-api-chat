import { Credentials } from '../types/chat';

export const DEFAULT_API_URL =
  import.meta.env.VITE_API_URL || 'https://api.green-api.com';

const buildUrl = (creds: Credentials, method: string, suffix = ''): string => {
  const baseUrl = creds.apiUrl.trim().replace(/\/+$/, '');
  if (!baseUrl.startsWith('https://')) {
    throw new Error('API URL должен начинаться с https://');
  }

  const id = encodeURIComponent(creds.idInstance.trim());
  const token = encodeURIComponent(creds.apiTokenInstance.trim());

  return `${baseUrl}/waInstance${id}/${method}/${token}${suffix}`;
};

export interface SendMessageResponse {
  idMessage: string;
}

export interface GreenApiNotification {
  receiptId: number;
  body?: {
    typeWebhook?: string;
    idMessage?: string;
    timestamp?: number;
    senderData?: {
      chatId?: string;
      senderPhoneNumber?: number | string;
    };
    messageData?: {
      textMessageData?: {
        textMessage?: string;
      };
      extendedTextMessageData?: {
        text?: string;
      };
    };
  };
}

export const sendMessage = async (
  creds: Credentials,
  chatId: string,
  message: string
): Promise<SendMessageResponse> => {
  const response = await fetch(buildUrl(creds, 'sendMessage'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chatId, message }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const serverMessage = data?.message || data?.reason || response.statusText;
    throw new Error(`Ошибка ${response.status}: ${serverMessage}`);
  }

  return data;
};

export const receiveNotification = async (
  creds: Credentials,
  signal?: AbortSignal
): Promise<GreenApiNotification | null> => {
  const response = await fetch(
    `${buildUrl(creds, 'receiveNotification')}?receiveTimeout=5`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Ошибка получения уведомлений: ${response.status}`);
  }

  return response.json();
};

export const deleteNotification = async (
  creds: Credentials,
  receiptId: number
): Promise<void> => {
  const response = await fetch(buildUrl(creds, 'deleteNotification', `/${receiptId}`), {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error(`Ошибка удаления уведомления: ${response.status}`);
  }
};
