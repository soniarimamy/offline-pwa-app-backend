export interface Message {
  id: string;
  msg: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMessageDTO {
  msg: string;
  date: string;
}
