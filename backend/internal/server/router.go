package server

import (
	"fmt"
	"strings"

	"bornshop-backend/internal/catalog"
	"bornshop-backend/internal/config"
	"bornshop-backend/internal/health"
	"bornshop-backend/internal/panel"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
	"github.com/jackc/pgx/v5/pgxpool"
)

func New(cfg *config.Config, dbPool *pgxpool.Pool, panelHandler *panel.Handler) *fiber.App {
	app := fiber.New(fiber.Config{
		AppName:      cfg.App.Name,
		ServerHeader: cfg.App.Name,
	})

	allowOrigins := []string{
		cfg.App.FrontendURL,
		"http://127.0.0.1:3000",
		"http://localhost:3000",
	}

	app.Use(recover.New())
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins:     strings.Join(allowOrigins, ","),
		AllowHeaders:     "Origin, Content-Type, Accept, X-User-ID",
		AllowCredentials: true,
	}))

	healthHandler := health.NewHandler(cfg, dbPool)
	catalogHandler := catalog.NewHandler(dbPool)

	app.Get("/", healthHandler.Index)
	app.Get("/health", healthHandler.Health)
	app.Get("/api/v1/ping", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"message": fmt.Sprintf("%s API is alive", cfg.App.Name),
		})
	})
	app.Get("/api/v1/catalog", catalogHandler.Catalog)
	app.Get("/api/v1/categories", catalogHandler.Categories)
	app.Get("/api/v1/products", catalogHandler.Products)
	app.Post("/api/v1/admin/categories", catalogHandler.SaveCategory)
	app.Delete("/api/v1/admin/categories/:categoryId", catalogHandler.DeleteCategory)
	app.Post("/api/v1/admin/products", catalogHandler.SaveProduct)
	app.Delete("/api/v1/admin/products/:productId", catalogHandler.DeleteProduct)
	app.Get("/api/v1/app/bootstrap", panelHandler.Bootstrap)
	app.Get("/api/v1/admin/users", panelHandler.Users)
	app.Put("/api/v1/admin/site-settings", panelHandler.SaveSiteSettings)
	app.Put("/api/v1/admin/content/:key", panelHandler.SaveEditableContent)
	app.Post("/api/v1/support/tickets", panelHandler.CreateTicket)
	app.Post("/api/v1/support/tickets/:ticketId/messages", panelHandler.ReplyTicket)
	app.Post("/api/v1/admin/tickets/:ticketId/messages", panelHandler.AdminReplyTicket)
	app.Patch("/api/v1/admin/tickets/:ticketId/status", panelHandler.UpdateTicketStatus)
	app.Delete("/api/v1/admin/tickets/:ticketId", panelHandler.DeleteTicket)
	app.Get("/api/v1/auth/google/status", panelHandler.GoogleStatus)
	app.Get("/api/v1/auth/google/start", panelHandler.GoogleStart)
	app.Get("/api/v1/auth/google/callback", panelHandler.GoogleCallback)
	app.Post("/api/v1/auth/sync", panelHandler.SyncUser)
	app.Get("/api/v1/auth/me", panelHandler.Me)
	app.Post("/api/v1/auth/logout", panelHandler.Logout)

	return app
}
