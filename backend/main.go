package main

import (
	"database/sql"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	_ "github.com/go-sql-driver/mysql"
)

var db *sql.DB

type TankStatus struct {
	ID         int       `json:"id"`
	FishCount  int       `json:"fish_count"`
	CrabCount  int       `json:"crab_count"`
	UpdatedAt  time.Time `json:"updated_at"`
}

func initDB() {
	dbHost := getEnv("DB_HOST", "mysql")
	dbPort := getEnv("DB_PORT", "3306")
	dbUser := getEnv("DB_USER", "fishtank")
	dbPass := getEnv("DB_PASSWORD", "fishtank123")
	dbName := getEnv("DB_NAME", "fishtank")

	dsn := dbUser + ":" + dbPass + "@tcp(" + dbHost + ":" + dbPort + ")/" + dbName + "?parseTime=true"
	
	var err error
	for i := 0; i < 10; i++ {
		db, err = sql.Open("mysql", dsn)
		if err == nil {
			err = db.Ping()
			if err == nil {
				break
			}
		}
		log.Printf("数据库连接失败，第 %d 次重试...", i+1)
		time.Sleep(2 * time.Second)
	}
	
	if err != nil {
		log.Fatal("无法连接到数据库:", err)
	}

	createTable()
}

func createTable() {
	query := `CREATE TABLE IF NOT EXISTS tank_status (
		id INT PRIMARY KEY DEFAULT 1,
		fish_count INT DEFAULT 8,
		crab_count INT DEFAULT 2,
		updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
		UNIQUE KEY unique_id (id)
	)`
	_, err := db.Exec(query)
	if err != nil {
		log.Fatal("创建表失败:", err)
	}

	// 插入默认数据
	_, err = db.Exec(`INSERT IGNORE INTO tank_status (id, fish_count, crab_count) VALUES (1, 8, 2)`)
	if err != nil {
		log.Fatal("插入默认数据失败:", err)
	}
}

func getEnv(key, defaultValue string) string {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	return value
}

func getTankStatus(c *gin.Context) {
	var status TankStatus
	err := db.QueryRow("SELECT id, fish_count, crab_count, updated_at FROM tank_status WHERE id = 1").Scan(
		&status.ID, &status.FishCount, &status.CrabCount, &status.UpdatedAt,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取状态失败"})
		return
	}
	c.JSON(http.StatusOK, status)
}

func updateTankStatus(c *gin.Context) {
	var req struct {
		FishCount int `json:"fish_count"`
		CrabCount int `json:"crab_count"`
	}
	
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "无效的请求数据"})
		return
	}

	_, err := db.Exec("UPDATE tank_status SET fish_count = ?, crab_count = ? WHERE id = 1", req.FishCount, req.CrabCount)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新失败"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "更新成功"})
}

func addFish(c *gin.Context) {
	_, err := db.Exec("UPDATE tank_status SET fish_count = fish_count + 1 WHERE id = 1")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "添加小鱼失败"})
		return
	}
	getTankStatus(c)
}

func addCrab(c *gin.Context) {
	_, err := db.Exec("UPDATE tank_status SET crab_count = crab_count + 1 WHERE id = 1")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "添加螃蟹失败"})
		return
	}
	getTankStatus(c)
}

func main() {
	initDB()
	defer db.Close()

	r := gin.Default()

	// CORS 配置
	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"*"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Accept"}
	r.Use(cors.New(config))

	// API 路由
	api := r.Group("/api")
	{
		api.GET("/status", getTankStatus)
		api.POST("/status", updateTankStatus)
		api.POST("/fish/add", addFish)
		api.POST("/crab/add", addCrab)
	}

	port := getEnv("PORT", "8080")
	log.Printf("服务器启动在端口 %s", port)
	r.Run(":" + port)
}
