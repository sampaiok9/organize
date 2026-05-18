// Simple Web Worker that acts as a heartbeat timer
// Workers don't get throttled when the browser tab is in background
// This ensures the bot continues polling at the correct interval

let intervalId = null

self.onmessage = function (event) {
  const { type, interval } = event.data

  if (type === "START") {
    if (intervalId !== null) {
      clearInterval(intervalId)
    }
    const ms = typeof interval === "number" && interval > 0 ? interval : 1000
    intervalId = setInterval(function () {
      self.postMessage({ type: "TICK", timestamp: Date.now() })
    }, ms)
    self.postMessage({ type: "STARTED" })
  }

  if (type === "STOP") {
    if (intervalId !== null) {
      clearInterval(intervalId)
      intervalId = null
    }
    self.postMessage({ type: "STOPPED" })
  }
}
