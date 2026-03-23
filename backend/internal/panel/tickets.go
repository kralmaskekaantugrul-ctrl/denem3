package panel

import (
	"context"
	"fmt"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
)

func (s *Service) ListTickets(ctx context.Context, actor *Actor, all bool) ([]TicketResponse, error) {
	query := `SELECT
		t.id,
		t.user_id,
		t.subject,
		t.status,
		t.created_at,
		t.updated_at,
		COALESCE(t.product_id, ''),
		COALESCE(t.product_name, ''),
		COALESCE(t.last_message, ''),
		COALESCE(m.id, ''),
		COALESCE(m.author_user_id, ''),
		COALESCE(m.author_name, ''),
		COALESCE(m.author_role, ''),
		COALESCE(m.message, ''),
		m.created_at,
		COALESCE(a.id, ''),
		COALESCE(a.name, ''),
		COALESCE(a.content_type, ''),
		COALESCE(a.src, ''),
		COALESCE(a.size_label, '')
	FROM app_support_tickets t
	LEFT JOIN app_support_messages m ON m.ticket_id = t.id
	LEFT JOIN app_support_attachments a ON a.message_id = m.id`

	args := []any{}
	if actor != nil && !all {
		query += ` WHERE t.user_id = $1`
		args = append(args, actor.ID)
	}

	query += ` ORDER BY t.updated_at DESC, m.created_at ASC, a.created_at ASC`
	rows, err := s.dbPool.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query tickets: %w", err)
	}
	defer rows.Close()

	tickets := make([]TicketResponse, 0)
	ticketsByID := make(map[string]*TicketResponse)
	messageByID := make(map[string]*TicketMessageResponse)

	for rows.Next() {
		var (
			ticketID         string
			userID           string
			subject          string
			status           string
			createdAt        time.Time
			updatedAt        time.Time
			productID        string
			productName      string
			lastMessage      string
			messageID        string
			authorID         string
			authorName       string
			authorRole       string
			messageText      string
			messageCreatedAt *time.Time
			attachmentID     string
			attachmentName   string
			attachmentType   string
			attachmentSrc    string
			attachmentSize   string
		)

		if err := rows.Scan(
			&ticketID,
			&userID,
			&subject,
			&status,
			&createdAt,
			&updatedAt,
			&productID,
			&productName,
			&lastMessage,
			&messageID,
			&authorID,
			&authorName,
			&authorRole,
			&messageText,
			&messageCreatedAt,
			&attachmentID,
			&attachmentName,
			&attachmentType,
			&attachmentSrc,
			&attachmentSize,
		); err != nil {
			return nil, fmt.Errorf("scan ticket row: %w", err)
		}

		if _, ok := ticketsByID[ticketID]; !ok {
			tickets = append(tickets, TicketResponse{
				ID:          ticketID,
				UserID:      userID,
				Subject:     subject,
				Status:      status,
				CreatedAt:   createdAt.Format(time.RFC3339),
				UpdatedAt:   updatedAt.Format(time.RFC3339),
				ProductID:   productID,
				ProductName: productName,
				LastMessage: lastMessage,
				Messages:    []TicketMessageResponse{},
			})
			ticketsByID[ticketID] = &tickets[len(tickets)-1]
		}

		if messageID == "" {
			continue
		}

		messageKey := ticketID + "::" + messageID
		if _, ok := messageByID[messageKey]; !ok {
			createdText := ""
			if messageCreatedAt != nil {
				createdText = messageCreatedAt.Format(time.RFC3339)
			}
			ticketsByID[ticketID].Messages = append(ticketsByID[ticketID].Messages, TicketMessageResponse{
				ID:          messageID,
				AuthorID:    authorID,
				AuthorName:  authorName,
				AuthorRole:  authorRole,
				Message:     messageText,
				CreatedAt:   createdText,
				Attachments: []TicketAttachmentResponse{},
			})
			messageByID[messageKey] = &ticketsByID[ticketID].Messages[len(ticketsByID[ticketID].Messages)-1]
		}

		if attachmentID != "" {
			messageByID[messageKey].Attachments = append(messageByID[messageKey].Attachments, TicketAttachmentResponse{
				ID:        attachmentID,
				Name:      attachmentName,
				Type:      attachmentType,
				Src:       attachmentSrc,
				SizeLabel: attachmentSize,
			})
		}
	}

	return tickets, rows.Err()
}

