import type { Product } from "@/types/product";
import type { LocalizedText } from "@/types/site";

export type UserRole = "user" | "admin";
export type AuthMethod = "google" | "email" | "phone";
export type TicketStatus = "open" | "waiting" | "resolved";
export type OrderStatus = "pending" | "packed" | "shipped" | "delivered";

export type UserProfile = {
  company: string;
  country: string;
  city: string;
  address: string;
  notes: string;
};

export type SiteSettings = {
  heroImageFile: string;
  heroImageSrc: string;
  introImageFile: string;
  introImageSrc: string;
  supportEmail: string;
  supportPhone: string;
  instagramUrl: string;
  showroomLocation: string;
};

export type AuthUser = {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  googleEmail: string;
  password: string;
  role: UserRole;
  primaryAuthMethod: AuthMethod;
  createdAt: string;
  profile: UserProfile;
};

export type AdminCategory = {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
};

export type UserOrder = {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  placedAt: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
};

export type SupportTicket = {
  id: string;
  userId: string;
  subject: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  productId?: string;
  productName?: string;
  lastMessage: string;
  messages: TicketMessage[];
};

export type ChatThread = {
  id: string;
  userId: string;
  title: string;
  lastMessage: string;
  unread: number;
  ticketId?: string;
  updatedAt?: string;
};

export type EditableContentKey =
  | "heroTitle"
  | "heroDescription"
  | "aboutTitle"
  | "aboutDescription"
  | "productionTitle"
  | "productionDescription"
  | "socialTitle"
  | "socialDescription"
  | "contactTitle"
  | "contactDescription";

export type EditableContentMap = Record<EditableContentKey, LocalizedText>;

export type ProductEditorInput = {
  id?: string;
  name: string;
  teaser: string;
  highlight: string;
  price: number;
  type: Product["type"];
  material: Product["material"];
  size: Product["size"];
  origin: Product["origin"];
  imageSrc: string;
  imageFile: string;
};

export type TicketAttachmentInput = {
  name: string;
  type: string;
  src: string;
  sizeLabel: string;
};

export type TicketAttachment = TicketAttachmentInput & {
  id: string;
};

export type TicketMessage = {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  createdAt: string;
  attachments: TicketAttachment[];
};

export type RegisterUserInput = {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  googleEmail: string;
  password: string;
  method: AuthMethod;
};

export type LoginUserInput = {
  method: AuthMethod;
  identifier: string;
  password?: string;
};

export type CreateTicketInput = {
  subject: string;
  message: string;
  productId?: string;
  productName?: string;
  attachments?: TicketAttachmentInput[];
};

export type ReplyTicketInput = {
  ticketId: string;
  message: string;
  attachments?: TicketAttachmentInput[];
  asAdmin?: boolean;
  status?: TicketStatus;
};

export type SaveCurrentUserProfileInput = {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  googleEmail: string;
  password: string;
  primaryAuthMethod: AuthMethod;
  profile: UserProfile;
};
