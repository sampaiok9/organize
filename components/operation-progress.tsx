"use client"

import { Check, RotateCcw, Flag } from "lucide-react"

interface OperationProgressProps {
  currentStep: "connection" | "execution" | "result"
}

export default function OperationProgress({ currentStep }: OperationProgressProps) {
  const steps = [
    {
      id: "connection",
      name: "Conexão",
      icon: Check,
      completed: currentStep === "execution" || currentStep === "result",
      active: currentStep === "connection",
    },
    {
      id: "execution",
      name: "Execução",
      icon: RotateCcw,
      completed: currentStep === "result",
      active: currentStep === "execution",
    },
    {
      id: "result",
      name: "Resultado",
      icon: Flag,
      completed: false,
      active: currentStep === "result",
    },
  ]

  return (
    <div className="flex items-center justify-center w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-8">
      <div className="flex items-center">
        {steps.map((step, index) => {
          const Icon = step.icon
          const isCompleted = step.completed
          const isActive = step.active
          const isFuture = !isCompleted && !isActive

          const nextStep = steps[index + 1]
          const shouldConnectingLineBePurple = nextStep && (nextStep.completed || nextStep.active)

          return (
            <div key={step.id} className="flex items-center">
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <div
                  className={`
                    relative w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all duration-300
                    ${
                      isCompleted
                        ? "bg-[#9B5EF7] shadow-lg shadow-purple-500/30"
                        : isActive
                          ? "bg-[#9B5EF7] shadow-lg shadow-purple-500/30 animate-pulse"
                          : "bg-[#9B5EF7]/30 border-2 border-[#9B5EF7]/50"
                    }
                  `}
                >
                  <Icon
                    className={`
                      w-5 h-5 sm:w-7 sm:h-7 transition-all duration-300
                      ${isCompleted || isActive ? "text-white" : "text-[#9B5EF7]/70"}
                      ${isActive && step.id === "execution" ? "animate-spin" : ""}
                    `}
                  />
                </div>

                {/* Step Label */}
                <span
                  className={`
                    mt-2 sm:mt-3 text-xs sm:text-sm font-medium transition-all duration-300 text-center
                    ${isCompleted || isActive ? "text-white" : "text-gray-400"}
                  `}
                >
                  {step.name}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`
                    w-16 sm:w-40 md:w-56 lg:w-72 xl:w-96 h-1 sm:h-2 mx-2 sm:mx-6 md:mx-8 lg:mx-10 transition-all duration-500 rounded-full
                    ${shouldConnectingLineBePurple ? "bg-[#9B5EF7]" : "bg-white"}
                  `}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
