"use client";

import type { Product } from "@/types/product";
import type {
  AdminCategory,
  AuthMethod,
  AuthUser,
  ChatThread,
  EditableContentMap,
  ProductEditorInput,
  SiteSettings,
  SupportTicket,
  TicketAttachment,
  TicketAttachmentInput,
  TicketMessage,
  TicketStatus,
  UserOrder,
  UserRole,
} from "@/types/panel";
import { adminUser, createSeedEditableContent, defaultSiteSettings, demoUser } from "@/store/bornshop-store-seeds";

export function makeNowId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function cloneLocalized(value: string) {
  return { tr: value, en: value, el: value };
}

export function toMediaPath(fileName: string) {
  return `/assets/media/${encodeURIComponent(fileName.trim())}`;
}

export function normalizeText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizePhone(value: unknown) {
  return normalizeText(value);
}

export function normalizeEmail(value: unknown) {
  return normalizeText(value).toLowerCase();
}

export function derivePrimaryAuthMethod(input: {
  googleEmail: string;
  email: string;
  phone: string;
}): AuthMethod {
  if (input.googleEmail) return "google";
  if (input.email) return "email";
  return "phone";
}

export function hasAnyLoginMethod(input: {
  googleEmail: string;
  email: string;
  phone: string;
}) {
  return Boolean(input.googleEmail || input.email || input.phone);
}

export function createUserFromInput(
  input: Partial<AuthUser> & {
    id: string;
    fullName: string;
    username: string;
    role: UserRole;
    createdAt: string;
  },
): AuthUser {
  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);
  const googleEmail = normalizeEmail(input.googleEmail);
  return {
    id: input.id,
    fullName: normalizeText(input.fullName),
    username: normalizeText(input.username).toLowerCase(),
    email,
    phone,
    googleEmail,
    password: normalizeText(input.password),
    role: input.role,
    primaryAuthMethod:
      input.primaryAuthMethod &&
      ((input.primaryAuthMethod === "google" && googleEmail) ||
        (input.primaryAuthMethod === "email" && email) ||
        (input.primaryAuthMethod === "phone" && phone))
        ? input.primaryAuthMethod
        : derivePrimaryAuthMethod({ googleEmail, email, phone }),
    createdAt: input.createdAt,
    profile: {
      company: normalizeText(input.profile?.company),
      country: normalizeText(input.profile?.country),
      city: normalizeText(input.profile?.city),
      address: normalizeText(input.profile?.address),
      notes: normalizeText(input.profile?.notes),
    },
  };
}

export function isDuplicateUser(
  users: AuthUser[],
  payload: { username: string; email: string; phone: string; googleEmail: string },
  excludeUserId?: string,
) {
  const username = payload.username.trim().toLowerCase();
  const email = normalizeEmail(payload.email);
  const phone = normalizePhone(payload.phone);
  const googleEmail = normalizeEmail(payload.googleEmail);
  return users.some((user) => {
    if (excludeUserId && user.id === excludeUserId) return false;
    return (
      (username !== "" && user.username.toLowerCase() === username) ||
      (email !== "" && normalizeEmail(user.email) === email) ||
      (phone !== "" && normalizePhone(user.phone) === phone) ||
      (googleEmail !== "" && normalizeEmail(user.googleEmail) === googleEmail)
    );
  });
}

export function isTicketStatus(value: unknown): value is TicketStatus {
  return value === "open" || value === "waiting" || value === "resolved";
}

function normalizeTicketAttachment(input: unknown): TicketAttachment | null {
  const raw = (input ?? {}) as Partial<TicketAttachment>;
  const src = normalizeText(raw.src);
  if (src === "") return null;
  return {
    id: normalizeText(raw.id) || makeNowId("att"),
    name: normalizeText(raw.name) || "attachment",
    type: normalizeText(raw.type) || "image/*",
    src,
    sizeLabel: normalizeText(raw.sizeLabel),
  };
}

export function toTicketAttachment(input: TicketAttachmentInput): TicketAttachment {
  return {
    id: makeNowId("att"),
    name: normalizeText(input.name) || "attachment",
    type: normalizeText(input.type) || "image/*",
    src: normalizeText(input.src),
    sizeLabel: normalizeText(input.sizeLabel),
  };
}

export function createTicketMessage(
  author: AuthUser,
  message: string,
  attachments: TicketAttachmentInput[] = [],
  createdAt = new Date().toISOString(),
): TicketMessage {
  return {
    id: makeNowId("msg"),
    authorId: author.id,
    authorName: author.fullName,
    authorRole: author.role,
    message: normalizeText(message),
    createdAt,
    attachments: attachments.map((item) => toTicketAttachment(item)),
  };
}

