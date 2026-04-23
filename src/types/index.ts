export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Document {
  id: string;
  user_id: string;
  name: string;
  file_type: string;
  s3_key: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
}
