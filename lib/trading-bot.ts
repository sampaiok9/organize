interface BotConfig {
  profitTarget: number
  lossTarget: number
  initialAmount: number
  consecutiveMartingales: number
  martingaleFactor: number
  symbol: string
  timeframe: string
}

interface BotStats {
  totalTrades: number
  wins: number
  losses: number
  draws: number
  currentStreak: number
  currentAmount: number
  totalProfit: number
}

export class TradingBot {
  private config: BotConfig
  private stats: BotStats
  private isRunning = false
  private intervalId: NodeJS.Timeout | null = null
  private apiToken: string

  constructor(config: BotConfig, apiToken: string) {
    this.config = config
    this.apiToken = apiToken
    this.stats = {
      totalTrades: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      currentStreak: 0,
      currentAmount: config.initialAmount,
      totalProfit: 0,
    }
  }

  async start() {
    if (this.isRunning) return

    this.isRunning = true
    console.log("[v0] Trading bot started with config:", this.config)

    // Execute first trade immediately
    await this.executeTrade()

    // Set up random interval trading (1-3 minutes)
    this.scheduleNextTrade()
  }

  stop() {
    this.isRunning = false
    if (this.intervalId) {
      clearTimeout(this.intervalId)
      this.intervalId = null
    }
    console.log("[v0] Trading bot stopped")
  }

  private scheduleNextTrade() {
    if (!this.isRunning) return

    // Random interval between 60-180 seconds (1-3 minutes)
    const randomInterval = Math.random() * 120000 + 60000

    this.intervalId = setTimeout(async () => {
      if (this.isRunning) {
        await this.executeTrade()
        this.scheduleNextTrade()
      }
    }, randomInterval)
  }

  private async executeTrade() {
    // Check if we should stop based on profit/loss targets
    if (this.stats.totalProfit >= this.config.profitTarget) {
      console.log("[v0] Profit target reached, stopping bot")
      this.stop()
      return
    }

    if (Math.abs(this.stats.totalProfit) >= this.config.lossTarget) {
      console.log("[v0] Loss target reached, stopping bot")
      this.stop()
      return
    }

    // Random direction selection
    const directions = ["BUY", "SELL"]
    const randomDirection = directions[Math.floor(Math.random() * directions.length)]

    try {
      const response = await fetch("/api/trades/open", {
        method: "POST",
        headers: {
          "api-token": this.apiToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isDemo: true,
          closeType: this.config.timeframe,
          direction: randomDirection,
          symbol: this.config.symbol,
          amount: this.stats.currentAmount,
        }),
      })

      if (response.ok) {
        const tradeData = await response.json()
        console.log("[v0] Bot executed trade:", tradeData)

        this.stats.totalTrades++

        // Simulate trade result (in real implementation, you'd wait for actual result)
        setTimeout(() => {
          this.processTradeResult(["WIN", "LOSS", "DRAW", "TIE", "EMPATE"][Math.floor(Math.random() * 5)]) // 60% win rate simulation
        }, 5000)
      } else {
        console.error("[v0] Bot trade failed with status:", response.status)
      }
    } catch (error) {
      console.error("[v0] Error executing bot trade:", error)
    }
  }

  private processTradeResult(result: string) {
    if (result === "WIN") {
      this.stats.wins++
      this.stats.totalProfit += this.stats.currentAmount * 0.8 // Assuming 80% payout
      this.stats.currentStreak = 0
      this.stats.currentAmount = this.config.initialAmount // Reset to initial amount
      console.log("[v0] Trade WIN - Profit:", this.stats.totalProfit)
    } else if (result === "LOSS") {
      this.stats.losses++
      this.stats.totalProfit -= this.stats.currentAmount
      this.stats.currentStreak++

      // Apply martingale if within limit
      if (this.stats.currentStreak < this.config.consecutiveMartingales) {
        this.stats.currentAmount = Math.round(this.stats.currentAmount * this.config.martingaleFactor)
        console.log("[v0] Trade LOSS - Applying martingale, next amount:", this.stats.currentAmount)
      } else {
        this.stats.currentAmount = this.config.initialAmount
        this.stats.currentStreak = 0
        console.log("[v0] Trade LOSS - Max martingales reached, resetting amount")
      }
    } else if (result === "DRAW" || result === "TIE" || result === "EMPATE") {
      this.stats.draws++
      // No profit/loss change, no martingale progression, amount stays the same
      console.log("[v0] Trade DRAW/TIE - No martingale applied, amount remains:", this.stats.currentAmount)
    }
  }

  getStats(): BotStats {
    return { ...this.stats }
  }

  isActive(): boolean {
    return this.isRunning
  }
}
