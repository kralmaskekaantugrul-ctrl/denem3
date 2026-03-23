"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  AuthUser,
  ChatThread,
  CreateTicketInput,
  EditableContentMap,
  EditableContentKey,
  LoginUserInput,
  ProductEditorInput,
  RegisterUserInput,
  ReplyTicketInput,
  SaveCurrentUserProfileInput,
  SiteSettings,
  SupportTicket,
  TicketStatus,
} from "@/types/panel";
import type { Product } from "@/types/product";
import type { ContentLanguage } from "@/types/site";
import {
  createSeedEditableContent,
  defaultSiteSettings,
  emptyProfile,
  seededCategories,
  seededOrders,
  seededProducts,
  seededTickets,
} from "@/store/bornshop-store-seeds";
import {
  createProductFromDraft,
  createTicketMessage,
  createUserFromInput,
  ensureUserWorkspace,
  fallbackUsers,
  hasAnyLoginMethod,
  isDuplicateUser,
  makeNowId,
  normalizeEmail,
  normalizePersistedState,
  normalizePhone,
  normalizeText,
  toMediaPath,
  upsertChatFromTicket,
} from "@/store/bornshop-store-utils";

type ActionResult = { ok: boolean; message: string; ticketId?: string };

type StoreState = {
  users: typeof fallbackUsers;
  currentUserId: string | null;
  products: Product[];
  categories: typeof seededCategories;
  editableContent: ReturnType<typeof createSeedEditableContent>;
  tickets: SupportTicket[];
  orders: typeof seededOrders;
  chats: ChatThread[];
  siteSettings: SiteSettings;
  hydratePanelData: (payload: {
    currentUser?: AuthUser | null;
    users?: AuthUser[];
    tickets?: SupportTicket[];
    siteSettings?: SiteSettings;
    editableContent?: EditableContentMap;
  }) => void;
  replaceCatalogData: (payload: { products: Product[]; categories: typeof seededCategories }) => void;
  registerUser: (payload: RegisterUserInput) => ActionResult;
  loginUser: (payload: LoginUserInput) => ActionResult;
  logout: () => void;
  saveCurrentUserProfile: (payload: SaveCurrentUserProfileInput) => ActionResult;
  updateSiteSettings: (payload: Partial<SiteSettings>) => void;
  addOrUpdateProduct: (payload: ProductEditorInput) => void;
  removeProduct: (id: string) => void;
  addCategory: (name: string) => void;
  removeCategory: (id: string) => void;
  updateEditableContent: (
    key: EditableContentKey,
    language: ContentLanguage,
    value: string,
  ) => void;
  createTicket: (payload: CreateTicketInput) => ActionResult;
  replyToTicket: (payload: ReplyTicketInput) => ActionResult;
  setTicketStatus: (payload: { ticketId: string; status: TicketStatus }) => ActionResult;
  removeUser: (id: string) => void;
  favorites: string[];
  toggleFavorite: (productId: string) => void;
};

const fallbackChats = seededTickets.reduce(
  (allChats, ticket) => upsertChatFromTicket(allChats, ticket),
  [] as ChatThread[],
);

function mergeUsers(existingUsers: AuthUser[], incomingUsers?: AuthUser[], currentUser?: AuthUser | null) {
  const mergedUsers = new Map(existingUsers.map((user) => [user.id, user]));

  for (const incomingUser of incomingUsers ?? []) {
    const existingUser = mergedUsers.get(incomingUser.id);
    mergedUsers.set(incomingUser.id, {
      ...(existingUser ?? {}),
      ...incomingUser,
      password: incomingUser.password || existingUser?.password || "",
      profile: {
        ...(existingUser?.profile ?? emptyProfile),
        ...(incomingUser.profile ?? emptyProfile),
      },
    });
  }

  if (currentUser) {
    const existingUser = mergedUsers.get(currentUser.id);
    mergedUsers.set(currentUser.id, {
      ...(existingUser ?? {}),
      ...currentUser,
      password: currentUser.password || existingUser?.password || "",
      profile: {
        ...(existingUser?.profile ?? emptyProfile),
        ...(currentUser.profile ?? emptyProfile),
      },
    });
  }

  return Array.from(mergedUsers.values());
}

