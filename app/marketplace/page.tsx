"use client"
import { useState, useEffect } from "react"
import { X, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

type ProductKey = "safetyPro" | "channelpro"

export default function MarketplacePage() {
  const [open, setOpen] = useState<null | ProductKey>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const products: Array<{
    key: ProductKey
    title: string
    subtitle: string
    description?: string
    price?: string
    image?: string
    badge?: string
    payUrl?: string
    gradientFrom: string
    gradientTo: string
    iconLetter?: string
    status?: string
    popular?: boolean
    features?: string[]
  }> = [
    {
      key: "safetyPro",
      title: "Safety Pro",
      subtitle: "Camada de proteção estratégica para minimizar riscos em até 99% e otimizar suas operações",
      price: "12x de R$14,70 ou R$147 à vista (vitalício)",
      image: "/images/safety-pro-logo.jpg",
      badge: "Recomendado",
      payUrl: "https://pay.kirvano.com/bb40764a-a980-4667-be93-b4e0e6c344d3",
      gradientFrom: "purple-600",
      gradientTo: "blue-600",
      iconLetter: "S",
    },
    {
      key: "channelpro",
      title: "Copy Trader de Forex",
      subtitle: "Copie automaticamente as operações da conta principal do app Apollo",
      description: "Sistema de copy trading avançado com múltiplos traders profissionais",
      price: "Plano conforme oferta",
      badge: "Novo",
      payUrl: "https://pay.kirvano.com/bb40764a-a980-4667-be93-b4e0e6c344d3",
      iconLetter: "C",
      gradientFrom: "cyan-600",
      gradientTo: "blue-600",
    },
  ]

  const ProductCard = (p: (typeof products)[number]) => (
    <div
      key={p.key}
      onClick={() => setOpen(p.key)}
      className={`bg-gradient-to-r from-${p.gradientFrom}/20 to-${p.gradientTo}/20 border border-${p.gradientFrom}/30 rounded-2xl p-6 cursor-pointer hover:from-${p.gradientFrom}/30 hover:to-${p.gradientTo}/30 transition-all duration-300 group`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`w-16 h-16 bg-gradient-to-br from-${p.gradientFrom} to-${p.gradientTo} rounded-2xl flex items-center justify-center shrink-0 p-3`}
        >
          <div className="w-full h-full bg-white rounded-xl flex items-center justify-center overflow-hidden">
            {p.iconLetter ? (
              <span className={`text-${p.gradientFrom} font-bold text-2xl`}>{p.iconLetter}</span>
            ) : (
              <img src={p.image || "/placeholder.svg"} alt={p.title} className="w-full h-full object-contain p-1" />
            )}
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-xl font-bold text-white">{p.title}</h3>
            {p.badge && (
              <span
                className={`text-xs bg-${p.gradientFrom}/20 text-${p.gradientFrom.replace("-600", "-300")} px-2 py-1 rounded-full border border-${p.gradientFrom}/50 ${p.badge === "Recomendado" ? "animate-pulse" : ""}`}
              >
                {p.badge}
              </span>
            )}
            {p.status && (
              <span
                className={`text-xs bg-${p.gradientFrom}/20 text-${p.gradientFrom.replace("-600", "-300")} px-2 py-1 rounded-full border border-${p.gradientFrom}/50`}
              >
                {p.status}
              </span>
            )}
          </div>
          
          {p.description && <p className="text-gray-300 text-sm leading-relaxed">{p.description}</p>}
          <p
            className={`text-${p.gradientFrom.replace("-600", "-400")} text-xs mt-2 font-medium group-hover:text-${p.gradientFrom.replace("-600", "-300")} transition-colors`}
          >
            Clique para saber mais →
          </p>
        </div>
      </div>
    </div>
  )

  const Modal = ({ which }: { which: ProductKey }) => {
    const close = () => setOpen(null)
    const p = products.find((x) => x.key === which)!
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
        <div className="absolute inset-0 bg-black/60" onClick={close} />
        <div className="relative z-10 w-full max-w-sm sm:max-w-2xl lg:max-w-3xl rounded-2xl border border-[#283046] bg-[#0b1426] text-white shadow-2xl max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4 border-b border-[#283046] shrink-0">
            <h2 className="text-lg sm:text-xl font-semibold">{p.title}</h2>
            <button aria-label="Fechar" onClick={close} className="p-2 rounded-lg hover:bg-white/5">
              <X className="w-5 h-5 text-gray-300" />
            </button>
          </div>

          <div className="p-4 sm:p-5 space-y-4 sm:space-y-6 overflow-y-auto flex-1">
            {which === "safetyPro" ? <SafetyProCopy /> : <ChannelProCopy />}

            {p.payUrl && (
              <div className="pt-2">
                <a
                  href={p.payUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-full gap-2 rounded-xl px-4 sm:px-5 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transition-colors font-semibold text-sm sm:text-base"
                >
                  💳 Ativar {p.title}{" "}
                  <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    {""}
                  </span>
                </a>
              </div>
            )}

            {which === "safetyPro" && (
              <div className="rounded-xl border border-[#2a2f44] bg-[#0f1b2e] p-3 sm:p-4">
                <h4 className="font-semibold mb-2 text-sm sm:text-base">O que você recebe</h4>
                <ul className="list-disc pl-4 sm:pl-5 space-y-1 text-sm sm:text-base">
                  <li>Acesso vitalício ao módulo Safety Pro.</li>
                  <li>Atualizações de melhoria contínua.</li>
                  <li>Guias de configuração e melhores práticas de gestão.</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#0a1628] text-white">
      <header className="px-4 sm:px-5 py-4 sm:py-6 border-b border-[#1c2540] bg-[#0b1426]/80 backdrop-blur">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/">
              <Button
                variant="outline"
                className="bg-transparent border border-white/20 text-white hover:bg-white hover:text-black px-6 py-2 rounded-xl flex items-center gap-2 text-sm transition-all duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao Início
              </Button>
            </Link>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold">Marketplace</h1>
          <p className="text-sm text-gray-300 mt-1 leading-relaxed">
            Aumente o potencial da sua Plataforma Híbrida com ferramentas complementares.
          </p>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-4 sm:px-5 py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 sm:gap-6">{products.map(ProductCard)}</div>
      </section>

      {open && <Modal which={open} />}
    </main>
  )
}

function SafetyProCopy() {
  return (
    <div className="space-y-3 sm:space-y-4 text-gray-100">
      <h3 className="text-lg sm:text-xl font-bold">Safety Pro — Proteção inteligente para suas operações</h3>

      <p className="text-sm sm:text-base text-gray-200 leading-relaxed">
        O <strong>Safety Pro</strong> é uma camada de proteção estratégica desenvolvida pela APOLLO para minimizar
        riscos em até 99% e otimizar a execução das entradas dentro da plataforma.
      </p>

      <ul className="list-disc pl-4 sm:pl-5 space-y-2 text-sm sm:text-base">
        <li>
          <strong>Blindagem operacional:</strong> monitora condições do mercado e evita entradas em cenários
          desfavoráveis.
        </li>
        <li>
          <strong>Roteamento inteligente:</strong> pode direcionar primeiro para ambiente de simulação quando o contexto
          estiver volátil e retornar ao real quando houver maior convicção.
        </li>
        <li>
          <strong>Foco em consistência:</strong> prioriza momentos de maior qualidade de sinal, ajudando a suavizar a
          curva de resultados ao longo do tempo.
        </li>
      </ul>

      <div className="rounded-xl border border-[#2a2f44] bg-[#0f1b2e] p-3 sm:p-4">
        <h4 className="font-semibold mb-2 text-sm sm:text-base">Como isso te ajuda na prática?</h4>
        <ul className="list-disc pl-4 sm:pl-5 space-y-1 text-gray-200 text-sm sm:text-base">
          <li>Evita operar em movimentos claramente contra a direção do seu setup.</li>
          <li>Reduz ruídos em horários/condições mais voláteis.</li>
          <li>Auxilia a manter disciplina e gestão de risco.</li>
        </ul>
      </div>

      <div className="rounded-xl border border-[#2a2f44] bg-[#0f1b2e] p-3 sm:p-4">
        <h4 className="font-semibold mb-2 text-sm sm:text-base">Preço especial</h4>
        <p className="text-sm sm:text-base">
          <strong>12x de R$4,70 ou R$47 à vista.</strong> Acesso vitalício.
        </p>
      </div>
    </div>
  )
}

function ChannelProCopy() {
  return (
    <div className="space-y-3 sm:space-y-4 text-gray-100">
      <h3 className="text-lg sm:text-xl font-bold">
        Copy Trader de Forex — Copy trading avançado com múltiplos traders profissionais
      </h3>

      <p className="text-sm sm:text-base text-gray-200 leading-relaxed">
        Conecte a conta principal do App Apollo e replique automaticamente as mesmas entradas publicadas no nosso canal
        oficial. Simples, seguro e automático — você recebe exatamente os mesmos resultados dos sinais oficiais.
      </p>

      <div className="rounded-xl border border-[#2a2f44] bg-[#0f1b2e] p-3 sm:p-4">
        <h4 className="font-semibold mb-2 text-sm sm:text-base">Como funciona</h4>
        <ul className="list-disc pl-4 sm:pl-5 space-y-1 text-sm sm:text-base">
          <li>Você faz a conexão inicial com seu token — leva poucos minutos.</li>
          <li>
            Após conectado, a execução acontece em <strong>nuvem</strong>, sem precisar deixar app/PC abertos.
          </li>
          <li>Controle de alocação: você define limites e pode pausar quando quiser.</li>
        </ul>
      </div>

      <ul className="list-disc pl-4 sm:pl-5 space-y-2 text-sm sm:text-base">
        <li>
          <strong>Nenhuma análise manual:</strong> a ideia é simplificar a rotina, replicando entradas automaticamente.
        </li>
        <li>
          <strong>Proporcional ao seu capital:</strong> a exposição é ajustada ao que você definiu como confortável.
        </li>
        <li>
          <strong>Transparência e controle:</strong> acompanhe operações, pausa/retome quando desejar.
        </li>
      </ul>

      <div className="rounded-xl border border-[#2a2f44] bg-[#0f1b2e] p-3 sm:p-4">
        <h4 className="font-semibold mb-2 text-sm sm:text-base">Boas práticas</h4>
        <ul className="list-disc pl-4 sm:pl-5 space-y-1 text-gray-200 text-sm sm:text-base">
          <li>Defina limites de risco (perda diária/por operação) antes de começar.</li>
          <li>Evite aumentar exposição após sequência de perdas.</li>
          <li>Reavalie periodicamente sua alocação conforme objetivos.</li>
        </ul>
      </div>

      <p className="text-xs text-gray-400">
        Aviso: Copy trading não garante resultados. Toda operação envolve risco. Resultados podem variar e perdas são
        possíveis. Utilize gestão e cautela.
      </p>
    </div>
  )
}