function normalizeTicketMessage(input: unknown, users: AuthUser[], fallbackUserId: string, fallbackCreatedAt: string): TicketMessage | null {
  const raw = (input ?? {}) as Partial<TicketMessage> & { body?: string };
  const authorId = normalizeText(raw.authorId) || fallbackUserId;
  const matchedUser = users.find((user) => user.id === authorId);
  const message = normalizeText(raw.message || raw.body);
  if (message === "") return null;
  return {
    id: normalizeText(raw.id) || makeNowId("msg"),
    authorId,
    authorName: normalizeText(raw.authorName) || matchedUser?.fullName || "Bornshop Support",
    authorRole:
      raw.authorRole === "admin" || raw.authorRole === "user"
        ? raw.authorRole
        : matchedUser?.role || "user",
    message,
    createdAt: normalizeText(raw.createdAt) || fallbackCreatedAt,
    attachments: Array.isArray(raw.attachments)
      ? raw.attachments
          .map((attachment) => normalizeTicketAttachment(attachment))
          .filter((attachment): attachment is TicketAttachment => attachment !== null)
      : [],
  };
}

function normalizeTicket(input: unknown, users: AuthUser[]): SupportTicket | null {
  const raw = (input ?? {}) as Partial<SupportTicket>;
  const userId = normalizeText(raw.userId);
  const subject = normalizeText(raw.subject);
  const createdAt = normalizeText(raw.createdAt) || new Date().toISOString();
  if (userId === "" || subject === "") return null;

  const owner = users.find((user) => user.id === userId) ?? demoUser;
  const messages = Array.isArray(raw.messages)
    ? raw.messages
        .map((message) => normalizeTicketMessage(message, users, owner.id, createdAt))
        .filter((message): message is TicketMessage => message !== null)
    : [];
  const fallbackMessage = normalizeText(raw.lastMessage);

  if (messages.length === 0 && fallbackMessage !== "") {
    messages.push(createTicketMessage(owner, fallbackMessage, [], createdAt));
  }
  if (messages.length === 0) {
    messages.push(createTicketMessage(owner, "Yeni destek talebi olusturuldu.", [], createdAt));
  }

  const lastMessage = messages[messages.length - 1];
  return {
    id: normalizeText(raw.id) || makeNowId("tkt"),
    userId: owner.id,
    subject,
    status: isTicketStatus(raw.status) ? raw.status : "open",
    createdAt,
    updatedAt: normalizeText(raw.updatedAt) || lastMessage.createdAt,
    productId: normalizeText(raw.productId) || undefined,
    productName: normalizeText(raw.productName) || undefined,
    lastMessage: fallbackMessage || lastMessage.message,
    messages,
  };
}

export function upsertChatFromTicket(chats: ChatThread[], ticket: SupportTicket) {
  const existing = chats.find((chat) => chat.ticketId === ticket.id);
  const unread = ticket.messages.at(-1)?.authorRole === "admin" ? 1 : 0;
  const nextChat: ChatThread = {
    id: existing?.id ?? makeNowId("cht"),
    userId: ticket.userId,
    title: ticket.productName ? `${ticket.subject} / ${ticket.productName}` : ticket.subject,
    lastMessage: ticket.lastMessage,
    unread,
    ticketId: ticket.id,
    updatedAt: ticket.updatedAt,
  };
  return existing
    ? chats.map((chat) => (chat.id === existing.id ? nextChat : chat))
    : [nextChat, ...chats];
}

export function createWelcomeWorkspace(userId: string) {
  const createdAt = new Date().toISOString();
  const welcomeMessage = createTicketMessage(
    adminUser,
    "Hesabiniz acildi. Yeni sorularinizi bu panelden yonetebilirsiniz.",
    [],
    createdAt,
  );
  const welcomeTicket: SupportTicket = {
    id: makeNowId("tkt"),
    userId,
    subject: "Hos geldiniz",
    status: "open",
    createdAt,
    updatedAt: createdAt,
    lastMessage: welcomeMessage.message,
    messages: [welcomeMessage],
  };
  return {
    tickets: [welcomeTicket],
    orders: [
      {
        id: makeNowId("ord"),
        userId,
        status: "pending" as const,
        total: 0,
        placedAt: createdAt,
        items: [],
      },
    ],
    chats: upsertChatFromTicket([], welcomeTicket),
  };
}

export function ensureUserWorkspace(
  userId: string,
  tickets: SupportTicket[],
  orders: UserOrder[],
  chats: ChatThread[],
) {
  if (tickets.some((ticket) => ticket.userId === userId)) {
    return { tickets, orders, chats };
  }
  const workspace = createWelcomeWorkspace(userId);
  return {
    tickets: [...workspace.tickets, ...tickets],
    orders: [...workspace.orders, ...orders],
    chats: [...workspace.chats, ...chats],
  };
}

