// Command dispatch-ai serves the Acme Parcel Dispatch AI API: an assistant
// that answers parcel-status questions, proposes reroutes, and drafts
// customer replies. See backend/api/dispatch.openapi.yaml for the contract.
package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"

	"github.com/gofuego/demo-fuego-systheme/backend/internal/assistant"
	"github.com/gofuego/demo-fuego-systheme/backend/internal/store"
)

func main() {
	st := store.New()
	as := assistant.New(os.Getenv("DISPATCH_MODEL"), st)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	mux.HandleFunc("POST /v1/conversations", func(w http.ResponseWriter, r *http.Request) {
		conv := st.CreateConversation()
		writeJSON(w, http.StatusCreated, conv)
	})
	mux.HandleFunc("POST /v1/conversations/{id}/messages", func(w http.ResponseWriter, r *http.Request) {
		var in struct {
			Content string `json:"content"`
		}
		if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		msg, err := as.Answer(r.Context(), r.PathValue("id"), in.Content)
		if err != nil {
			http.Error(w, err.Error(), http.StatusNotFound)
			return
		}
		writeJSON(w, http.StatusOK, msg)
	})

	addr := ":8080"
	if v := os.Getenv("DISPATCH_ADDR"); v != "" {
		addr = v
	}
	log.Printf("dispatch-ai listening on %s", addr)
	log.Fatal(http.ListenAndServe(addr, mux))
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
