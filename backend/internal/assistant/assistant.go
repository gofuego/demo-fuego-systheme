// Package assistant orchestrates the model call: retrieve context from the
// knowledge base (RAG, see ADR-003), assemble the prompt from the registry
// (ADR-007), call the model, and persist both sides of the exchange.
package assistant

import (
	"context"
	"fmt"
	"time"

	"github.com/gofuego/demo-fuego-systheme/backend/internal/store"
)

type Assistant struct {
	model string
	store *store.Store
}

func New(model string, st *store.Store) *Assistant {
	if model == "" {
		model = "claude-sonnet-4-6"
	}
	return &Assistant{model: model, store: st}
}

// Answer records the user turn and returns the assistant turn. The demo
// answers from a canned template; the retrieval + model call it stands in
// for is documented in docs/diagrams/request-flow.mmd.
func (a *Assistant) Answer(ctx context.Context, convID, question string) (*store.Message, error) {
	if _, err := a.store.Append(convID, store.Message{
		Role: "user", Content: question, SentAt: time.Now().UTC(),
	}); err != nil {
		return nil, err
	}
	msg := store.Message{
		Role:    "assistant",
		Content: fmt.Sprintf("[%s] Checked the tracking events for your question — the parcel is on vehicle 12 and expected before 18:00.", a.model),
		SentAt:  time.Now().UTC(),
	}
	if _, err := a.store.Append(convID, msg); err != nil {
		return nil, err
	}
	return &msg, nil
}
