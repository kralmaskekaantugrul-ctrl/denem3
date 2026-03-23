package health

import (
	"time"

	"bornshop-backend/internal/config"
	"bornshop-backend/internal/database"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Handler struct {
	config *config.Config
	dbPool *pgxpool.Pool
}

func NewHandler(cfg *config.Config, dbPool *pgxpool.Pool) *Handler {
	return &Handler{
		config: cfg,
		dbPool: dbPool,
	}
}

func (h *Handler) Index(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{
		"app":         h.config.App.Name,
		"environment": h.config.App.Environment,
		"status":      "ok",
		"docs": fiber.Map{
			"health": "/health",
		},
	})
}

func (h *Handler) Health(c *fiber.Ctx) error {
	health := fiber.Map{
		"app":         h.config.App.Name,
		"environment": h.config.App.Environment,
		"database":    "up",
		"timestamp":   time.Now().UTC().Format(time.RFC3339),
	}

	healthy := true
	if err := database.PingWithTimeout(h.dbPool, 3*time.Second); err != nil {
		healthy = false
		health["database"] = "down"
		health["error"] = err.Error()
	}

	statusCode := fiber.StatusOK
	if !healthy {
		statusCode = fiber.StatusServiceUnavailable
	}

	return c.Status(statusCode).JSON(health)
}
