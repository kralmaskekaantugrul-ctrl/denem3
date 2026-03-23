package catalog

import (
	"context"
	pathpkg "path"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"
)

type LocalizedText map[string]string

type CategoryResponse struct {
	ID          string        `json:"id"`
	Slug        string        `json:"slug"`
	Name        LocalizedText `json:"name"`
	Description LocalizedText `json:"description"`
}

type ProductResponse struct {
	ID        string        `json:"id"`
	Slug      string        `json:"slug"`
	Name      LocalizedText `json:"name"`
	Type      string        `json:"type"`
	Material  string        `json:"material"`
	Size      string        `json:"size"`
	Origin    string        `json:"origin"`
	Price     float64       `json:"price"`
	Highlight LocalizedText `json:"highlight"`
	Teaser    LocalizedText `json:"teaser"`
	ImageFile string        `json:"imageFile"`
	ImageSrc  string        `json:"imageSrc"`
}

type CatalogResponse struct {
	Categories []CategoryResponse `json:"categories"`
	Products   []ProductResponse  `json:"products"`
}

type Service struct {
	dbPool *pgxpool.Pool
}

func NewService(dbPool *pgxpool.Pool) *Service {
	return &Service{dbPool: dbPool}
}

func (s *Service) GetCatalog(ctx context.Context) (*CatalogResponse, error) {
	categories, err := s.ListCategories(ctx)
	if err != nil {
		return nil, err
	}

	products, err := s.ListProducts(ctx)
	if err != nil {
		return nil, err
	}

	return &CatalogResponse{
		Categories: categories,
		Products:   products,
	}, nil
}

func (s *Service) ListCategories(ctx context.Context) ([]CategoryResponse, error) {
	rows, err := s.dbPool.Query(
		ctx,
		`SELECT
			c.id::text,
			c.slug,
			ct.locale,
			ct.name,
			COALESCE(ct.description, '')
		FROM categories c
		INNER JOIN category_translations ct ON ct.category_id = c.id
		WHERE c.is_active = true
		ORDER BY c.sort_order ASC, c.created_at ASC, ct.locale ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	categoriesByID := make(map[string]*CategoryResponse)
	ordered := make([]CategoryResponse, 0)

	for rows.Next() {
		var (
			id          string
			slug        string
			locale      string
			name        string
			description string
		)

		if err := rows.Scan(&id, &slug, &locale, &name, &description); err != nil {
			return nil, err
		}

		if _, ok := categoriesByID[id]; !ok {
			ordered = append(ordered, CategoryResponse{
				ID:          id,
				Slug:        slug,
				Name:        newLocalizedText(),
				Description: newLocalizedText(),
			})
			categoriesByID[id] = &ordered[len(ordered)-1]
		}

		categoriesByID[id].Name[locale] = name
		categoriesByID[id].Description[locale] = description
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return ordered, nil
}

func (s *Service) ListProducts(ctx context.Context) ([]ProductResponse, error) {
	rows, err := s.dbPool.Query(
		ctx,
		`SELECT
			p.id::text,
			p.slug,
			COALESCE(p.price_eur, 0),
			COALESCE(p.origin_country, ''),
			COALESCE(p.material, ''),
			COALESCE(p.width_mm, 0),
			COALESCE(p.height_mm, 0),
			COALESCE(p.cover_image_path, ''),
			c.slug,
			pt.locale,
			pt.name,
			COALESCE(pt.short_description, ''),
			COALESCE(pt.description, '')
		FROM products p
		INNER JOIN categories c ON c.id = p.category_id
		INNER JOIN product_translations pt ON pt.product_id = p.id
		WHERE p.status = 'active' AND c.is_active = true
		ORDER BY p.is_featured DESC, p.created_at ASC, pt.locale ASC`,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	productsByID := make(map[string]*ProductResponse)
	ordered := make([]ProductResponse, 0)

	for rows.Next() {
		var (
			id            string
			slug          string
			price         float64
			originCountry string
			material      string
			width         int
			height        int
			coverImage    string
			categorySlug  string
			locale        string
			name          string
			shortDesc     string
			description   string
		)

		if err := rows.Scan(
			&id,
			&slug,
			&price,
			&originCountry,
			&material,
			&width,
			&height,
			&coverImage,
			&categorySlug,
			&locale,
			&name,
			&shortDesc,
			&description,
		); err != nil {
			return nil, err
		}

		if _, ok := productsByID[id]; !ok {
			imageSrc := normalizeAssetPath(coverImage)
			ordered = append(ordered, ProductResponse{
				ID:        id,
				Slug:      slug,
				Name:      newLocalizedText(),
				Type:      mapProductType(categorySlug),
				Material:  mapMaterial(material),
				Size:      deriveSize(width, height),
				Origin:    mapOrigin(originCountry),
				Price:     price,
				Highlight: newLocalizedText(),
				Teaser:    newLocalizedText(),
				ImageFile: pathpkg.Base(imageSrc),
				ImageSrc:  imageSrc,
			})
			productsByID[id] = &ordered[len(ordered)-1]
		}

		productsByID[id].Name[locale] = name
		productsByID[id].Teaser[locale] = shortDesc
		productsByID[id].Highlight[locale] = description
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return ordered, nil
}

func newLocalizedText() LocalizedText {
	return LocalizedText{
		"tr": "",
		"en": "",
		"el": "",
	}
}

func mapProductType(value string) string {
	switch strings.ToLower(strings.TrimSpace(value)) {
	case "wedding", "corporate", "souvenir", "seasonal":
		return strings.ToLower(strings.TrimSpace(value))
	default:
		return "souvenir"
	}
}

func mapMaterial(value string) string {
	switch strings.ToLower(strings.TrimSpace(value)) {
	case "acrylic", "wood", "ceramic", "mixed":
		return strings.ToLower(strings.TrimSpace(value))
	default:
		return "mixed"
	}
}

func mapOrigin(value string) string {
	switch strings.ToUpper(strings.TrimSpace(value)) {
	case "TR":
		return "turkiye"
	case "GR":
		return "greece"
	default:
		return "turkiye"
	}
}

func deriveSize(width int, height int) string {
	maxDimension := width
	if height > maxDimension {
		maxDimension = height
	}

	switch {
	case maxDimension >= 90:
		return "large"
	case maxDimension >= 65:
		return "medium"
	default:
		return "small"
	}
}

func normalizeAssetPath(value string) string {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return "/assets/media/234.jpeg"
	}

	if strings.HasPrefix(trimmed, "/") {
		return trimmed
	}

	return "/" + strings.TrimPrefix(trimmed, "./")
}
