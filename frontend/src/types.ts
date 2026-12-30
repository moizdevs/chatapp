export interface User {
  _id: string;
  fullName: string;
  email: string;
  bio?: string;
  profilePic?: string;
}

export interface Message {
  _id: string;
  senderId: string;
  receiverId: string;
  text?: string;
  image?: string;
  seen: boolean;
  createdAt: string;
}

export interface UsersResponse {
  users: User[];
  unseenMessage: Record<string, number>;
}
