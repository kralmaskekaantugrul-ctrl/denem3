package database

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

var appSchemaStatements = []string{
	`CREATE EXTENSION IF NOT EXISTS pgcrypto`,
	`CREATE TABLE IF NOT EXISTS app_users (
		id text PRIMARY KEY,
		full_name varchar(180) NOT NULL,
		username varchar(80) NOT NULL UNIQUE,
		email varchar(180) NOT NULL DEFAULT '',
		phone varchar(40) NOT NULL DEFAULT '',
		google_email varchar(180) NOT NULL DEFAULT '',
		password_hash text NOT NULL DEFAULT '',
		role varchar(20) NOT NULL DEFAULT 'user',
		primary_auth_method varchar(20) NOT NULL DEFAULT 'email',
		company varchar(180) NOT NULL DEFAULT '',
		country varchar(120) NOT NULL DEFAULT '',
		city varchar(120) NOT NULL DEFAULT '',
		address text NOT NULL DEFAULT '',
		notes text NOT NULL DEFAULT '',
		created_at timestamptz NOT NULL DEFAULT now(),
		updated_at timestamptz NOT NULL DEFAULT now(),
		CONSTRAINT ck_app_users_role CHECK (role IN ('user', 'admin')),
		CONSTRAINT ck_app_users_auth_method CHECK (primary_auth_method IN ('google', 'email', 'phone'))
	)`,
	`CREATE UNIQUE INDEX IF NOT EXISTS idx_app_users_email_unique
		ON app_users ((lower(email)))
		WHERE email <> ''`,
	`CREATE UNIQUE INDEX IF NOT EXISTS idx_app_users_phone_unique
		ON app_users (phone)
		WHERE phone <> ''`,
	`CREATE UNIQUE INDEX IF NOT EXISTS idx_app_users_google_email_unique
		ON app_users ((lower(google_email)))
		WHERE google_email <> ''`,
	`CREATE TABLE IF NOT EXISTS app_sessions (
		id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
		user_id text NOT NULL REFERENCES app_users (id) ON DELETE CASCADE,
		token text NOT NULL UNIQUE,
		provider varchar(20) NOT NULL,
		expires_at timestamptz NOT NULL,
		created_at timestamptz NOT NULL DEFAULT now()
	)`,
	`CREATE INDEX IF NOT EXISTS idx_app_sessions_user_id ON app_sessions (user_id)`,
	`CREATE TABLE IF NOT EXISTS app_site_settings (
		id smallint PRIMARY KEY DEFAULT 1,
		hero_image_file text NOT NULL DEFAULT '56.jpeg',
		hero_image_src text NOT NULL DEFAULT '/assets/media/56.jpeg',
		intro_image_file text NOT NULL DEFAULT '56.jpeg',
		intro_image_src text NOT NULL DEFAULT '/assets/media/56.jpeg',
		support_email varchar(180) NOT NULL DEFAULT 'hello@bornshop.eu',
		support_phone varchar(60) NOT NULL DEFAULT '+90 555 555 55 55',
		instagram_url text NOT NULL DEFAULT 'https://instagram.com/bornshop',
		showroom_location varchar(180) NOT NULL DEFAULT 'Izmir / Athens',
		updated_at timestamptz NOT NULL DEFAULT now(),
		CONSTRAINT ck_app_site_settings_singleton CHECK (id = 1)
	)`,
	`CREATE TABLE IF NOT EXISTS app_support_tickets (
		id text PRIMARY KEY,
		user_id text NOT NULL REFERENCES app_users (id) ON DELETE CASCADE,
		product_id text NULL,
		product_name varchar(180) NULL,
		subject varchar(220) NOT NULL,
		status varchar(20) NOT NULL DEFAULT 'open',
		last_message text NOT NULL DEFAULT '',
		created_at timestamptz NOT NULL DEFAULT now(),
		updated_at timestamptz NOT NULL DEFAULT now(),
		CONSTRAINT ck_app_support_tickets_status CHECK (status IN ('open', 'waiting', 'resolved'))
	)`,
	`CREATE INDEX IF NOT EXISTS idx_app_support_tickets_user_id ON app_support_tickets (user_id)`,
	`CREATE INDEX IF NOT EXISTS idx_app_support_tickets_status ON app_support_tickets (status)`,
	`CREATE TABLE IF NOT EXISTS app_support_messages (
		id text PRIMARY KEY,
		ticket_id text NOT NULL REFERENCES app_support_tickets (id) ON DELETE CASCADE,
		author_user_id text NOT NULL REFERENCES app_users (id) ON DELETE CASCADE,
		author_name varchar(180) NOT NULL,
		author_role varchar(20) NOT NULL,
		message text NOT NULL,
		created_at timestamptz NOT NULL DEFAULT now(),
		CONSTRAINT ck_app_support_messages_role CHECK (author_role IN ('user', 'admin'))
	)`,
	`CREATE INDEX IF NOT EXISTS idx_app_support_messages_ticket_id ON app_support_messages (ticket_id, created_at)`,
	`CREATE TABLE IF NOT EXISTS app_support_attachments (
		id text PRIMARY KEY,
		message_id text NOT NULL REFERENCES app_support_messages (id) ON DELETE CASCADE,
		name varchar(240) NOT NULL,
		content_type varchar(120) NOT NULL DEFAULT 'image/*',
		src text NOT NULL,
		size_label varchar(40) NOT NULL DEFAULT '',
		created_at timestamptz NOT NULL DEFAULT now()
	)`,
	`CREATE INDEX IF NOT EXISTS idx_app_support_attachments_message_id ON app_support_attachments (message_id)`,
}

func EnsureAppSchema(ctx context.Context, pool *pgxpool.Pool) error {
	for _, statement := range appSchemaStatements {
		if _, err := pool.Exec(ctx, statement); err != nil {
			return fmt.Errorf("apply app schema statement: %w", err)
		}
	}

	return nil
}
