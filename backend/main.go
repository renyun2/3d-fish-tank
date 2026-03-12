package main

import (
	"log"
	"os"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

type FishTankState struct {
	ID        uint `gorm:"primaryKey"`
	FishCount int  `json:"fishCount"`
	CrabCount int  `json:"crabCount"`
	UpdatedAt time.Time
}

var db *gorm.DB

func initDB() {
	dsn := os.Getenv("MYSQL_DSN")
	if dsn == "" {
		dsn = "root:rootpassword@tcp(mysql:3306)/fishtank?charset=utf8mb4&parseTime=True&loc=Local"
	}

	var err error
	for i := 0; i < 30; i++ {
		db, err = gorm.Open(mysql.Open(dsn), &gorm.Config{})
		if err == nil {
			break
		}
		log.Printf("等待MySQL连接... (%d/30)", i+1)
		time.Sleep(2 * time.Second)
	}

	if err != nil {
		log.Fatal("无法连接到MySQL:", err)
	}

	db.AutoMigrate(&FishTankState{})

	var state FishTankState
	result := db.First(&state)
	if result.Error == gorm.ErrRecordNotFound {
		db.Create(&FishTankState{
			FishCount: 8,
			CrabCount: 2,
			UpdatedAt: time.Now(),
		})
		log.Println("初始化鱼缸状态: 鱼=8, 螃蟹=2")
	}
}

func main() {
	initDB()

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	r.GET("/api/state", getState)
	r.POST("/api/fish", addFish)
	r.POST("/api/crab", addCrab)
	r.PUT("/api/state", updateState)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("后端服务启动在端口 %s", port)
	r.Run(":" + port)
}

func getState(c *gin.Context) {
	var state FishTankState
	if err := db.First(&state).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}
	c.JSON(200, gin.H{
		"fishCount": state.FishCount,
		"crabCount": state.CrabCount,
	})
}

func addFish(c *gin.Context) {
	var state FishTankState
	if err := db.First(&state).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	if state.FishCount >= 20 {
		c.JSON(400, gin.H{"error": "鱼的数量已达上限"})
		return
	}

	state.FishCount++
	state.UpdatedAt = time.Now()
	db.Save(&state)

	c.JSON(200, gin.H{
		"fishCount": state.FishCount,
		"crabCount": state.CrabCount,
	})
}

func addCrab(c *gin.Context) {
	var state FishTankState
	if err := db.First(&state).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	if state.CrabCount >= 3 {
		c.JSON(400, gin.H{"error": "螃蟹的数量已达上限"})
		return
	}

	state.CrabCount++
	state.UpdatedAt = time.Now()
	db.Save(&state)

	c.JSON(200, gin.H{
		"fishCount": state.FishCount,
		"crabCount": state.CrabCount,
	})
}

func updateState(c *gin.Context) {
	var req struct {
		FishCount int `json:"fishCount"`
		CrabCount int `json:"crabCount"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	var state FishTankState
	if err := db.First(&state).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	state.FishCount = req.FishCount
	state.CrabCount = req.CrabCount
	state.UpdatedAt = time.Now()
	db.Save(&state)

	c.JSON(200, gin.H{
		"fishCount": state.FishCount,
		"crabCount": state.CrabCount,
	})
}
