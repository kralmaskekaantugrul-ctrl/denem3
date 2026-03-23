package main

import (
	"context"
	"fmt"
	"log"
	"time"

	"bornshop-backend/internal/catalog"
	"bornshop-backend/internal/config"
	"bornshop-backend/internal/database"
	"bornshop-backend/internal/panel"
	"bornshop-backend/internal/server"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("unable to load config: %v", err)
	}

	dbPool, err := database.NewPool(cfg.Database)
	if err != nil {
		log.Fatalf("unable to connect to postgres: %v", err)
	}
	defer dbPool.Close()

	pingCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := dbPool.Ping(pingCtx); err != nil {
		log.Fatalf("postgres ping failed: %v", err)
	}

	bootstrapCtx, bootstrapCancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer bootstrapCancel()

	if err := database.EnsureSchema(bootstrapCtx, dbPool); err != nil {
		log.Fatalf("schema bootstrap failed: %v", err)
	}

	if err := database.EnsureAppSchema(bootstrapCtx, dbPool); err != nil {
		log.Fatalf("app schema bootstrap failed: %v", err)
	}

	if err := catalog.EnsureSeedData(bootstrapCtx, dbPool); err != nil {
		log.Fatalf("catalog seed failed: %v", err)
	}

	panelHandler := panel.NewHandler(cfg, dbPool)
	if err := panelHandler.EnsureSeedData(bootstrapCtx); err != nil {
		log.Fatalf("panel seed failed: %v", err)
	}

	log.Printf(
		"postgres ping ok -> %s:%d/%s",
		cfg.Database.Host,
		cfg.Database.Port,
		cfg.Database.Name,
	)

	app := server.New(cfg, dbPool, panelHandler)
	address := fmt.Sprintf("%s:%d", cfg.App.Host, cfg.App.Port)

	log.Printf("bornshop backend listening on http://%s", address)
	if err := app.Listen(address); err != nil {
		log.Fatalf("fiber listen failed: %v", err)
	}
}
