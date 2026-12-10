export interface UserProfileProps {
  id: string;
  name: string;
  email: string;
  avatarUri?: string | null;
  notificationsEnabled?: boolean;
}

export default class UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUri: string | null;
  notificationsEnabled: boolean;

  constructor({
    id,
    name,
    email,
    avatarUri = null,
    notificationsEnabled = true,
  }: UserProfileProps) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.avatarUri = avatarUri;
    this.notificationsEnabled = notificationsEnabled;
  }

  updateNotifications(status: boolean): this {
    this.notificationsEnabled = Boolean(status);
    return this;
  }

  updateAvatar(newUri: string): this {
    this.avatarUri = newUri;
    return this;
  }
}