import { Shield, TrendingUp, Clock, Zap } from "lucide-react"

export function SafetyProCopy() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shrink-0">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <span className="text-purple-600 font-bold text-lg">S</span>
          </div>
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Safety Pro</h3>
          <p className="text-gray-400 text-sm">Proteção avançada para suas operações</p>
        </div>
      </div>

      <p className="text-gray-300 text-sm leading-relaxed">
        O Safety Pro é uma camada de proteção estratégica desenvolvida para minimizar riscos em até 99% e otimizar suas
        operações. Com tecnologia avançada de análise de mercado, o sistema monitora suas operações em tempo real e
        aplica estratégias de proteção automática.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#0f1b2e] rounded-xl p-4 border border-purple-500/20">
          <Shield className="w-6 h-6 text-purple-400 mb-2" />
          <h4 className="font-semibold text-white text-sm">Proteção Máxima</h4>
          <p className="text-gray-400 text-xs mt-1">Minimiza riscos em até 99%</p>
        </div>

        <div className="bg-[#0f1b2e] rounded-xl p-4 border border-purple-500/20">
          <TrendingUp className="w-6 h-6 text-green-400 mb-2" />
          <h4 className="font-semibold text-white text-sm">Otimização</h4>
          <p className="text-gray-400 text-xs mt-1">Melhora seus resultados</p>
        </div>

        <div className="bg-[#0f1b2e] rounded-xl p-4 border border-purple-500/20">
          <Clock className="w-6 h-6 text-blue-400 mb-2" />
          <h4 className="font-semibold text-white text-sm">24/7 Ativo</h4>
          <p className="text-gray-400 text-xs mt-1">Monitoramento contínuo</p>
        </div>

        <div className="bg-[#0f1b2e] rounded-xl p-4 border border-purple-500/20">
          <Zap className="w-6 h-6 text-yellow-400 mb-2" />
          <h4 className="font-semibold text-white text-sm">Acesso Vitalício</h4>
          <p className="text-gray-400 text-xs mt-1">Pague uma vez, use sempre</p>
        </div>
      </div>
    </div>
  )
}
