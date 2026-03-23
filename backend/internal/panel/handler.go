package panel

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	"bornshop-backend/internal/config"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"
)

const sessionCookieName = "bornshop_session"
const googleStateCookieName = "bornshop_google_state"

type Handler struct {
	cfg     *config.Config
	service *Service
}

func NewHandler(cfg *config.Config, dbPool *pgxpool.Pool) *Handler {
	return &Handler{
		cfg:     cfg,
		service: NewService(dbPool, cfg.Google.ClientID != "" && cfg.Google.ClientSecret != ""),
	}
}

func (h *Handler) EnsureSeedData(ctx context.Context) error {
	return h.service.EnsureSeedData(ctx)
}

func (h *Handler) Bootstrap(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": err.Error()})
	}

	response, err := h.service.GetBootstrap(c.UserContext(), actor)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(response)
}

func (h *Handler) Users(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil || actor == nil || actor.Role != "admin" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "admin access required"})
	}

	users, err := h.service.ListUsers(c.UserContext())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"users": users})
}

func (h *Handler) SaveSiteSettings(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": err.Error()})
	}

	var payload SiteSettingsRequest
	if err := c.BodyParser(&payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	settings, err := h.service.SaveSiteSettings(c.UserContext(), actor, payload)
	if err != nil {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"siteSettings": settings})
}

func (h *Handler) SaveEditableContent(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": err.Error()})
	}

	var payload SaveContentRequest
	if err := c.BodyParser(&payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	if err := h.service.SaveEditableContent(c.UserContext(), actor, c.Params("key"), payload.Locale, payload.Value); err != nil {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ok": true})
}

func (h *Handler) SyncUser(c *fiber.Ctx) error {
	var payload SyncUserRequest
	if err := c.BodyParser(&payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	user, err := h.service.SyncUser(c.UserContext(), payload)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"user": user.UserResponse})
}

func (h *Handler) CreateTicket(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": err.Error()})
	}

	var payload CreateTicketRequest
	if err := c.BodyParser(&payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	ticket, err := h.service.CreateTicket(c.UserContext(), actor, payload)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ticket": ticket})
}

func (h *Handler) ReplyTicket(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": err.Error()})
	}

	var payload ReplyTicketRequest
	if err := c.BodyParser(&payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	ticket, err := h.service.ReplyToTicket(c.UserContext(), actor, c.Params("ticketId"), payload, false)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ticket": ticket})
}

func (h *Handler) AdminReplyTicket(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": err.Error()})
	}

	var payload ReplyTicketRequest
	if err := c.BodyParser(&payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	ticket, err := h.service.ReplyToTicket(c.UserContext(), actor, c.Params("ticketId"), payload, true)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ticket": ticket})
}

func (h *Handler) UpdateTicketStatus(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": err.Error()})
	}

	var payload struct {
		Status string `json:"status"`
	}
	if err := c.BodyParser(&payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	ticket, err := h.service.UpdateTicketStatus(c.UserContext(), actor, c.Params("ticketId"), payload.Status)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ticket": ticket})
}

func (h *Handler) DeleteTicket(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": err.Error()})
	}

	if err := h.service.DeleteTicket(c.UserContext(), actor, c.Params("ticketId")); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ok": true})
}

func (h *Handler) Me(c *fiber.Ctx) error {
	actor, err := h.resolveActor(c)
	if err != nil || actor == nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "session not found"})
	}

	return c.JSON(fiber.Map{"user": actor.UserResponse})
}

func (h *Handler) Logout(c *fiber.Ctx) error {
	token := c.Cookies(sessionCookieName)
	if err := h.service.DeleteSession(c.UserContext(), token); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	c.Cookie(&fiber.Cookie{
		Name:     sessionCookieName,
		Value:    "",
		Path:     "/",
		HTTPOnly: true,
		Expires:  time.Now().Add(-1 * time.Hour),
	})

	return c.JSON(fiber.Map{"ok": true})
}

func (h *Handler) GoogleStatus(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"enabled": h.service.googleEnabled})
}

func (h *Handler) GoogleStart(c *fiber.Ctx) error {
	if !h.service.googleEnabled {
		return c.Redirect(fmt.Sprintf("%s/login?google=unavailable", h.cfg.App.FrontendURL), fiber.StatusTemporaryRedirect)
	}

	state, err := generateToken()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	c.Cookie(&fiber.Cookie{
		Name:     googleStateCookieName,
		Value:    state,
		Path:     "/",
		HTTPOnly: true,
		Expires:  time.Now().Add(10 * time.Minute),
		SameSite: "Lax",
	})

	params := url.Values{}
	params.Set("client_id", h.cfg.Google.ClientID)
	params.Set("redirect_uri", h.cfg.Google.RedirectURL)
	params.Set("response_type", "code")
	params.Set("scope", "openid email profile")
	params.Set("access_type", "offline")
	params.Set("prompt", "select_account")
	params.Set("state", state)

	return c.Redirect("https://accounts.google.com/o/oauth2/v2/auth?"+params.Encode(), fiber.StatusTemporaryRedirect)
}

