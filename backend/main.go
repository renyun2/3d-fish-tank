package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/go-sql-driver/mysql"
	"github.com/gorilla/mux"
	"github.com/rs/cors"
)

type Count struct {
	ID    int `json:"id"`
	Fish  int `json:"fish"`
	Crab  int `json:"crab"`
}

var db *sql.DB

func initDB() {
	cfg := mysql.Config{
		User:   os.Getenv("MYSQL_USER"),
		Passwd: os.Getenv("MYSQL_PASSWORD"),
		Net:    "tcp",
		Addr:   os.Getenv("MYSQL_HOST") + ":" + os.Getenv("MYSQL_PORT"),
		DBName: os.Getenv("MYSQL_DATABASE"),
		ParseTime: true,
	}

	var err error
	for i := 0; i < 30; i++ {
		db, err = sql.Open("mysql", cfg.FormatDSN())
		if err == nil {
			err = db.Ping()
			if err == nil {
				break
			}
		}
		log.Printf("Waiting for MySQL connection... attempt %d", i+1)
		time.Sleep(2 * time.Second)
	}

	if err != nil {
		log.Fatal(err)
	}

	_, err = db.Exec(`
		CREATE TABLE IF NOT EXISTS counts (
			id INT PRIMARY KEY,
			fish INT NOT NULL,
			crab INT NOT NULL
		)
	`)
	if err != nil {
		log.Fatal(err)
	}

	var count int
	err = db.QueryRow("SELECT COUNT(*) FROM counts").Scan(&count)
	if err != nil {
		log.Fatal(err)
	}
	if count == 0 {
		_, err = db.Exec("INSERT INTO counts (id, fish, crab) VALUES (1, 3, 1)")
		if err != nil {
			log.Fatal(err)
		}
	}
}

func getCounts(w http.ResponseWriter, r *http.Request) {
	var count Count
	err := db.QueryRow("SELECT id, fish, crab FROM counts WHERE id = 1").Scan(&count.ID, &count.Fish, &count.Crab)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(count)
}

func updateCounts(w http.ResponseWriter, r *http.Request) {
	var count Count
	err := json.NewDecoder(r.Body).Decode(&count)
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	_, err = db.Exec("UPDATE counts SET fish = ?, crab = ? WHERE id = 1", count.Fish, count.Crab)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(count)
}

func syncCounts(w http.ResponseWriter, r *http.Request) {
	var count Count
	err := db.QueryRow("SELECT id, fish, crab FROM counts WHERE id = 1").Scan(&count.ID, &count.Fish, &count.Crab)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	max := count.Fish
	if count.Crab > max {
		max = count.Crab
	}

	_, err = db.Exec("UPDATE counts SET fish = ?, crab = ? WHERE id = 1", max, max)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	count.Fish = max
	count.Crab = max
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(count)
}

func main() {
	if os.Getenv("MYSQL_USER") == "" {
		os.Setenv("MYSQL_USER", "root")
	}
	if os.Getenv("MYSQL_PASSWORD") == "" {
		os.Setenv("MYSQL_PASSWORD", "password")
	}
	if os.Getenv("MYSQL_HOST") == "" {
		os.Setenv("MYSQL_HOST", "localhost")
	}
	if os.Getenv("MYSQL_PORT") == "" {
		os.Setenv("MYSQL_PORT", "3306")
	}
	if os.Getenv("MYSQL_DATABASE") == "" {
		os.Setenv("MYSQL_DATABASE", "fishtank")
	}

	initDB()

	r := mux.NewRouter()
	r.HandleFunc("/api/counts", getCounts).Methods("GET")
	r.HandleFunc("/api/counts", updateCounts).Methods("PUT")
	r.HandleFunc("/api/counts/sync", syncCounts).Methods("POST")

	c := cors.New(cors.Options{
		AllowedOrigins: []string{"*"},
		AllowedMethods: []string{"GET", "PUT", "POST", "OPTIONS"},
		AllowedHeaders: []string{"*"},
	})

	handler := c.Handler(r)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	fmt.Printf("Server starting on port %s\n", port)
	log.Fatal(http.ListenAndServe(":"+port, handler))
}
