export default interface IChatContext {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
}

export interface IStoredChat {
  id: string;
  model: string;
  title?: string;
  message: string;
  updatedAt?: number;
}
