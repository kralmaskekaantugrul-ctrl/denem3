package panel

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"strings"
	"time"
)

func (s *Service) FindOrCreateGoogleUser(ctx context.Context, fullName string, googleEmail string) (*Actor, error) {
	trimmedEmail := strings.ToLower(strings.TrimSpace(googleEmail))
	if trimmedEmail == "" {
		return nil, fmt.Errorf("google email is required")
	}

	row := s.dbPool.QueryRow(
		ctx,
		`SELECT id
		 FROM app_users
		 WHERE lower(google_email) = $1 OR lower(email) = $1
		 ORDER BY CASE WHEN lower(google_email) = $1 THEN 0 ELSE 1 END
		 LIMIT 1`,
		trimmedEmail,
	)

	var userID string
	if err := row.Scan(&userID); err == nil {
		if _, err := s.dbPool.Exec(
			ctx,
			`UPDATE app_users
			 SET google_email = $2,
			     full_name = CASE WHEN $3 = '' THEN full_name ELSE $3 END,
			     primary_auth_method = 'google',
			     updated_at = now()
			 WHERE id = $1`,
			userID,
			trimmedEmail,
			strings.TrimSpace(fullName),
		); err != nil {
			return nil, fmt.Errorf("update google user: %w", err)
		}
		return s.findUserByID(ctx, userID)
	}

	username := strings.Split(trimmedEmail, "@")[0]
	if username == "" {
		username = fmt.Sprintf("google-%d", time.Now().Unix())
	}

	userID = fmt.Sprintf("usr-google-%d", time.Now().UnixNano())
	if _, err := s.dbPool.Exec(
		ctx,
		`INSERT INTO app_users
			(id, full_name, username, email, phone, google_email, role, primary_auth_method, company, country, city, address, notes)
		 VALUES ($1, $2, $3, '', '', $4, 'user', 'google', '', '', '', '', '')`,
		userID,
		strings.TrimSpace(fullName),
		uniqueUsername(username, time.Now().Unix()%1000),
		trimmedEmail,
	); err != nil {
		return nil, fmt.Errorf("insert google user: %w", err)
	}

	return s.findUserByID(ctx, userID)
}

func (s *Service) CreateSession(ctx context.Context, userID string, provider string) (string, error) {
	token, err := generateToken()
	if err != nil {
		return "", err
	}

	if _, err := s.dbPool.Exec(
		ctx,
		`INSERT INTO app_sessions (user_id, token, provider, expires_at)
		 VALUES ($1, $2, $3, $4)`,
		userID,
		token,
		provider,
		time.Now().UTC().Add(30*24*time.Hour),
	); err != nil {
		return "", fmt.Errorf("create session: %w", err)
	}

	return token, nil
}

func (s *Service) DeleteSession(ctx context.Context, token string) error {
	if strings.TrimSpace(token) == "" {
		return nil
	}

	if _, err := s.dbPool.Exec(ctx, `DELETE FROM app_sessions WHERE token = $1`, token); err != nil {
		return fmt.Errorf("delete session: %w", err)
	}

	return nil
}

func generateToken() (string, error) {
	buffer := make([]byte, 32)
	if _, err := rand.Read(buffer); err != nil {
		return "", fmt.Errorf("generate token: %w", err)
	}

	return base64.RawURLEncoding.EncodeToString(buffer), nil
}

func uniqueUsername(base string, suffix int64) string {
	return fmt.Sprintf("%s-%d", strings.TrimSpace(base), suffix)
}
