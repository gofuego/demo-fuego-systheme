// Package store holds conversation state. The demo keeps it in memory; the
// production schema it mirrors lives in backend/db/schema.dbml.
package store

import (
	"fmt"
	"sync"
	"time"
)

type Conversation struct {
	ID       string    `json:"id"`
	Status   string    `json:"status"`
	OpenedAt time.Time `json:"opened_at"`
	Messages []Message `json:"messages,omitempty"`
}

type Message struct {
	Role    string    `json:"role"`
	Content string    `json:"content"`
	SentAt  time.Time `json:"sent_at"`
}

type Store struct {
	mu    sync.Mutex
	seq   int
	convs map[string]*Conversation
}

func New() *Store {
	return &Store{convs: map[string]*Conversation{}}
}

func (s *Store) CreateConversation() *Conversation {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.seq++
	c := &Conversation{
		ID:       fmt.Sprintf("conv_%04d", s.seq),
		Status:   "open",
		OpenedAt: time.Now().UTC(),
	}
	s.convs[c.ID] = c
	return c
}

func (s *Store) Append(id string, msg Message) (*Conversation, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	c, ok := s.convs[id]
	if !ok {
		return nil, fmt.Errorf("conversation %q not found", id)
	}
	c.Messages = append(c.Messages, msg)
	return c, nil
}
