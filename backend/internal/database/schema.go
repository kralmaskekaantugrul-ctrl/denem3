package database

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"
)

func EnsureSchema(ctx context.Context, pool *pgxpool.Pool) error {
	var exists bool
	if err := pool.QueryRow(
		ctx,
		`SELECT EXISTS (
			SELECT 1
			FROM information_schema.tables
			WHERE table_schema = 'public' AND table_name = 'products'
		)`,
	).Scan(&exists); err != nil {
		return fmt.Errorf("check schema existence: %w", err)
	}

	if exists {
		return nil
	}

	sqlContent, sourcePath, err := readSchemaFile()
	if err != nil {
		return err
	}

	for _, statement := range splitSQLStatements(sqlContent) {
		if _, err := pool.Exec(ctx, statement); err != nil {
			return fmt.Errorf("apply schema statement from %s: %w", sourcePath, err)
		}
	}

	return nil
}

func readSchemaFile() (string, string, error) {
	candidates := []string{
		filepath.Join("database", "migrations", "001_initial_schema.sql"),
		filepath.Join("..", "database", "migrations", "001_initial_schema.sql"),
		filepath.Join("..", "..", "database", "migrations", "001_initial_schema.sql"),
	}

	for _, candidate := range candidates {
		content, err := os.ReadFile(candidate)
		if err == nil {
			return string(content), candidate, nil
		}
	}

	return "", "", fmt.Errorf("unable to locate migration file 001_initial_schema.sql")
}

func splitSQLStatements(content string) []string {
	rawStatements := strings.Split(content, ";")
	statements := make([]string, 0, len(rawStatements))

	for _, raw := range rawStatements {
		statement := strings.TrimSpace(raw)
		if statement == "" {
			continue
		}

		statements = append(statements, statement)
	}

	return statements
}