export function normalizeSiteSettings(input: unknown): SiteSettings {
  const raw = (input ?? {}) as Partial<SiteSettings>;
  const heroImageFile = normalizeText(raw.heroImageFile) || defaultSiteSettings.heroImageFile;
  const introImageFile = normalizeText(raw.introImageFile) || defaultSiteSettings.introImageFile;
  return {
    heroImageFile,
    heroImageSrc: normalizeText(raw.heroImageSrc) || toMediaPath(heroImageFile),
    introImageFile,
    introImageSrc: normalizeText(raw.introImageSrc) || toMediaPath(introImageFile),
    supportEmail: normalizeText(raw.supportEmail) || defaultSiteSettings.supportEmail,
    supportPhone: normalizeText(raw.supportPhone) || defaultSiteSettings.supportPhone,
    instagramUrl: normalizeText(raw.instagramUrl) || defaultSiteSettings.instagramUrl,
    showroomLocation: normalizeText(raw.showroomLocation) || defaultSiteSettings.showroomLocation,
  };
}

export function normalizeEditableContent(input: unknown): EditableContentMap {
  const defaults = createSeedEditableContent();
  const raw = (input ?? {}) as Partial<EditableContentMap>;
  return {
    heroTitle: { ...defaults.heroTitle, ...raw.heroTitle },
    heroDescription: { ...defaults.heroDescription, ...raw.heroDescription },
    aboutTitle: { ...defaults.aboutTitle, ...raw.aboutTitle },
    aboutDescription: { ...defaults.aboutDescription, ...raw.aboutDescription },
    productionTitle: { ...defaults.productionTitle, ...raw.productionTitle },
    productionDescription: { ...defaults.productionDescription, ...raw.productionDescription },
    socialTitle: { ...defaults.socialTitle, ...raw.socialTitle },
    socialDescription: { ...defaults.socialDescription, ...raw.socialDescription },
    contactTitle: { ...defaults.contactTitle, ...raw.contactTitle },
    contactDescription: { ...defaults.contactDescription, ...raw.contactDescription },
  };
}

export function createProductFromDraft(payload: ProductEditorInput): Product {
  return {
    id: payload.id ?? makeNowId("mgt"),
    slug:
      payload.id ??
      payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    name: cloneLocalized(payload.name),
    teaser: cloneLocalized(payload.teaser),
    highlight: cloneLocalized(payload.highlight),
    type: payload.type,
    material: payload.material,
    size: payload.size,
    origin: payload.origin,
    price: payload.price,
    imageSrc: payload.imageSrc,
    imageFile: payload.imageFile,
  };
}

export function normalizePersistedState(state: unknown, fallback: {
  users: AuthUser[];
  products: Product[];
  categories: AdminCategory[];
  tickets: SupportTicket[];
  orders: UserOrder[];
  chats: ChatThread[];
  favorites: string[];
}) {
  const raw = (state ?? {}) as {
    users?: Array<Partial<AuthUser>>;
    currentUserId?: string;
    products?: Product[];
    categories?: AdminCategory[];
    editableContent?: EditableContentMap;
    tickets?: SupportTicket[];
    orders?: UserOrder[];
    chats?: ChatThread[];
    siteSettings?: SiteSettings;
    favorites?: string[];
  };

  const users =
    Array.isArray(raw.users) && raw.users.length > 0
      ? raw.users
          .map((user) => {
            if (!user.id || !user.fullName || !user.username || !user.role) return null;
            return createUserFromInput({
              id: user.id,
              fullName: user.fullName,
              username: user.username,
              role: user.role,
              createdAt: user.createdAt ?? new Date().toISOString(),
              email: user.email,
              phone: user.phone,
              googleEmail: user.googleEmail,
              password: user.password,
              primaryAuthMethod: user.primaryAuthMethod,
              profile: user.profile,
            });
          })
          .filter((user): user is AuthUser => user !== null)
      : fallback.users;

  const tickets =
    Array.isArray(raw.tickets) && raw.tickets.length > 0
      ? raw.tickets
          .map((ticket) => normalizeTicket(ticket, users))
          .filter((ticket): ticket is SupportTicket => ticket !== null)
      : fallback.tickets;

  const chats = tickets.reduce(
    (allChats, ticket) => upsertChatFromTicket(allChats, ticket),
    Array.isArray(raw.chats) ? raw.chats : fallback.chats,
  );

  return {
    users,
    currentUserId:
      typeof raw.currentUserId === "string" && users.some((user) => user.id === raw.currentUserId)
        ? raw.currentUserId
        : null,
    products: Array.isArray(raw.products) && raw.products.length > 0 ? raw.products : fallback.products,
    categories:
      Array.isArray(raw.categories) && raw.categories.length > 0 ? raw.categories : fallback.categories,
    editableContent: normalizeEditableContent(raw.editableContent),
    tickets,
    orders: Array.isArray(raw.orders) && raw.orders.length > 0 ? raw.orders : fallback.orders,
    chats,
    siteSettings: normalizeSiteSettings(raw.siteSettings),
    favorites: Array.isArray(raw.favorites) ? raw.favorites : fallback.favorites,
  };
}

export const fallbackUsers = [adminUser, demoUser];
