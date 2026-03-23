package catalog

import (
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

type seededCategory struct {
	Slug        string
	SortOrder   int
	Name        map[string]string
	Description map[string]string
}

type seededProduct struct {
	SKU            string
	Slug           string
	Type           string
	PriceEUR       float64
	OriginCountry  string
	Material       string
	Size           string
	CoverImagePath string
	IsFeatured     bool
	Name           map[string]string
	Teaser         map[string]string
	Highlight      map[string]string
}

var seedCategories = []seededCategory{
	{
		Slug:      "wedding",
		SortOrder: 1,
		Name: map[string]string{
			"tr": "Özel Gün",
			"en": "Wedding",
			"el": "Γάμος",
		},
		Description: map[string]string{
			"tr": "Kişiselleştirilebilir özel gün koleksiyonları",
			"en": "Custom collections for weddings and special events",
			"el": "Προσωποποιημένες συλλογές για γάμο και ειδικές εκδηλώσεις",
		},
	},
	{
		Slug:      "corporate",
		SortOrder: 2,
		Name: map[string]string{
			"tr": "Kurumsal",
			"en": "Corporate",
			"el": "Εταιρικό",
		},
		Description: map[string]string{
			"tr": "Marka ve mağaza iş birliklerine uygun ürünler",
			"en": "Products for brand and retail collaborations",
			"el": "Προϊόντα για εταιρικές και λιανικές συνεργασίες",
		},
	},
	{
		Slug:      "souvenir",
		SortOrder: 3,
		Name: map[string]string{
			"tr": "Hediyelik",
			"en": "Souvenir",
			"el": "Δώρο",
		},
		Description: map[string]string{
			"tr": "Butik mağazalar için dekoratif hediyelik ürünler",
			"en": "Decorative souvenir products for boutique stores",
			"el": "Διακοσμητικά προϊόντα δώρου για boutique καταστήματα",
		},
	},
	{
		Slug:      "seasonal",
		SortOrder: 4,
		Name: map[string]string{
			"tr": "Set",
			"en": "Set",
			"el": "Σετ",
		},
		Description: map[string]string{
			"tr": "Koleksiyon ve kampanya odaklı set ürünler",
			"en": "Set products built for collections and campaigns",
			"el": "Σετ προϊόντων για συλλογές και καμπάνιες",
		},
	},
}

var seedProducts = []seededProduct{
	{
		SKU:            "BRS-MGT-001",
		Slug:           "ceremony-magnet-series",
		Type:           "wedding",
		PriceEUR:       18,
		OriginCountry:  "TR",
		Material:       "acrylic",
		Size:           "small",
		CoverImagePath: "/assets/media/WhatsApp Image 2026-03-20 at 20.28.56.jpeg",
		IsFeatured:     true,
		Name: map[string]string{
			"tr": "Tören magnet serisi",
			"en": "Ceremony magnet series",
			"el": "Σειρά μαγνητών τελετής",
		},
		Teaser: map[string]string{
			"tr": "Hafif, temiz ve kişiselleştirilebilir seri yapısı.",
			"en": "A light, clean and customisable series.",
			"el": "Ελαφριά, καθαρή και προσωποποιημένη σειρά.",
		},
		Highlight: map[string]string{
			"tr": "İsim ve tarih uygulamasıyla özel gün sunumlarına hızlıca uyarlanır.",
			"en": "Adapts quickly to event presentations with custom name and date details.",
			"el": "Προσαρμόζεται εύκολα σε ειδικές εκδηλώσεις με όνομα και ημερομηνία.",
		},
	},
	{
		SKU:            "BRS-MGT-002",
		Slug:           "corporate-travel-gift",
		Type:           "corporate",
		PriceEUR:       28,
		OriginCountry:  "GR",
		Material:       "wood",
		Size:           "medium",
		CoverImagePath: "/assets/media/98756.jpeg",
		IsFeatured:     true,
		Name: map[string]string{
			"tr": "Kurumsal seyahat hediyesi",
			"en": "Corporate travel gift",
			"el": "Εταιρικό ταξιδιωτικό δώρο",
		},
		Teaser: map[string]string{
			"tr": "Otel ve mağaza iş birlikleri için düzenli bir hediye çözümü.",
			"en": "A structured gift option for hotels and retail collaborations.",
			"el": "Οργανωμένη λύση δώρου για ξενοδοχεία και συνεργασίες λιανικής.",
		},
		Highlight: map[string]string{
			"tr": "Logo uygulaması ve kutulu sunumla kurumsal siparişlere uyum sağlar.",
			"en": "Fits corporate orders with logo application and boxed presentation.",
			"el": "Ταιριάζει σε εταιρικές παραγγελίες με λογότυπο και κουτί παρουσίασης.",
		},
	},
	{
		SKU:            "BRS-MGT-003",
		Slug:           "boutique-souvenir-magnet",
		Type:           "souvenir",
		PriceEUR:       36,
		OriginCountry:  "TR",
		Material:       "ceramic",
		Size:           "medium",
		CoverImagePath: "/assets/media/743.jpeg",
		IsFeatured:     true,
		Name: map[string]string{
			"tr": "Butik hediyelik magnet",
			"en": "Boutique gift magnet",
			"el": "Boutique μαγνήτης δώρου",
		},
		Teaser: map[string]string{
			"tr": "Mağaza seçkilerinde öne çıkmak için tasarlanmış dekoratif ürün.",
			"en": "A decorative item built to stand out in curated store selections.",
			"el": "Διακοσμητικό προϊόν σχεδιασμένο να ξεχωρίζει σε επιλεγμένες συλλογές.",
		},
		Highlight: map[string]string{
			"tr": "Parlak yüzeyi ve düzenli formuyla raf üzerinde hemen fark edilir.",
			"en": "Its glossy finish and balanced form make it stand out on the shelf.",
			"el": "Η γυαλιστερή επιφάνεια και η ισορροπημένη φόρμα το κάνουν να ξεχωρίζει στο ράφι.",
		},
	},
	{
		SKU:            "BRS-MGT-004",
		Slug:           "mini-collection-set",
		Type:           "seasonal",
		PriceEUR:       22,
		OriginCountry:  "GR",
		Material:       "mixed",
		Size:           "small",
		CoverImagePath: "/assets/media/67665.jpeg",
		IsFeatured:     false,
		Name: map[string]string{
			"tr": "Mini koleksiyon seti",
			"en": "Mini collection set",
			"el": "Mini συλλογή σετ",
		},
		Teaser: map[string]string{
			"tr": "Kompakt ürün yapısı sayesinde farklı raf düzenlerine kolayca uyum sağlar.",
			"en": "Its compact structure adapts easily to different shelf layouts.",
			"el": "Η συμπαγής δομή του προσαρμόζεται εύκολα σε διαφορετικές διατάξεις ραφιού.",
		},
		Highlight: map[string]string{
			"tr": "Hızlı stok yenilemesi gereken satış noktaları için çevik bir yapı sunar.",
			"en": "Offers an agile format for stores that refresh stock quickly.",
			"el": "Προσφέρει ευέλικτη μορφή για καταστήματα που ανανεώνουν γρήγορα το stock.",
		},
	},
	{
		SKU:            "BRS-MGT-005",
		Slug:           "memory-magnet",
		Type:           "wedding",
		PriceEUR:       16,
		OriginCountry:  "TR",
		Material:       "acrylic",
		Size:           "small",
		CoverImagePath: "/assets/media/5454.jpeg",
		IsFeatured:     false,
		Name: map[string]string{
			"tr": "Anı magneti",
			"en": "Memory magnet",
			"el": "Μαγνήτης ανάμνησης",
		},
		Teaser: map[string]string{
			"tr": "Küçük hacimli ama görünür değeri yüksek bir özel gün ürünü.",
			"en": "A low-volume but high-visibility product for event gifting.",
			"el": "Προϊόν μικρού όγκου αλλά υψηλής ορατότητας για event gifting.",
		},
		Highlight: map[string]string{
			"tr": "Yumuşak form diliyle özel anlara sakin bir sunum katar.",
			"en": "Its soft form language brings a calm presentation to special moments.",
			"el": "Η απαλή φόρμα του προσθέτει ήρεμη παρουσίαση σε ιδιαίτερες στιγμές.",
		},
	},
	{
		SKU:            "BRS-MGT-006",
		Slug:           "premium-box-collection",
		Type:           "corporate",
		PriceEUR:       54,
		OriginCountry:  "GR",
		Material:       "mixed",
		Size:           "large",
		CoverImagePath: "/assets/media/43562.jpeg",
		IsFeatured:     false,
		Name: map[string]string{
			"tr": "Premium kutu koleksiyonu",
			"en": "Premium box collection",
			"el": "Premium συλλογή κουτιού",
		},
		Teaser: map[string]string{
			"tr": "Algı değeri yüksek kutulu sunum isteyen siparişler için tasarlandı.",
			"en": "Designed for orders that need a stronger boxed presentation.",
			"el": "Σχεδιασμένο για παραγγελίες που χρειάζονται πιο ισχυρή boxed παρουσίαση.",
		},
		Highlight: map[string]string{
			"tr": "Magnet, kart ve ambalajı tek sunumda birleştirir.",
			"en": "Combines magnet, card and packaging in one presentation.",
			"el": "Συνδυάζει μαγνήτη, κάρτα και συσκευασία σε μία παρουσίαση.",
		},
	},
	{
		SKU:            "BRS-MGT-007",
		Slug:           "decorative-glass-line",
		Type:           "souvenir",
		PriceEUR:       48,
		OriginCountry:  "TR",
		Material:       "ceramic",
		Size:           "large",
		CoverImagePath: "/assets/media/212134.jpeg",
		IsFeatured:     false,
		Name: map[string]string{
			"tr": "Dekoratif cam serisi",
			"en": "Decorative glass line",
			"el": "Διακοσμητική γυάλινη σειρά",
		},
		Teaser: map[string]string{
			"tr": "Daha gösterişli bir raf hissi isteyen ürün gruplarına uygundur.",
			"en": "Fits product groups that need a more expressive shelf presence.",
			"el": "Ταιριάζει σε ομάδες προϊόντων που χρειάζονται πιο έντονη παρουσία στο ράφι.",
		},
		Highlight: map[string]string{
			"tr": "Dekor etkisi güçlü olduğu için seçili mağazalarda dikkat çeker.",
			"en": "Its stronger decorative effect helps it stand out in selected stores.",
			"el": "Η έντονη διακοσμητική του επίδραση το κάνει να ξεχωρίζει σε επιλεγμένα καταστήματα.",
		},
	},
	{
		SKU:            "BRS-MGT-008",
		Slug:           "duo-gift-set",
		Type:           "seasonal",
		PriceEUR:       30,
		OriginCountry:  "GR",
		Material:       "wood",
		Size:           "medium",
		CoverImagePath: "/assets/media/1232.jpeg",
		IsFeatured:     false,
		Name: map[string]string{
			"tr": "İkili hediye seti",
			"en": "Duo gift set",
			"el": "Διπλό gift set",
		},
		Teaser: map[string]string{
			"tr": "Birlikte sunulan ürünleri tek pakette değerlendirmek isteyenler için uygundur.",
			"en": "Works well for clients who prefer grouped items in one package.",
			"el": "Λειτουργεί καλά για πελάτες που θέλουν ομαδοποιημένα προϊόντα σε ένα πακέτο.",
		},
		Highlight: map[string]string{
			"tr": "İkili yapısı sayesinde sepette daha yüksek ürün değeri sunar.",
			"en": "Its duo structure supports a stronger basket value.",
			"el": "Η διπλή δομή του υποστηρίζει υψηλότερη αξία ανά αγορά.",
		},
	},
}

func EnsureSeedData(ctx context.Context, dbPool *pgxpool.Pool) error {
	var categoryCount int
	if err := dbPool.QueryRow(ctx, `SELECT COUNT(*) FROM categories`).Scan(&categoryCount); err != nil {
		return fmt.Errorf("count categories: %w", err)
	}

	if categoryCount > 0 {
		return nil
	}

	tx, err := dbPool.Begin(ctx)
	if err != nil {
		return fmt.Errorf("begin seed transaction: %w", err)
	}
	defer tx.Rollback(ctx)

	categoryIDs := make(map[string]string, len(seedCategories))
	for _, category := range seedCategories {
		categoryID := uuid.NewString()
		categoryIDs[category.Slug] = categoryID

		if _, err := tx.Exec(
			ctx,
			`INSERT INTO categories (id, slug, sort_order, is_active)
			 VALUES ($1, $2, $3, true)`,
			categoryID,
			category.Slug,
			category.SortOrder,
		); err != nil {
			return fmt.Errorf("insert category %s: %w", category.Slug, err)
		}

		for locale, name := range category.Name {
			if _, err := tx.Exec(
				ctx,
				`INSERT INTO category_translations
				 (id, category_id, locale, name, description, seo_title, seo_description)
				 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
				uuid.NewString(),
				categoryID,
				locale,
				name,
				category.Description[locale],
				name+" | Bornshop",
				category.Description[locale],
			); err != nil {
				return fmt.Errorf("insert category translation %s/%s: %w", category.Slug, locale, err)
			}
		}
	}

	for index, product := range seedProducts {
		productID := uuid.NewString()
		width, height := dimensionsBySize(product.Size)
		locationCode := "TR-IZMIR"
		if product.OriginCountry == "GR" {
			locationCode = "GR-ATHENS"
		}

		if _, err := tx.Exec(
			ctx,
			`INSERT INTO products
			 (id, category_id, sku, slug, price_eur, price_try, origin_country, material, width_mm, height_mm, weight_grams, cover_image_path, is_featured, status)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'active')`,
			productID,
			categoryIDs[product.Type],
			product.SKU,
			product.Slug,
			product.PriceEUR,
			product.PriceEUR*39,
			product.OriginCountry,
			product.Material,
			width,
			height,
			60+index*4,
			product.CoverImagePath,
			product.IsFeatured,
		); err != nil {
			return fmt.Errorf("insert product %s: %w", product.Slug, err)
		}

		for locale, name := range product.Name {
			if _, err := tx.Exec(
				ctx,
				`INSERT INTO product_translations
				 (id, product_id, locale, name, short_description, description, seo_title, seo_description)
				 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
				uuid.NewString(),
				productID,
				locale,
				name,
				product.Teaser[locale],
				product.Highlight[locale],
				name+" | Bornshop",
				product.Teaser[locale],
			); err != nil {
				return fmt.Errorf("insert product translation %s/%s: %w", product.Slug, locale, err)
			}
		}

		if _, err := tx.Exec(
			ctx,
			`INSERT INTO product_images (id, product_id, image_path, alt_text, sort_order, is_cover)
			 VALUES ($1, $2, $3, $4, 0, true)`,
			uuid.NewString(),
			productID,
			product.CoverImagePath,
			product.Name["en"],
		); err != nil {
			return fmt.Errorf("insert product image %s: %w", product.Slug, err)
		}

		if _, err := tx.Exec(
			ctx,
			`INSERT INTO inventory (id, product_id, location_code, stock_qty, reserved_qty, reorder_level)
			 VALUES ($1, $2, $3, $4, 0, 20)`,
			uuid.NewString(),
			productID,
			locationCode,
			120-(index*7),
		); err != nil {
			return fmt.Errorf("insert inventory %s: %w", product.Slug, err)
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("commit seed transaction: %w", err)
	}

	return nil
}

func dimensionsBySize(size string) (int, int) {
	switch size {
	case "large":
		return 96, 96
	case "medium":
		return 72, 72
	default:
		return 54, 54
	}
}
