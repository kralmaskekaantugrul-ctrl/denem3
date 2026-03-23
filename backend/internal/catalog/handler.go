package catalog

import (
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Handler struct {
	service *Service
}

func NewHandler(dbPool *pgxpool.Pool) *Handler {
	return &Handler{
		service: NewService(dbPool),
	}
}

func (h *Handler) Catalog(c *fiber.Ctx) error {
	data, err := h.service.GetCatalog(c.UserContext())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(data)
}

func (h *Handler) Categories(c *fiber.Ctx) error {
	items, err := h.service.ListCategories(c.UserContext())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"categories": items,
	})
}

func (h *Handler) Products(c *fiber.Ctx) error {
	items, err := h.service.ListProducts(c.UserContext())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"products": items,
	})
}

func (h *Handler) SaveCategory(c *fiber.Ctx) error {
	if ok, err := h.ensureAdmin(c); !ok {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": err})
	}

	var payload AdminCategoryInput
	if err := c.BodyParser(&payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	if err := h.service.UpsertCategory(c.UserContext(), payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ok": true})
}

func (h *Handler) DeleteCategory(c *fiber.Ctx) error {
	if ok, err := h.ensureAdmin(c); !ok {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": err})
	}

	if err := h.service.DeleteCategory(c.UserContext(), c.Params("categoryId")); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ok": true})
}

func (h *Handler) SaveProduct(c *fiber.Ctx) error {
	if ok, err := h.ensureAdmin(c); !ok {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": err})
	}

	var payload AdminProductInput
	if err := c.BodyParser(&payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid payload"})
	}

	if err := h.service.UpsertProduct(c.UserContext(), payload); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ok": true})
}

func (h *Handler) DeleteProduct(c *fiber.Ctx) error {
	if ok, err := h.ensureAdmin(c); !ok {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": err})
	}

	if err := h.service.DeleteProduct(c.UserContext(), c.Params("productId")); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(fiber.Map{"ok": true})
}

func (h *Handler) ensureAdmin(c *fiber.Ctx) (bool, string) {
	userID := strings.TrimSpace(c.Get("X-User-ID"))
	if userID == "" {
		return false, "admin access required"
	}

	var role string
	if err := h.service.dbPool.QueryRow(c.UserContext(), `SELECT role FROM app_users WHERE id = $1`, userID).Scan(&role); err != nil {
		return false, "admin access required"
	}

	return role == "admin", "admin access required"
}