func (s *Service) CreateTicket(ctx context.Context, actor *Actor, payload CreateTicketRequest) (*TicketResponse, error) {
	if actor == nil {
		return nil, fmt.Errorf("authentication required")
	}
	subject, err := normalizeTicketSubject(payload.Subject)
	if err != nil {
		return nil, err
	}
	message, err := normalizeTicketMessageText(payload.Message, 5)
	if err != nil {
		return nil, err
	}
	if len(payload.Attachments) > 8 {
		return nil, fmt.Errorf("too many attachments")
	}

	ticketID := makeTicketID("tkt")
	messageID := makeTicketID("msg")
	now := time.Now().UTC()

	tx, err := s.dbPool.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("begin create ticket: %w", err)
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(
		ctx,
		`INSERT INTO app_support_tickets
			(id, user_id, product_id, product_name, subject, status, last_message, created_at, updated_at)
		 VALUES ($1, $2, NULLIF($3, ''), NULLIF($4, ''), $5, 'open', $6, $7, $7)`,
		ticketID,
		actor.ID,
		strings.TrimSpace(payload.ProductID),
		strings.TrimSpace(payload.ProductName),
		subject,
		message,
		now,
	); err != nil {
		return nil, fmt.Errorf("insert ticket: %w", err)
	}

	if _, err := tx.Exec(
		ctx,
		`INSERT INTO app_support_messages
			(id, ticket_id, author_user_id, author_name, author_role, message, created_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
		messageID,
		ticketID,
		actor.ID,
		actor.FullName,
		actor.Role,
		message,
		now,
	); err != nil {
		return nil, fmt.Errorf("insert ticket message: %w", err)
	}

	if err := insertAttachments(ctx, tx, messageID, payload.Attachments); err != nil {
		return nil, err
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("commit create ticket: %w", err)
	}

	tickets, err := s.ListTickets(ctx, actor, actor.Role == "admin")
	if err != nil {
		return nil, err
	}
	for _, ticket := range tickets {
		if ticket.ID == ticketID {
			return &ticket, nil
		}
	}

	return nil, fmt.Errorf("created ticket not found")
}

func (s *Service) ReplyToTicket(ctx context.Context, actor *Actor, ticketID string, payload ReplyTicketRequest, asAdmin bool) (*TicketResponse, error) {
	if actor == nil {
		return nil, fmt.Errorf("authentication required")
	}
	if asAdmin && actor.Role != "admin" {
		return nil, fmt.Errorf("admin access required")
	}
	ticketID = strings.TrimSpace(ticketID)
	if ticketID == "" {
		return nil, fmt.Errorf("ticket id is required")
	}
	message, err := normalizeTicketMessageText(payload.Message, 2)
	if err != nil {
		return nil, err
	}
	if len(payload.Attachments) > 8 {
		return nil, fmt.Errorf("too many attachments")
	}

	var ticketOwnerID string
	if err := s.dbPool.QueryRow(ctx, `SELECT user_id FROM app_support_tickets WHERE id = $1`, ticketID).Scan(&ticketOwnerID); err != nil {
		if err == pgx.ErrNoRows {
			return nil, fmt.Errorf("ticket not found")
		}
		return nil, fmt.Errorf("lookup ticket owner: %w", err)
	}

	if !asAdmin && ticketOwnerID != actor.ID {
		return nil, fmt.Errorf("ticket access denied")
	}

	messageID := makeTicketID("msg")
	now := time.Now().UTC()
	nextStatus, err := resolveReplyStatus(payload.Status, asAdmin)
	if err != nil {
		return nil, err
	}

	tx, err := s.dbPool.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("begin reply ticket: %w", err)
	}
	defer tx.Rollback(ctx)

	if _, err := tx.Exec(
		ctx,
		`INSERT INTO app_support_messages
			(id, ticket_id, author_user_id, author_name, author_role, message, created_at)
		 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
		messageID,
		ticketID,
		actor.ID,
		actor.FullName,
		actor.Role,
		message,
		now,
	); err != nil {
		return nil, fmt.Errorf("insert reply message: %w", err)
	}

	if err := insertAttachments(ctx, tx, messageID, payload.Attachments); err != nil {
		return nil, err
	}

	if _, err := tx.Exec(
		ctx,
		`UPDATE app_support_tickets
		 SET last_message = $2, status = $3, updated_at = $4
		 WHERE id = $1`,
		ticketID,
		message,
		nextStatus,
		now,
	); err != nil {
		return nil, fmt.Errorf("update ticket after reply: %w", err)
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("commit reply ticket: %w", err)
	}

	tickets, err := s.ListTickets(ctx, actor, actor.Role == "admin")
	if err != nil {
		return nil, err
	}
	for _, ticket := range tickets {
		if ticket.ID == ticketID {
			return &ticket, nil
		}
	}

	return nil, fmt.Errorf("updated ticket not found")
}

