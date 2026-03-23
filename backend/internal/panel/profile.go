package panel

import (
	"context"
	"fmt"
	"strings"
	"time"
)

func (s *Service) SyncUser(ctx context.Context, payload SyncUserRequest) (*Actor, error) {
	userID := strings.TrimSpace(payload.ID)
	fullName := strings.TrimSpace(payload.FullName)
	username := strings.TrimSpace(payload.Username)
	email := strings.ToLower(strings.TrimSpace(payload.Email))
	phone := strings.TrimSpace(payload.Phone)
	googleEmail := strings.ToLower(strings.TrimSpace(payload.GoogleEmail))
	primaryAuthMethod := strings.TrimSpace(payload.PrimaryAuthMethod)

	if fullName == "" || username == "" {
		return nil, fmt.Errorf("full name and username are required")
	}

	if primaryAuthMethod == "" {
		primaryAuthMethod = "email"
	}

	if userID == "" {
		userID = fmt.Sprintf("usr-local-%d", time.Now().UnixNano())
	}

	existingID, err := s.lookupUserIDForSync(ctx, userID, email, phone, googleEmail)
	if err != nil {
		return nil, err
	}
	if existingID != "" {
		userID = existingID
	}

	if _, err := s.dbPool.Exec(
		ctx,
		`INSERT INTO app_users
			(id, full_name, username, email, phone, google_email, role, primary_auth_method, company, country, city, address, notes)
		 VALUES ($1, $2, $3, $4, $5, $6, 'user', $7, $8, $9, $10, $11, $12)
		 ON CONFLICT (id) DO UPDATE SET
		 	full_name = EXCLUDED.full_name,
		 	username = EXCLUDED.username,
		 	email = EXCLUDED.email,
		 	phone = EXCLUDED.phone,
		 	google_email = EXCLUDED.google_email,
		 	primary_auth_method = EXCLUDED.primary_auth_method,
		 	company = EXCLUDED.company,
		 	country = EXCLUDED.country,
		 	city = EXCLUDED.city,
		 	address = EXCLUDED.address,
		 	notes = EXCLUDED.notes,
		 	updated_at = now()`,
		userID,
		fullName,
		username,
		email,
		phone,
		googleEmail,
		primaryAuthMethod,
		strings.TrimSpace(payload.Profile.Company),
		strings.TrimSpace(payload.Profile.Country),
		strings.TrimSpace(payload.Profile.City),
		strings.TrimSpace(payload.Profile.Address),
		strings.TrimSpace(payload.Profile.Notes),
	); err != nil {
		return nil, fmt.Errorf("sync user: %w", err)
	}

	return s.findUserByID(ctx, userID)
}

func (s *Service) lookupUserIDForSync(ctx context.Context, userID string, email string, phone string, googleEmail string) (string, error) {
	candidates := []struct {
		query string
		arg   string
	}{
		{query: `SELECT id FROM app_users WHERE id = $1 LIMIT 1`, arg: userID},
		{query: `SELECT id FROM app_users WHERE lower(email) = $1 LIMIT 1`, arg: email},
		{query: `SELECT id FROM app_users WHERE phone = $1 LIMIT 1`, arg: phone},
		{query: `SELECT id FROM app_users WHERE lower(google_email) = $1 LIMIT 1`, arg: googleEmail},
	}

	for _, candidate := range candidates {
		if strings.TrimSpace(candidate.arg) == "" {
			continue
		}

		var existingID string
		if err := s.dbPool.QueryRow(ctx, candidate.query, candidate.arg).Scan(&existingID); err == nil {
			return existingID, nil
		}
	}

	return "", nil
}
