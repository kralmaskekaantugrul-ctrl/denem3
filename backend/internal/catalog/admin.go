package catalog

import (
	"context"
	"fmt"
	"strings"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type AdminCategoryInput struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Locale string `json:"locale"`
}

type AdminProductInput struct {
	ID        string  `json:"id"`
	Locale    string  `json:"locale"`
	Name      string  `json:"name"`
	Teaser    string  `json:"teaser"`
	Highlight string  `json:"highlight"`
	Price     float64 `json:"price"`
	Type      string  `json:"type"`
	Material  string  `json:"material"`
	Size      string  `json:"size"`
	Origin    string  `json:"origin"`
	ImageFile string  `json:"imageFile"`
	ImageSrc  string  `json:"imageSrc"`
}

func (s *Service) UpsertCategory(ctx context.Context, payload AdminCategoryInput) error {
	locale := normalizeLocale(payload.Locale)
	name := strings.TrimSpace(payload.Name)
	if name == "" {
		return fmt.Errorf("category name is required")
	}

	categoryID := strings.TrimSpace(payload.ID)
	if categoryID == "" {
		slug, err := s.buildUniqueCategorySlug(ctx, name)
		if err != nil {
			return err
		}

		categoryID = uuid.NewString()
		if _, err := s.dbPool.Exec(
			ctx,
			`INSERT INTO categories (id, slug, sort_order, is_active)
			 VALUES ($1, $2, COALESCE((SELECT MAX(sort_order) FROM categories), 0) + 1, true)`,
			categoryID,
			slug,
		); err != nil {
			return fmt.Errorf("insert category: %w", err)
		}
	}

	if _, err := s.dbPool.Exec(
		ctx,
		`INSERT INTO category_translations
			(category_id, locale, name, description, seo_title, seo_description)
		 VALUES ($1, $2, $3, $4, $5, $6)
		 ON CONFLICT (category_id, locale)
		 DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, seo_title = EXCLUDED.seo_title, seo_description = EXCLUDED.seo_description, updated_at = now()`,
		categoryID,
		locale,
		name,
		name+" collection",
		name+" | Bornshop",
		name+" collection",
	); err != nil {
		return fmt.Errorf("upsert category translation: %w", err)
	}

	return nil
}

func (s *Service) DeleteCategory(ctx context.Context, categoryID string) error {
	categoryID = strings.TrimSpace(categoryID)
	if categoryID == "" {
		return fmt.Errorf("category id is required")
	}

	tx, err := s.dbPool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin delete category: %w", err)
	}
	defer tx.Rollback(ctx)

	var productCount int
	if err := tx.QueryRow(ctx, `SELECT COUNT(*) FROM products WHERE category_id = $1`, categoryID).Scan(&productCount); err != nil {
		return fmt.Errorf("count category products: %w", err)
	}

	if productCount > 0 {
		var fallbackCategoryID string
		err := tx.QueryRow(
			ctx,
			`SELECT id::text
			 FROM categories
			 WHERE id <> $1 AND is_active = true
			 ORDER BY sort_order ASC, created_at ASC
			 LIMIT 1`,
			categoryID,
		).Scan(&fallbackCategoryID)
		if err != nil {
			if err == pgx.ErrNoRows {
				return fmt.Errorf("cannot delete category with products because no fallback category exists")
			}
			return fmt.Errorf("find fallback category: %w", err)
		}

		if _, err := tx.Exec(
			ctx,
			`UPDATE products
			 SET category_id = $2, updated_at = now()
			 WHERE category_id = $1`,
			categoryID,
			fallbackCategoryID,
		); err != nil {
			return fmt.Errorf("move products to fallback category: %w", err)
		}
	}

	result, err := tx.Exec(ctx, `DELETE FROM categories WHERE id = $1`, categoryID)
	if err != nil {
		return fmt.Errorf("delete category: %w", err)
	}
	if result.RowsAffected() == 0 {
		return fmt.Errorf("category not found")
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit delete category: %w", err)
	}

	return nil
}