func (s *Service) UpdateTicketStatus(ctx context.Context, actor *Actor, ticketID string, status string) (*TicketResponse, error) {
	if actor == nil || actor.Role != "admin" {
		return nil, fmt.Errorf("admin access required")
	}
	ticketID = strings.TrimSpace(ticketID)
	if ticketID == "" {
		return nil, fmt.Errorf("ticket id is required")
	}
	normalizedStatus, err := normalizeTicketStatus(status)
	if err != nil {
		return nil, err
	}

	result, err := s.dbPool.Exec(
		ctx,
		`UPDATE app_support_tickets
		 SET status = $2, updated_at = now()
		 WHERE id = $1`,
		ticketID,
		normalizedStatus,
	)
	if err != nil {
		return nil, fmt.Errorf("update ticket status: %w", err)
	}
	if result.RowsAffected() == 0 {
		return nil, fmt.Errorf("ticket not found")
	}

	tickets, err := s.ListTickets(ctx, actor, true)
	if err != nil {
		return nil, err
	}
	for _, ticket := range tickets {
		if ticket.ID == ticketID {
			return &ticket, nil
		}
	}

	return nil, fmt.Errorf("updated ticket not found")
}

func (s *Service) DeleteTicket(ctx context.Context, actor *Actor, ticketID string) error {
	if actor == nil || actor.Role != "admin" {
		return fmt.Errorf("admin access required")
	}

	ticketID = strings.TrimSpace(ticketID)
	if ticketID == "" {
		return fmt.Errorf("ticket id is required")
	}

	result, err := s.dbPool.Exec(ctx, `DELETE FROM app_support_tickets WHERE id = $1`, ticketID)
	if err != nil {
		return fmt.Errorf("delete ticket: %w", err)
	}

	if result.RowsAffected() == 0 {
		return fmt.Errorf("ticket not found")
	}

	return nil
}

func insertAttachments(ctx context.Context, tx pgx.Tx, messageID string, attachments []struct {
	Name      string `json:"name"`
	Type      string `json:"type"`
	Src       string `json:"src"`
	SizeLabel string `json:"sizeLabel"`
}) error {
	for _, attachment := range attachments {
		if strings.TrimSpace(attachment.Src) == "" {
			continue
		}

		if _, err := tx.Exec(
			ctx,
			`INSERT INTO app_support_attachments
				(id, message_id, name, content_type, src, size_label)
			 VALUES ($1, $2, $3, $4, $5, $6)`,
			makeTicketID("att"),
			messageID,
			strings.TrimSpace(attachment.Name),
			strings.TrimSpace(attachment.Type),
			strings.TrimSpace(attachment.Src),
			strings.TrimSpace(attachment.SizeLabel),
		); err != nil {
			return fmt.Errorf("insert attachment: %w", err)
		}
	}

	return nil
}

func makeTicketID(prefix string) string {
	return fmt.Sprintf("%s-%d", prefix, time.Now().UnixNano())
}

func normalizeTicketSubject(value string) (string, error) {
	subject := strings.TrimSpace(value)
	if utf8.RuneCountInString(subject) < 3 {
		return "", fmt.Errorf("subject must be at least 3 characters")
	}
	return subject, nil
}

func normalizeTicketMessageText(value string, minLength int) (string, error) {
	message := strings.TrimSpace(value)
	if utf8.RuneCountInString(message) < minLength {
		return "", fmt.Errorf("message is too short")
	}
	return message, nil
}

func normalizeTicketStatus(value string) (string, error) {
	switch strings.ToLower(strings.TrimSpace(value)) {
	case "open":
		return "open", nil
	case "waiting":
		return "waiting", nil
	case "resolved":
		return "resolved", nil
	default:
		return "", fmt.Errorf("invalid ticket status")
	}
}

func resolveReplyStatus(value string, asAdmin bool) (string, error) {
	status := strings.TrimSpace(value)
	if status == "" {
		if asAdmin {
			return "waiting", nil
		}
		return "open", nil
	}
	return normalizeTicketStatus(status)
}
