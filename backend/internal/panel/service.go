package panel

import (
	"context"
	"fmt"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Service struct {
	dbPool         *pgxpool.Pool
	googleEnabled bool
}

func NewService(dbPool *pgxpool.Pool, googleEnabled bool) *Service {
	return &Service{
		dbPool:         dbPool,
		googleEnabled: googleEnabled,
	}
}

func (s *Service) EnsureSeedData(ctx context.Context) error {
	if _, err := s.dbPool.Exec(
		ctx,
		`INSERT INTO app_site_settings
			(id, hero_image_file, hero_image_src, intro_image_file, intro_image_src, support_email, support_phone, instagram_url, showroom_location)
		 VALUES (1, '56.jpeg', '/assets/media/56.jpeg', '56.jpeg', '/assets/media/56.jpeg', 'hello@bornshop.eu', '+90 555 555 55 55', 'https://instagram.com/bornshop', 'Izmir / Athens')
		 ON CONFLICT (id) DO NOTHING`,
	); err != nil {
		return fmt.Errorf("seed app site settings: %w", err)
	}

	if err := s.seedUser(ctx, Actor{UserResponse: UserResponse{
		ID:                "admin-seed",
		FullName:          "Bornshop Admin",
		Username:          "admin",
		Email:             "admin@bornshop.local",
		Phone:             "+90 555 000 0000",
		GoogleEmail:       "admin@gmail.com",
		Role:              "admin",
		PrimaryAuthMethod: "email",
		CreatedAt:         time.Date(2026, 3, 20, 9, 0, 0, 0, time.UTC).Format(time.RFC3339),
		Profile: UserProfileResponse{
			Company: "Bornshop HQ",
			Country: "Turkiye",
			City:    "Izmir",
			Address: "Bornshop atelier",
			Notes:   "Seed admin account",
		},
	}}); err != nil {
		return err
	}

	if err := s.seedUser(ctx, Actor{UserResponse: UserResponse{
		ID:                "demo-user",
		FullName:          "Aylin Demir",
		Username:          "aylin",
		Email:             "aylin@bornshop.eu",
		Phone:             "+90 532 111 2233",
		GoogleEmail:       "aylin.demo@gmail.com",
		Role:              "user",
		PrimaryAuthMethod: "email",
		CreatedAt:         time.Date(2026, 3, 20, 9, 15, 0, 0, time.UTC).Format(time.RFC3339),
		Profile: UserProfileResponse{
			Company: "Aylin Boutique",
			Country: "Turkiye",
			City:    "Izmir",
			Address: "Alsancak",
			Notes:   "Demo customer profile",
		},
	}}); err != nil {
		return err
	}

	var ticketCount int
	if err := s.dbPool.QueryRow(ctx, `SELECT COUNT(*) FROM app_support_tickets`).Scan(&ticketCount); err != nil {
		return fmt.Errorf("count app support tickets: %w", err)
	}

	if ticketCount == 0 {
		if err := s.createSeedTicket(
			ctx,
			"tkt-5001",
			"demo-user",
			"Teslim suresi bilgisi",
			"",
			"",
			[]seedMessage{
				{
					ID:         "msg-5001-a",
					AuthorID:   "demo-user",
					AuthorName: "Aylin Demir",
					AuthorRole: "user",
					Message:    "Almanya teslimati icin yaklasik sureyi ogrenmek istiyorum.",
					CreatedAt:  time.Date(2026, 3, 18, 10, 0, 0, 0, time.UTC),
				},
				{
					ID:         "msg-5001-b",
					AuthorID:   "admin-seed",
					AuthorName: "Bornshop Admin",
					AuthorRole: "admin",
					Message:    "Numune onayi sonrasi ortalama 6-8 is gunu icinde teslimat planliyoruz.",
					CreatedAt:  time.Date(2026, 3, 18, 14, 0, 0, 0, time.UTC),
				},
			},
		); err != nil {
			return err
		}
	}

	return nil
}

type seedMessage struct {
	ID         string
	AuthorID   string
	AuthorName string
	AuthorRole string
	Message    string
	CreatedAt  time.Time
}

func (s *Service) createSeedTicket(
	ctx context.Context,
	ticketID string,
	userID string,
	subject string,
	productID string,
	productName string,
	messages []seedMessage,
) error {
	tx, err := s.dbPool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin seed ticket transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	lastMessage := ""
	updatedAt := time.Now().UTC()
	if len(messages) > 0 {
		lastMessage = messages[len(messages)-1].Message
		updatedAt = messages[len(messages)-1].CreatedAt
	}

	if _, err := tx.Exec(
		ctx,
		`INSERT INTO app_support_tickets
			(id, user_id, product_id, product_name, subject, status, last_message, created_at, updated_at)
		 VALUES ($1, $2, NULLIF($3, ''), NULLIF($4, ''), $5, 'waiting', $6, $7, $8)`,
		ticketID,
		userID,
		productID,
		productName,
		subject,
		lastMessage,
		messages[0].CreatedAt,
		updatedAt,
	); err != nil {
		return fmt.Errorf("insert seed ticket: %w", err)
	}

	for _, message := range messages {
		if _, err := tx.Exec(
			ctx,
			`INSERT INTO app_support_messages
				(id, ticket_id, author_user_id, author_name, author_role, message, created_at)
			 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
			message.ID,
			ticketID,
			message.AuthorID,
			message.AuthorName,
			message.AuthorRole,
			message.Message,
			message.CreatedAt,
		); err != nil {
			return fmt.Errorf("insert seed ticket message: %w", err)
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit seed ticket transaction: %w", err)
	}

	return nil
}

func (s *Service) seedUser(ctx context.Context, user Actor) error {
	if _, err := s.dbPool.Exec(
		ctx,
		`INSERT INTO app_users
			(id, full_name, username, email, phone, google_email, role, primary_auth_method, company, country, city, address, notes)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
		 ON CONFLICT (id) DO UPDATE SET
		 	full_name = EXCLUDED.full_name,
		 	username = EXCLUDED.username,
		 	email = EXCLUDED.email,
		 	phone = EXCLUDED.phone,
		 	google_email = EXCLUDED.google_email,
		 	role = EXCLUDED.role,
		 	primary_auth_method = EXCLUDED.primary_auth_method,
		 	company = EXCLUDED.company,
		 	country = EXCLUDED.country,
		 	city = EXCLUDED.city,
		 	address = EXCLUDED.address,
		 	notes = EXCLUDED.notes,
		 	updated_at = now()`,
		user.ID,
		user.FullName,
		user.Username,
		user.Email,
		user.Phone,
		user.GoogleEmail,
		user.Role,
		user.PrimaryAuthMethod,
		user.Profile.Company,
		user.Profile.Country,
		user.Profile.City,
		user.Profile.Address,
		user.Profile.Notes,
	); err != nil {
		return fmt.Errorf("seed app user %s: %w", user.ID, err)
	}

	return nil
}

func (s *Service) ResolveActor(ctx context.Context, userID string, sessionToken string) (*Actor, error) {
	if strings.TrimSpace(sessionToken) != "" {
		user, err := s.findUserBySessionToken(ctx, sessionToken)
		if err == nil && user != nil {
			return user, nil
		}
	}

	if strings.TrimSpace(userID) == "" {
		return nil, nil
	}

	return s.findUserByID(ctx, userID)
}

func (s *Service) findUserByID(ctx context.Context, userID string) (*Actor, error) {
	row := s.dbPool.QueryRow(
		ctx,
		`SELECT
			id,
			full_name,
			username,
			email,
			phone,
			google_email,
			role,
			primary_auth_method,
			company,
			country,
			city,
			address,
			notes,
			created_at
		FROM app_users
		WHERE id = $1`,
		userID,
	)

	return scanActor(row)
}

func (s *Service) findUserBySessionToken(ctx context.Context, token string) (*Actor, error) {
	row := s.dbPool.QueryRow(
		ctx,
		`SELECT
			u.id,
			u.full_name,
			u.username,
			u.email,
			u.phone,
			u.google_email,
			u.role,
			u.primary_auth_method,
			u.company,
			u.country,
			u.city,
			u.address,
			u.notes,
			u.created_at
		FROM app_sessions s
		INNER JOIN app_users u ON u.id = s.user_id
		WHERE s.token = $1 AND s.expires_at > now()
		ORDER BY s.created_at DESC
		LIMIT 1`,
		token,
	)

	return scanActor(row)
}

func scanActor(row pgx.Row) (*Actor, error) {
	var (
		user      Actor
		createdAt time.Time
	)

	if err := row.Scan(
		&user.ID,
		&user.FullName,
		&user.Username,
		&user.Email,
		&user.Phone,
		&user.GoogleEmail,
		&user.Role,
		&user.PrimaryAuthMethod,
		&user.Profile.Company,
		&user.Profile.Country,
		&user.Profile.City,
		&user.Profile.Address,
		&user.Profile.Notes,
		&createdAt,
	); err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	user.CreatedAt = createdAt.Format(time.RFC3339)
	return &user, nil
}

func (s *Service) GetBootstrap(ctx context.Context, actor *Actor) (*BootstrapResponse, error) {
	settings, err := s.getSiteSettings(ctx)
	if err != nil {
		return nil, err
	}

	content, err := s.getEditableContent(ctx)
	if err != nil {
		return nil, err
	}

	response := &BootstrapResponse{
		SiteSettings:    settings,
		EditableContent: content,
		GoogleEnabled:   s.googleEnabled,
	}

	if actor != nil {
		response.CurrentUser = &actor.UserResponse
		tickets, err := s.ListTickets(ctx, actor, actor.Role == "admin")
		if err != nil {
			return nil, err
		}
		response.Tickets = tickets
	}

	if actor != nil && actor.Role == "admin" {
		users, err := s.ListUsers(ctx)
		if err != nil {
			return nil, err
		}
		response.Users = users
	}

	return response, nil
}

func (s *Service) ListUsers(ctx context.Context) ([]UserResponse, error) {
	rows, err := s.dbPool.Query(
		ctx,
		`SELECT
			id,
			full_name,
			username,
			email,
			phone,
			google_email,
			role,
			primary_auth_method,
			company,
			country,
			city,
			address,
			notes,
			created_at
		FROM app_users
		ORDER BY created_at ASC`,
	)
	if err != nil {
		return nil, fmt.Errorf("list app users: %w", err)
	}
	defer rows.Close()

	users := make([]UserResponse, 0)
	for rows.Next() {
		var (
			user      UserResponse
			createdAt time.Time
		)

		if err := rows.Scan(
			&user.ID,
			&user.FullName,
			&user.Username,
			&user.Email,
			&user.Phone,
			&user.GoogleEmail,
			&user.Role,
			&user.PrimaryAuthMethod,
			&user.Profile.Company,
			&user.Profile.Country,
			&user.Profile.City,
			&user.Profile.Address,
			&user.Profile.Notes,
			&createdAt,
		); err != nil {
			return nil, fmt.Errorf("scan app user: %w", err)
		}

		user.CreatedAt = createdAt.Format(time.RFC3339)
		users = append(users, user)
	}

	return users, rows.Err()
}

func (s *Service) getSiteSettings(ctx context.Context) (SiteSettingsResponse, error) {
	var settings SiteSettingsResponse
	if err := s.dbPool.QueryRow(
		ctx,
		`SELECT hero_image_file, hero_image_src, intro_image_file, intro_image_src, support_email, support_phone, instagram_url, showroom_location
		 FROM app_site_settings
		 WHERE id = 1`,
	).Scan(
		&settings.HeroImageFile,
		&settings.HeroImageSrc,
		&settings.IntroImageFile,
		&settings.IntroImageSrc,
		&settings.SupportEmail,
		&settings.SupportPhone,
		&settings.InstagramURL,
		&settings.ShowroomLocation,
	); err != nil {
		return settings, fmt.Errorf("get site settings: %w", err)
	}

	return settings, nil
}

func (s *Service) getEditableContent(ctx context.Context) (EditableContentResponse, error) {
	content := EditableContentResponse{
		HeroTitle:             newLocalizedText(),
		HeroDescription:       newLocalizedText(),
		AboutTitle:            newLocalizedText(),
		AboutDescription:      newLocalizedText(),
		ProductionTitle:       newLocalizedText(),
		ProductionDescription: newLocalizedText(),
		SocialTitle:           newLocalizedText(),
		SocialDescription:     newLocalizedText(),
		ContactTitle:          newLocalizedText(),
		ContactDescription:    newLocalizedText(),
	}

	rows, err := s.dbPool.Query(
		ctx,
		`SELECT p.page_key, t.locale, COALESCE(t.title, ''), COALESCE(t.body, '')
		 FROM site_pages p
		 INNER JOIN site_page_translations t ON t.site_page_id = p.id`,
	)
	if err != nil {
		return content, fmt.Errorf("query editable content: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var (
			pageKey string
			locale  string
			title   string
			body    string
		)
		if err := rows.Scan(&pageKey, &locale, &title, &body); err != nil {
			return content, fmt.Errorf("scan editable content: %w", err)
		}

		switch pageKey {
		case "hero":
			content.HeroTitle[locale] = title
			content.HeroDescription[locale] = body
		case "about":
			content.AboutTitle[locale] = title
			content.AboutDescription[locale] = body
		case "production":
			content.ProductionTitle[locale] = title
			content.ProductionDescription[locale] = body
		case "social":
			content.SocialTitle[locale] = title
			content.SocialDescription[locale] = body
		case "contact":
			content.ContactTitle[locale] = title
			content.ContactDescription[locale] = body
		}
	}

	return content, rows.Err()
}

func newLocalizedText() LocalizedText {
	return LocalizedText{"tr": "", "en": "", "el": ""}
}

func (s *Service) SaveSiteSettings(ctx context.Context, actor *Actor, payload SiteSettingsRequest) (SiteSettingsResponse, error) {
	if actor == nil || actor.Role != "admin" {
		return SiteSettingsResponse{}, fmt.Errorf("admin access required")
	}

	if _, err := s.dbPool.Exec(
		ctx,
		`UPDATE app_site_settings
		 SET hero_image_file = $1,
		     hero_image_src = $2,
		     intro_image_file = $3,
		     intro_image_src = $4,
		     support_email = $5,
		     support_phone = $6,
		     instagram_url = $7,
		     showroom_location = $8,
		     updated_at = now()
		 WHERE id = 1`,
		payload.HeroImageFile,
		payload.HeroImageSrc,
		payload.IntroImageFile,
		payload.IntroImageSrc,
		payload.SupportEmail,
		payload.SupportPhone,
		payload.InstagramURL,
		payload.ShowroomLocation,
	); err != nil {
		return SiteSettingsResponse{}, fmt.Errorf("update site settings: %w", err)
	}

	return s.getSiteSettings(ctx)
}

func (s *Service) SaveEditableContent(ctx context.Context, actor *Actor, key string, locale string, value string) error {
	if actor == nil || actor.Role != "admin" {
		return fmt.Errorf("admin access required")
	}

	pageKey, field := mapEditableContentKey(key)
	if pageKey == "" || field == "" {
		return fmt.Errorf("unsupported content key")
	}

	var sitePageID string
	if err := s.dbPool.QueryRow(
		ctx,
		`INSERT INTO site_pages (page_key, hero_image_path, is_active)
		 VALUES ($1, '', true)
		 ON CONFLICT (page_key) DO UPDATE SET updated_at = now()
		 RETURNING id::text`,
		pageKey,
	).Scan(&sitePageID); err != nil {
		return fmt.Errorf("upsert site page: %w", err)
	}

	switch field {
	case "title":
		if _, err := s.dbPool.Exec(
			ctx,
			`INSERT INTO site_page_translations (site_page_id, locale, title, body)
			 VALUES ($1, $2, $3, '')
			 ON CONFLICT (site_page_id, locale)
			 DO UPDATE SET title = EXCLUDED.title, updated_at = now()`,
			sitePageID,
			locale,
			value,
		); err != nil {
			return fmt.Errorf("upsert page content title: %w", err)
		}
	case "body":
		if _, err := s.dbPool.Exec(
			ctx,
			`INSERT INTO site_page_translations (site_page_id, locale, title, body)
			 VALUES ($1, $2, '', $3)
			 ON CONFLICT (site_page_id, locale)
			 DO UPDATE SET body = EXCLUDED.body, updated_at = now()`,
			sitePageID,
			locale,
			value,
		); err != nil {
			return fmt.Errorf("upsert page content body: %w", err)
		}
	}

	return nil
}

func mapEditableContentKey(key string) (pageKey string, field string) {
	switch key {
	case "heroTitle":
		return "hero", "title"
	case "heroDescription":
		return "hero", "body"
	case "aboutTitle":
		return "about", "title"
	case "aboutDescription":
		return "about", "body"
	case "productionTitle":
		return "production", "title"
	case "productionDescription":
		return "production", "body"
	case "socialTitle":
		return "social", "title"
	case "socialDescription":
		return "social", "body"
	case "contactTitle":
		return "contact", "title"
	case "contactDescription":
		return "contact", "body"
	default:
		return "", ""
	}
}