func (s *Service) UpsertProduct(ctx context.Context, payload AdminProductInput) error {
	locale := normalizeLocale(payload.Locale)
	productID := strings.TrimSpace(payload.ID)
	categoryID, err := s.lookupCategoryIDBySlug(ctx, payload.Type)
	if err != nil {
		return err
	}

	originCountry := "TR"
	if strings.EqualFold(payload.Origin, "greece") {
		originCountry = "GR"
	}

	width, height := dimensionsBySize(payload.Size)
	coverImagePath := strings.TrimSpace(payload.ImageSrc)
	if coverImagePath == "" {
		coverImagePath = "/assets/media/56.jpeg"
	}

	tx, err := s.dbPool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin upsert product: %w", err)
	}
	defer tx.Rollback(ctx)

	if productID == "" {
		productID = uuid.NewString()
		if _, err := tx.Exec(
			ctx,
			`INSERT INTO products
				(id, category_id, sku, slug, price_eur, price_try, origin_country, material, width_mm, height_mm, weight_grams, cover_image_path, is_featured, status)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 64, $11, false, 'active')`,
			productID,
			categoryID,
			"BRS-"+strings.ToUpper(uuid.NewString()[:8]),
			slugify(payload.Name),
			payload.Price,
			payload.Price*39,
			originCountry,
			payload.Material,
			width,
			height,
			coverImagePath,
		); err != nil {
			return fmt.Errorf("insert product: %w", err)
		}
	} else {
		if _, err := tx.Exec(
			ctx,
			`UPDATE products
			 SET category_id = $2,
			     slug = $3,
			     price_eur = $4,
			     price_try = $5,
			     origin_country = $6,
			     material = $7,
			     width_mm = $8,
			     height_mm = $9,
			     cover_image_path = $10,
			     updated_at = now()
			 WHERE id = $1`,
			productID,
			categoryID,
			slugify(payload.Name),
			payload.Price,
			payload.Price*39,
			originCountry,
			payload.Material,
			width,
			height,
			coverImagePath,
		); err != nil {
			return fmt.Errorf("update product: %w", err)
		}
	}

	if _, err := tx.Exec(
		ctx,
		`INSERT INTO product_translations
			(product_id, locale, name, short_description, description, seo_title, seo_description)
		 VALUES ($1, $2, $3, $4, $5, $6, $7)
		 ON CONFLICT (product_id, locale)
		 DO UPDATE SET name = EXCLUDED.name, short_description = EXCLUDED.short_description, description = EXCLUDED.description, seo_title = EXCLUDED.seo_title, seo_description = EXCLUDED.seo_description, updated_at = now()`,
		productID,
		locale,
		strings.TrimSpace(payload.Name),
		strings.TrimSpace(payload.Teaser),
		strings.TrimSpace(payload.Highlight),
		strings.TrimSpace(payload.Name)+" | Bornshop",
		strings.TrimSpace(payload.Teaser),
	); err != nil {
		return fmt.Errorf("upsert product translation: %w", err)
	}

	if _, err := tx.Exec(
		ctx,
		`INSERT INTO product_images (product_id, image_path, alt_text, sort_order, is_cover)
		 VALUES ($1, $2, $3, 0, true)
		 ON CONFLICT DO NOTHING`,
		productID,
		coverImagePath,
		strings.TrimSpace(payload.Name),
	); err != nil {
		return fmt.Errorf("upsert product image: %w", err)
	}

	if _, err := tx.Exec(
		ctx,
		`INSERT INTO inventory (product_id, location_code, stock_qty, reserved_qty, reorder_level)
		 VALUES ($1, $2, 100, 0, 10)
		 ON CONFLICT (product_id, location_code) DO NOTHING`,
		productID,
		locationByOrigin(originCountry),
	); err != nil {
		return fmt.Errorf("upsert inventory: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit upsert product: %w", err)
	}

	return nil
}

func (s *Service) DeleteProduct(ctx context.Context, productID string) error {
	if _, err := s.dbPool.Exec(ctx, `DELETE FROM products WHERE id = $1`, productID); err != nil {
		return fmt.Errorf("delete product: %w", err)
	}

	return nil
}

func (s *Service) lookupCategoryIDBySlug(ctx context.Context, slug string) (string, error) {
	var categoryID string
	if err := s.dbPool.QueryRow(ctx, `SELECT id::text FROM categories WHERE slug = $1 LIMIT 1`, strings.ToLower(strings.TrimSpace(slug))).Scan(&categoryID); err != nil {
		return "", fmt.Errorf("lookup category by slug: %w", err)
	}
	return categoryID, nil
}

func normalizeLocale(value string) string {
	switch strings.ToLower(strings.TrimSpace(value)) {
	case "tr", "en", "el":
		return strings.ToLower(strings.TrimSpace(value))
	default:
		return "tr"
	}
}

func slugify(value string) string {
	trimmed := strings.ToLower(strings.TrimSpace(value))
	trimmed = strings.ReplaceAll(trimmed, " ", "-")
	trimmed = strings.ReplaceAll(trimmed, "--", "-")
	return trimmed
}

func (s *Service) buildUniqueCategorySlug(ctx context.Context, name string) (string, error) {
	baseSlug := slugify(name)
	if baseSlug == "" {
		baseSlug = "category"
	}

	candidate := baseSlug
	for suffix := 2; ; suffix++ {
		var exists bool
		if err := s.dbPool.QueryRow(
			ctx,
			`SELECT EXISTS(SELECT 1 FROM categories WHERE slug = $1)`,
			candidate,
		).Scan(&exists); err != nil {
			return "", fmt.Errorf("check category slug: %w", err)
		}

		if !exists {
			return candidate, nil
		}

		candidate = fmt.Sprintf("%s-%d", baseSlug, suffix)
	}
}

func locationByOrigin(originCountry string) string {
	if originCountry == "GR" {
		return "GR-ATHENS"
	}

	return "TR-IZMIR"
}