export const useBornshopAppStore = create<StoreState>()(
  persist(
    (set, get) => ({
      users: fallbackUsers,
      currentUserId: null,
      products: seededProducts,
      categories: seededCategories,
      editableContent: createSeedEditableContent(),
      tickets: seededTickets,
      orders: seededOrders,
      chats: fallbackChats,
      favorites: [],
      siteSettings: defaultSiteSettings,
      hydratePanelData: (payload) =>
        set((state) => {
          const nextUsers = mergeUsers(state.users, payload.users, payload.currentUser);
          const nextTickets = payload.tickets ?? state.tickets;
          const nextEditableContent = payload.editableContent
            ? (Object.keys(state.editableContent) as Array<keyof typeof state.editableContent>).reduce(
                (allContent, key) => ({
                  ...allContent,
                  [key]: {
                    tr: payload.editableContent?.[key]?.tr || state.editableContent[key].tr,
                    en: payload.editableContent?.[key]?.en || state.editableContent[key].en,
                    el: payload.editableContent?.[key]?.el || state.editableContent[key].el,
                  },
                }),
                {} as typeof state.editableContent,
              )
            : state.editableContent;
          const nextCurrentUserId =
            payload.currentUser?.id ??
            (state.currentUserId && nextUsers.some((user) => user.id === state.currentUserId)
              ? state.currentUserId
              : state.currentUserId);

          return {
            users: nextUsers,
            currentUserId: nextCurrentUserId,
            tickets: nextTickets,
            chats: nextTickets.reduce(
              (allChats, ticket) => upsertChatFromTicket(allChats, ticket),
              state.chats.filter((chat) => !chat.ticketId),
            ),
            siteSettings: payload.siteSettings ?? state.siteSettings,
            editableContent: nextEditableContent,
          };
        }),
      replaceCatalogData: ({ products, categories }) =>
        set((state) => ({
          products: Array.isArray(products) ? products : state.products,
          categories: Array.isArray(categories) ? categories : state.categories,
        })),
      registerUser: (payload) => {
        const state = get();
        const fullName = normalizeText(payload.fullName);
        const username = normalizeText(payload.username).toLowerCase();
        const email = normalizeEmail(payload.email);
        const phone = normalizePhone(payload.phone);
        const googleEmail = normalizeEmail(payload.googleEmail);
        const password = normalizeText(payload.password);

        if (fullName.length < 2 || username.length < 3) {
          return { ok: false, message: "Ad soyad ve kullanici adi gerekli." };
        }
        if (payload.method === "email" && (email === "" || password.length < 6)) {
          return { ok: false, message: "E-posta ve sifre zorunlu." };
        }
        if (payload.method === "phone" && (phone === "" || password.length < 6)) {
          return { ok: false, message: "Telefon ve sifre zorunlu." };
        }
        if (payload.method === "google" && googleEmail === "") {
          return { ok: false, message: "Google Gmail gerekli." };
        }
        if (isDuplicateUser(state.users, { username, email, phone, googleEmail })) {
          return { ok: false, message: "Bu bilgilerle zaten bir hesap var." };
        }

        const newUser = createUserFromInput({
          id: makeNowId("usr"),
          fullName,
          username,
          email,
          phone,
          googleEmail,
          password,
          role: "user",
          primaryAuthMethod: payload.method,
          createdAt: new Date().toISOString(),
          profile: emptyProfile,
        });

        if (!hasAnyLoginMethod({ googleEmail: newUser.googleEmail, email: newUser.email, phone: newUser.phone })) {
          return { ok: false, message: "En az bir giris yontemi zorunlu." };
        }

        const workspace = ensureUserWorkspace(newUser.id, state.tickets, state.orders, state.chats);
        set({
          users: [...state.users, newUser],
          currentUserId: newUser.id,
          tickets: workspace.tickets,
          orders: workspace.orders,
          chats: workspace.chats,
        });
        return { ok: true, message: "Kayit tamamlandi." };
      },
      loginUser: ({ method, identifier, password }) => {
        const state = get();
        const normalizedIdentifier = method === "phone" ? normalizePhone(identifier) : normalizeEmail(identifier);
        const user = state.users.find((item) =>
          method === "google"
            ? normalizeEmail(item.googleEmail) === normalizedIdentifier
            : method === "email"
              ? normalizeEmail(item.email) === normalizedIdentifier
              : normalizePhone(item.phone) === normalizedIdentifier,
        );
        if (!user) return { ok: false, message: "Giris bilgileri bulunamadi." };
        if (method !== "google" && user.password !== normalizeText(password)) {
          return { ok: false, message: "Giris bilgileri hatali." };
        }
        set({ currentUserId: user.id });
        return { ok: true, message: "Giris basarili." };
      },
      logout: () => set({ currentUserId: null }),
      saveCurrentUserProfile: (payload) => {
        const state = get();
        const currentUser = state.users.find((user) => user.id === state.currentUserId);
        if (!currentUser) return { ok: false, message: "Kullanici bulunamadi." };

        const email = normalizeEmail(payload.email);
        const phone = normalizePhone(payload.phone);
        const googleEmail = normalizeEmail(payload.googleEmail);
        const username = normalizeText(payload.username).toLowerCase();

        if (!hasAnyLoginMethod({ googleEmail, email, phone })) {
          return { ok: false, message: "En az bir giris yontemi kalmali." };
        }
        const nextPassword = normalizeText(payload.password) || currentUser.password;
        if ((email !== "" || phone !== "") && normalizeText(nextPassword).length < 6) {
          return { ok: false, message: "E-posta veya telefon girisi icin sifre en az 6 karakter olmali." };
        }
        if (
          isDuplicateUser(
            state.users,
            { username, email, phone, googleEmail },
            currentUser.id,
          )
        ) {
          return { ok: false, message: "Bu bilgiler baska bir hesapta kullaniliyor." };
        }

        const nextUser = createUserFromInput({
          ...currentUser,
          fullName: payload.fullName,
          username,
          email,
          phone,
          googleEmail,
          password: nextPassword,
          primaryAuthMethod: payload.primaryAuthMethod,
          profile: payload.profile,
        });

        set({
          users: state.users.map((user) => (user.id === currentUser.id ? nextUser : user)),
          tickets: state.tickets.map((ticket) => ({
            ...ticket,
            messages: ticket.messages.map((message) =>
              message.authorId === nextUser.id ? { ...message, authorName: nextUser.fullName } : message,
            ),
          })),
        });

        return { ok: true, message: "Profil guncellendi." };
      },
      updateSiteSettings: (payload) =>
        set((state) => ({
          siteSettings: {
            ...state.siteSettings,
            ...payload,
            heroImageSrc: payload.heroImageFile ? toMediaPath(payload.heroImageFile) : state.siteSettings.heroImageSrc,
            introImageSrc: payload.introImageFile ? toMediaPath(payload.introImageFile) : state.siteSettings.introImageSrc,
          },
        })),
      addOrUpdateProduct: (payload) => {
        const state = get();
        const nextProduct = createProductFromDraft(payload);
        set({
          products: state.products.some((product) => product.id === nextProduct.id)
            ? state.products.map((product) => (product.id === nextProduct.id ? nextProduct : product))
            : [nextProduct, ...state.products],
        });
      },
      removeProduct: (id) => set((state) => ({ products: state.products.filter((product) => product.id !== id) })),
      addCategory: (name) =>
        set((state) => ({
          categories: [
            ...state.categories,
            {
              id: makeNowId("cat"),
              slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
              name: { tr: name, en: name, el: name },
              description: { tr: `${name} collection`, en: `${name} collection`, el: `${name} collection` },
            },
          ],
        })),
      removeCategory: (id) => set((state) => ({ categories: state.categories.filter((category) => category.id !== id) })),
      updateEditableContent: (key, language, value) =>
        set((state) => ({
          editableContent: { ...state.editableContent, [key]: { ...state.editableContent[key], [language]: value } },
        })),
      createTicket: (payload) => {
        const state = get();
        const currentUser = state.users.find((user) => user.id === state.currentUserId);
        if (!currentUser) return { ok: false, message: "Ticket olusturmak icin giris yapmalisin." };
        const subject = normalizeText(payload.subject);
        const message = normalizeText(payload.message);
        if (subject.length < 2 || message.length < 5) {
          return { ok: false, message: "Konu ve mesaj alanlari zorunlu." };
        }

        const createdAt = new Date().toISOString();
        const firstMessage = createTicketMessage(currentUser, message, payload.attachments ?? [], createdAt);
        const ticket: SupportTicket = {
          id: makeNowId("tkt"),
          userId: currentUser.id,
          subject,
          status: "open",
          createdAt,
          updatedAt: createdAt,
          productId: normalizeText(payload.productId) || undefined,
          productName: normalizeText(payload.productName) || undefined,
          lastMessage: firstMessage.message,
          messages: [firstMessage],
        };
        set({ tickets: [ticket, ...state.tickets], chats: upsertChatFromTicket(state.chats, ticket) });
        return { ok: true, message: "Ticket olusturuldu.", ticketId: ticket.id };
      },
      replyToTicket: (payload) => {
        const state = get();
        const actor = state.users.find((user) => user.id === state.currentUserId);
        const ticket = state.tickets.find((item) => item.id === payload.ticketId);
        if (!actor || !ticket) return { ok: false, message: "Ticket kaydi bulunamadi." };
        if (payload.asAdmin && actor.role !== "admin") return { ok: false, message: "Bu islem icin admin yetkisi gerekli." };
        if (!payload.asAdmin && ticket.userId !== actor.id) return { ok: false, message: "Bu ticket sadece sahibine aciktir." };
        const message = normalizeText(payload.message);
        if (message.length < 2) return { ok: false, message: "Mesaj alani bos birakilamaz." };

        const nextMessage = createTicketMessage(actor, message, payload.attachments ?? []);
        const nextTicket: SupportTicket = {
          ...ticket,
          status: payload.status ?? (payload.asAdmin ? "waiting" : "open"),
          updatedAt: nextMessage.createdAt,
          lastMessage: nextMessage.message,
          messages: [...ticket.messages, nextMessage],
        };
        set({
          tickets: state.tickets.map((item) => (item.id === ticket.id ? nextTicket : item)),
          chats: upsertChatFromTicket(state.chats, nextTicket),
        });
        return { ok: true, message: "Mesaj gonderildi.", ticketId: ticket.id };
      },
      setTicketStatus: ({ ticketId, status }) => {
        const state = get();
        const actor = state.users.find((user) => user.id === state.currentUserId);
        const ticket = state.tickets.find((item) => item.id === ticketId);
        if (!actor || actor.role !== "admin") return { ok: false, message: "Bu islem icin admin yetkisi gerekli." };
        if (!ticket) return { ok: false, message: "Ticket kaydi bulunamadi." };
        const nextTicket = { ...ticket, status, updatedAt: new Date().toISOString() };
        set({
          tickets: state.tickets.map((item) => (item.id === ticket.id ? nextTicket : item)),
          chats: upsertChatFromTicket(state.chats, nextTicket),
        });
        return { ok: true, message: "Ticket durumu guncellendi.", ticketId };
      },
      removeUser: (id) =>
        set((state) => {
          if (state.users.find((user) => user.id === id)?.role === "admin") return state;
          return {
            users: state.users.filter((user) => user.id !== id),
            currentUserId: state.currentUserId === id ? null : state.currentUserId,
            orders: state.orders.filter((order) => order.userId !== id),
            tickets: state.tickets.filter((ticket) => ticket.userId !== id),
            chats: state.chats.filter((chat) => chat.userId !== id),
          };
        }),
      toggleFavorite: (productId) =>
        set((state) => {
          const isFavorite = state.favorites.includes(productId);
          return {
            favorites: isFavorite
              ? state.favorites.filter((id) => id !== productId)
              : [...state.favorites, productId],
          };
        }),
    }),
    {
      name: "bornshop-app-store",
      version: 3,
      migrate: (persistedState) =>
        normalizePersistedState(persistedState, {
          users: fallbackUsers,
          products: seededProducts,
          categories: seededCategories,
          tickets: seededTickets,
          orders: seededOrders,
          chats: fallbackChats,
          favorites: [],
        }),
    },
  ),
);
