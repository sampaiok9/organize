import { type NextRequest, NextResponse } from "next/server"

interface CalcRequest {
  capital: number
  meta_ganho_dia: number
  meta_perda_dia: number
  asset: string
  stake_minimo: number
  payout: number
}

interface SequenceStep {
  step: number
  stake: number
  net_if_win: number
  lost_so_far: number
}

export async function POST(request: NextRequest) {
  try {
    const body: CalcRequest = await request.json()
    const { capital, meta_ganho_dia, meta_perda_dia, asset, stake_minimo, payout } = body

    // Validate inputs
    if (!capital || !meta_ganho_dia || !meta_perda_dia || !payout) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Configuration parameters
    const stopLossPct = 0.1 // 10% default
    const maxProtecoes = 3 // Maximum protections
    const fator = 2.0 // Default factor
    const minEntrada = 1.0 // Minimum entry from broker
    const stepEntrada = 0.01 // Allowed increment

    // Calculate absolute stop loss
    const stopLossAmt = capital * stopLossPct

    // Function to calculate sum of geometric series: 1 + fator + fator^2 + ... + fator^N
    const calculateSeriesSum = (factor: number, n: number): number => {
      if (factor === 1) return n + 1
      return (Math.pow(factor, n + 1) - 1) / (factor - 1)
    }

    // Find optimal number of protections (N)
    let optimalN = 0
    let entrada = 0

    for (let n = 0; n <= maxProtecoes; n++) {
      const seriesSum = calculateSeriesSum(fator, n)
      const testEntrada = stopLossAmt / seriesSum

      if (testEntrada >= minEntrada) {
        optimalN = n
        entrada = testEntrada
      }
    }

    // Sanitization
    // Round down to stepEntrada multiple (to not exceed risk)
    entrada = Math.floor(entrada / stepEntrada) * stepEntrada

    // Impose minimum
    entrada = Math.max(entrada, minEntrada)

    // Don't exceed capital
    entrada = Math.min(entrada, capital)

    // Verify if the final entrada still respects the risk with chosen N
    const finalSeriesSum = calculateSeriesSum(fator, optimalN)
    const totalRisk = entrada * finalSeriesSum

    let viability = "ok"
    let warningMessage = ""

    if (totalRisk > stopLossAmt) {
      // Try to reduce N until it fits
      for (let n = optimalN - 1; n >= 0; n--) {
        const testSeriesSum = calculateSeriesSum(fator, n)
        const testRisk = entrada * testSeriesSum
        if (testRisk <= stopLossAmt) {
          optimalN = n
          break
        }
      }

      // If even with N=0 it doesn't fit, show warning
      if (entrada * calculateSeriesSum(fator, 0) > stopLossAmt) {
        viability = "impossible"
        warningMessage = "Capital insuficiente para risco alvo; ajuste stop ou fator."
      }
    }

    // Build sequence based on proportional calculation
    const sequence: SequenceStep[] = []
    let currentStake = entrada
    let lost_so_far = 0

    for (let i = 0; i <= optimalN; i++) {
      const net_if_win = currentStake * payout - lost_so_far

      sequence.push({
        step: i + 1,
        stake: currentStake,
        net_if_win,
        lost_so_far,
      })

      lost_so_far += currentStake
      currentStake = entrada * Math.pow(fator, i + 1)
    }

    const N = sequence.length
    const pmax = sequence.reduce((sum, s) => sum + s.stake, 0)

    // Calculate expected values for different win probabilities
    const ev_range: Record<string, number> = {}
    const time_ranges: Record<string, number> = {}

    for (const p of [0.45, 0.5, 0.55]) {
      const prob_lose_round = Math.pow(1 - p, N)
      const L = entrada * payout // Target profit per round
      const ev = L * (1 - prob_lose_round) - pmax * prob_lose_round
      ev_range[`p${(p * 100).toString().padStart(3, "0")}`] = ev

      if (ev > 0) {
        const expected_steps =
          Array.from({ length: N }, (_, k) => (k + 1) * p * Math.pow(1 - p, k)).reduce((sum, val) => sum + val, 0) +
          N * Math.pow(1 - p, N)

        time_ranges[`p${(p * 100).toString().padStart(3, "0")}`] = (meta_ganho_dia / ev) * expected_steps
      }
    }

    // Generate messages
    const messages = []
    const capitalPercentage = ((entrada / capital) * 100).toFixed(1)

    messages.push(`Entrada calculada: $${entrada.toFixed(2)} (${capitalPercentage}% do capital).`)
    messages.push(`Proteções: ${optimalN} martingales com fator ${fator}x.`)
    messages.push(`Risco total: $${pmax.toFixed(2)} (${((pmax / capital) * 100).toFixed(1)}% do capital).`)

    if (warningMessage) {
      messages.push(warningMessage)
    }

    if (pmax > stopLossAmt * 0.8) {
      viability = "tight"
      messages.push("Estratégia apertada. Considere aumentar capital ou reduzir stop loss.")
    }

    return NextResponse.json({
      asset,
      payout,
      sequence,
      N,
      pmax,
      fator_equivalente: fator,
      viability,
      ev_range,
      time_gain_minutes_range: {
        min: Math.min(...Object.values(time_ranges).filter((t) => t > 0)),
        max: Math.max(...Object.values(time_ranges).filter((t) => t > 0)),
      },
      time_loss_minutes_worst: Math.ceil(meta_perda_dia / pmax) * N,
      messages,
      // Additional fields for the new UI
      entrada_proporcional: entrada,
      protecoes: optimalN,
      fator_martingale: fator,
      capital_percentage: Number.parseFloat(capitalPercentage),
      risk_percentage: Number.parseFloat(((pmax / capital) * 100).toFixed(1)),
    })
  } catch (error) {
    console.error("Calculation error:", error)
    return NextResponse.json({ error: "Calculation failed" }, { status: 500 })
  }
}
