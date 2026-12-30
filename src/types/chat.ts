export interface Credentials {
  apiUrl: string;
  idInstance: string;
  apiTokenInstance: string;
}

export type MessageSender = 'me' | 'them';

export interface Message {
  id: string;
  text: string;
  sender: MessageSender;
  timestamp: string;
}

export interface IncomingMessageEvent extends Message {
  chatId: string;
}