func (h *Handler) GoogleCallback(c *fiber.Ctx) error {
	if !h.service.googleEnabled {
		return c.Redirect(fmt.Sprintf("%s/login?google=unavailable", h.cfg.App.FrontendURL), fiber.StatusTemporaryRedirect)
	}

	state := c.Query("state")
	if state == "" || state != c.Cookies(googleStateCookieName) {
		return c.Redirect(fmt.Sprintf("%s/login?google=state_error", h.cfg.App.FrontendURL), fiber.StatusTemporaryRedirect)
	}

	code := c.Query("code")
	if code == "" {
		return c.Redirect(fmt.Sprintf("%s/login?google=code_missing", h.cfg.App.FrontendURL), fiber.StatusTemporaryRedirect)
	}

	userInfo, err := exchangeGoogleCode(code, h.cfg.Google.ClientID, h.cfg.Google.ClientSecret, h.cfg.Google.RedirectURL)
	if err != nil {
		return c.Redirect(fmt.Sprintf("%s/login?google=oauth_failed", h.cfg.App.FrontendURL), fiber.StatusTemporaryRedirect)
	}

	actor, err := h.service.FindOrCreateGoogleUser(c.UserContext(), userInfo.Name, userInfo.Email)
	if err != nil {
		return c.Redirect(fmt.Sprintf("%s/login?google=user_failed", h.cfg.App.FrontendURL), fiber.StatusTemporaryRedirect)
	}

	token, err := h.service.CreateSession(c.UserContext(), actor.ID, "google")
	if err != nil {
		return c.Redirect(fmt.Sprintf("%s/login?google=session_failed", h.cfg.App.FrontendURL), fiber.StatusTemporaryRedirect)
	}

	c.Cookie(&fiber.Cookie{
		Name:     sessionCookieName,
		Value:    token,
		Path:     "/",
		HTTPOnly: true,
		Expires:  time.Now().Add(30 * 24 * time.Hour),
		SameSite: "Lax",
	})
	c.Cookie(&fiber.Cookie{
		Name:     googleStateCookieName,
		Value:    "",
		Path:     "/",
		HTTPOnly: true,
		Expires:  time.Now().Add(-1 * time.Hour),
	})

	return c.Redirect(h.cfg.Google.FrontendSuccessURL, fiber.StatusTemporaryRedirect)
}

func (h *Handler) resolveActor(c *fiber.Ctx) (*Actor, error) {
	return h.service.ResolveActor(
		c.UserContext(),
		c.Get("X-User-ID"),
		c.Cookies(sessionCookieName),
	)
}

type googleTokenResponse struct {
	AccessToken string `json:"access_token"`
}

type googleUserInfo struct {
	Email string `json:"email"`
	Name  string `json:"name"`
}

func exchangeGoogleCode(code string, clientID string, clientSecret string, redirectURL string) (*googleUserInfo, error) {
	form := url.Values{}
	form.Set("code", code)
	form.Set("client_id", clientID)
	form.Set("client_secret", clientSecret)
	form.Set("redirect_uri", redirectURL)
	form.Set("grant_type", "authorization_code")

	httpClient := &http.Client{Timeout: 15 * time.Second}
	tokenResponse, err := httpClient.Post(
		"https://oauth2.googleapis.com/token",
		"application/x-www-form-urlencoded",
		bytes.NewBufferString(form.Encode()),
	)
	if err != nil {
		return nil, err
	}
	defer tokenResponse.Body.Close()

	if tokenResponse.StatusCode >= 300 {
		body, _ := io.ReadAll(tokenResponse.Body)
		return nil, fmt.Errorf("google token exchange failed: %s", string(body))
	}

	var tokenPayload googleTokenResponse
	if err := json.NewDecoder(tokenResponse.Body).Decode(&tokenPayload); err != nil {
		return nil, err
	}

	request, err := http.NewRequest(http.MethodGet, "https://www.googleapis.com/oauth2/v3/userinfo", nil)
	if err != nil {
		return nil, err
	}
	request.Header.Set("Authorization", "Bearer "+tokenPayload.AccessToken)

	userResponse, err := httpClient.Do(request)
	if err != nil {
		return nil, err
	}
	defer userResponse.Body.Close()

	if userResponse.StatusCode >= 300 {
		body, _ := io.ReadAll(userResponse.Body)
		return nil, fmt.Errorf("google userinfo failed: %s", string(body))
	}

	var userInfo googleUserInfo
	if err := json.NewDecoder(userResponse.Body).Decode(&userInfo); err != nil {
		return nil, err
	}

	if strings.TrimSpace(userInfo.Email) == "" {
		return nil, fmt.Errorf("google userinfo email missing")
	}

	return &userInfo, nil
}
