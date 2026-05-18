"use client"

import { useState } from "react"
import { Check, X, ChevronDown, TrendingUp, Shield, Zap, Users, BarChart3, ArrowRight, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function CopyTraderPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#1a1f3a] to-[#0a1628] text-white">
      {/* Header */}
      <header className="border-b border-purple-500/20 bg-[#0f1b2e]/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1 md:gap-2 text-gray-300 hover:text-white transition-colors duration-200 group"
          >
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-purple-600/20 flex items-center justify-center group-hover:bg-purple-600/30 transition-all duration-200">
              <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
            </div>
            <span className="text-sm md:text-base font-semibold">Voltar ao Início</span>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-full px-6 py-2 mb-8">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-400 text-sm font-semibold">ASSERTIVIDADE DE 93% A 97%</span>
          </div>

          <h1 className="font-bold mb-6 text-balance leading-tight text-center text-2xl md:text-5xl">
            LUCRE AUTOMATICAMENTE COM A INTELIGÊNCIA DO{" "}
            <span className="bg-gradient-to-r from-purple-400 via-purple-600 to-cyan-400 bg-clip-text text-transparent">
              COPYTRADER
            </span>{" "}
            ⚡
          </h1>

          <p className="text-gray-300 mb-8 max-w-3xl mx-auto text-balance text-lg md:text-xl">
            Copie as operações da conta principal do app Apollo e alcance resultados extraordinários sem precisar ser
            um especialista e 100% automático.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <div className="flex items-center gap-2 text-green-400">
              <Check className="w-5 h-5" />
              <span className="font-semibold">Sem experiência necessária</span>
            </div>
            <div className="flex items-center gap-2 text-green-400">
              <Check className="w-5 h-5" />
              <span className="font-semibold">Resultados em 24h</span>
            </div>
            <div className="flex items-center gap-2 text-green-400">
              <Check className="w-5 h-5" />
              <span className="font-semibold">Garantia de 30 dias</span>
            </div>
          </div>

          <Button
            className="bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white px-12 py-6 text-xl font-bold rounded-full shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/70 transition-all duration-300 hover:scale-105"
            asChild
          >
            <a href="#escolha-acesso">
              ATIVAR AGORA
              <ArrowRight className="ml-2 w-6 h-6" />
            </a>
          </Button>

          <p className="text-sm text-gray-400 mt-4">Apenas R$ 497 • Acesso imediato</p>
        </div>
      </section>

      {/* Escolha Sua Forma de Acesso */}
      <section id="escolha-acesso" className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Escolha Sua Forma de Acesso</h2>
          <p className="text-lg md:text-xl text-gray-300">Duas opções para você começar a lucrar hoje</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Option 1: Free Access with $200 balance */}
          <div className="bg-gradient-to-br from-green-900/40 to-slate-900/40 backdrop-blur-sm border-2 border-green-500/30 rounded-3xl p-8 hover:border-green-500/50 transition-all duration-300 hover:scale-105 relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 right-0 bg-green-500 text-white px-4 py-1 rounded-bl-2xl font-bold text-sm">
              GRÁTIS
            </div>

            <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-500/30 transition-all duration-300">
              <Check className="w-8 h-8 text-green-400" />
            </div>

            <h3 className="text-2xl font-bold mb-4 text-white">Acesso Gratuito</h3>

            <p className="text-gray-300 mb-6 leading-relaxed">
              Tenha 200 dólares de banca na Legacy Broker para acesso gratuito.
            </p>

            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-2 text-green-400">
                <Check className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">Sem custo de assinatura</span>
              </div>
              <div className="flex items-center gap-2 text-green-400">
                <Check className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">Requer saldo mínimo de $200</span>
              </div>
              <div className="flex items-center gap-2 text-green-400">
                <Check className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">Acesso completo ao CopyTrader</span>
              </div>
            </div>

            <Button
              className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transition-all duration-300"
              asChild
            >
              <a href="https://t.me/axecashsuporte" target="_blank" rel="noopener noreferrer">
                SOLICITAR ACESSO GRATUITO
                <ArrowRight className="ml-2 w-5 h-5" />
              </a>
            </Button>
          </div>

          {/* Option 2: Lifetime Plan R$497 */}
          <div className="bg-gradient-to-br from-purple-900/60 to-slate-900/60 backdrop-blur-sm border-2 border-purple-500/40 rounded-3xl p-8 hover:border-purple-500/60 transition-all duration-300 hover:scale-105 relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 right-0 bg-purple-500 text-white px-4 py-1 rounded-bl-2xl font-bold text-sm">
              POPULAR
            </div>

            <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-purple-500/30 transition-all duration-300">
              <Zap className="w-8 h-8 text-purple-400" />
            </div>

            <h3 className="text-2xl font-bold mb-4 text-white">Plano Vitalício</h3>

            <p className="text-gray-300 mb-6 leading-relaxed">
              Quero ativar minha assinatura comprando o plano vitalício de R$497,00.
            </p>

            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-2 text-purple-400">
                <Check className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">Pagamento único de R$ 497</span>
              </div>
              <div className="flex items-center gap-2 text-purple-400">
                <Check className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">Acesso vitalício sem mensalidades</span>
              </div>
              <div className="flex items-center gap-2 text-purple-400">
                <Check className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">Garantia de 30 dias</span>
              </div>
            </div>

            <Button
              className="w-full bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white font-bold py-4 rounded-xl shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-300"
              asChild
            >
              <a href="https://pay.kirvano.com/bb40764a-a980-4667-be93-b4e0e6c344d3" target="_blank" rel="noopener noreferrer">
                ATIVAR PLANO VITALÍCIO
                <ArrowRight className="ml-2 w-5 h-5" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Como Funciona */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Como Funciona</h2>
          <p className="text-xl text-gray-300">3 passos simples para começar a lucrar</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 text-center hover:border-purple-500/40 transition-all duration-300 hover:scale-105">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-purple-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/50">
              <span className="text-3xl font-bold">1</span>
            </div>
            <h3 className="text-2xl font-bold mb-4">Ative sua Conta</h3>
            <p className="text-gray-300">
              Faça seu cadastro e ative o CopyTrader em menos de 2 minutos. Processo 100% online e seguro.
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 text-center hover:border-purple-500/40 transition-all duration-300 hover:scale-105">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-purple-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/50">
              <span className="text-3xl font-bold">2</span>
            </div>
            <h3 className="text-2xl font-bold mb-4">Ative seu Copy</h3>
            <p className="text-gray-300">
              Selecione copy trader Apollo e deixe o sistema copiar automaticamente suas operações.
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-purple-500/20 rounded-3xl p-8 text-center hover:border-purple-500/40 transition-all duration-300 hover:scale-105">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-purple-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/50">
              <span className="text-3xl font-bold">3</span>
            </div>
            <h3 className="text-2xl font-bold mb-4">Lucre Automaticamente</h3>
            <p className="text-gray-300">
              Acompanhe seus lucros crescendo em tempo real enquanto o sistema trabalha por você 24/7.
            </p>
          </div>
        </div>
      </section>

      {/* Resultados Reais */}
      <section className="container mx-auto px-4 py-20 bg-gradient-to-r from-purple-900/20 to-transparent">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Resultados Reais</h2>
          <p className="text-xl text-gray-300">Veja o que nossos usuários estão conquistando</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="bg-[#1a2332] border border-purple-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <img
                src="/images/design-mode/Imagem%20do%20WhatsApp%20de%202025-10-08%20%C3%A0%28s%29%2011.01.44_2e15c2f5.jpg"
                alt="User"
                className="w-16 h-16 rounded-full"
              />
              <div>
                <h4 className="font-bold text-lg">Carlos Silva</h4>
                <p className="text-sm text-gray-400">Trader há 2 meses</p>
              </div>
            </div>
            <p className="text-gray-300 mb-4">
              "Em apenas 30 dias consegui um retorno de 47% sobre meu investimento. O CopyTrader mudou minha vida
              financeira!"
            </p>
            <div className="flex items-center gap-2 text-green-400 font-bold">
              <TrendingUp className="w-5 h-5" />
              <span>+$12.847 em lucros</span>
            </div>
          </div>

          <div className="bg-[#1a2332] border border-purple-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <img src="/images/design-mode/000124.jpg" alt="User" className="w-16 h-16 rounded-full" />
              <div>
                <h4 className="font-bold text-lg">Ana Rodrigues</h4>
                <p className="text-sm text-gray-400">Trader há 3 meses</p>
              </div>
            </div>
            <p className="text-gray-300 mb-4">
              "Nunca tinha operado antes e já estou tendo resultados incríveis. O sistema é muito fácil de usar!"
            </p>
            <div className="flex items-center gap-2 text-green-400 font-bold">
              <TrendingUp className="w-5 h-5" />
              <span>+$8.923 em lucros</span>
            </div>
          </div>

          <div className="bg-[#1a2332] border border-purple-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-4 mb-4">
              <img
                src="/images/design-mode/d5b863586ea38afc43920e0881.jpg"
                alt="User"
                className="w-16 h-16 rounded-full"
              />
              <div>
                <h4 className="font-bold text-lg">Pedro Santos</h4>
                <p className="text-sm text-gray-400">Trader há 1 mês</p>
              </div>
            </div>
            <p className="text-gray-300 mb-4">
              "Impressionante! Comecei com pouco e já estou vendo resultados consistentes todos os dias."
            </p>
            <div className="flex items-center gap-2 text-green-400 font-bold">
              <TrendingUp className="w-5 h-5" />
              <span>+$5.634 em lucros</span>
            </div>
          </div>
        </div>
      </section>

      {/* O Que Você Recebe */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">O Que Você Recebe</h2>
          <p className="text-xl text-gray-300">Tudo que você precisa para ter sucesso</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 transition-all duration-300">
            <div className="w-14 h-14 bg-purple-600/20 rounded-xl flex items-center justify-center mb-4">
              <Zap className="w-7 h-7 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-3">Cópia Automática</h3>
            <p className="text-gray-300">
              Sistema inteligente que replica automaticamente as operações dos melhores traders em tempo real.
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 transition-all duration-300">
            <div className="w-14 h-14 bg-purple-600/20 rounded-xl flex items-center justify-center mb-4">
              <BarChart3 className="w-7 h-7 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-3">Dashboard Completo</h3>
            <p className="text-gray-300">
              Acompanhe todos os seus resultados, lucros e estatísticas em um painel intuitivo e fácil de usar.
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 transition-all duration-300">
            <div className="w-14 h-14 bg-purple-600/20 rounded-xl flex items-center justify-center mb-4">
              <Shield className="w-7 h-7 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-3">Gerenciamento de Risco</h3>
            <p className="text-gray-300">
              Controle total sobre stop loss, take profit e tamanho das operações para proteger seu capital.
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 transition-all duration-300">
            <div className="w-14 h-14 bg-purple-600/20 rounded-xl flex items-center justify-center mb-4">
              <Users className="w-7 h-7 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-3">Acesso aos Top Traders</h3>
            <p className="text-gray-300">
              Escolha entre dezenas de traders verificados com histórico comprovado de sucesso no mercado.
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 transition-all duration-300">
            <div className="w-14 h-14 bg-purple-600/20 rounded-xl flex items-center justify-center mb-4">
              <TrendingUp className="w-7 h-7 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-3">Relatórios Detalhados</h3>
            <p className="text-gray-300">
              Receba relatórios completos de performance com análises e insights para otimizar seus resultados.
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 transition-all duration-300">
            <div className="w-14 h-14 bg-purple-600/20 rounded-xl flex items-center justify-center mb-4">
              <Check className="w-7 h-7 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-3">Suporte Prioritário</h3>
            <p className="text-gray-300">
              Equipe especializada disponível para te ajudar sempre que precisar via chat, email ou WhatsApp.
            </p>
          </div>
        </div>
      </section>

      {/* Comparativo */}
      <section className="container mx-auto px-4 py-20 bg-gradient-to-r from-transparent via-purple-900/20 to-transparent text-xs">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">CopyTrader vs Concorrentes</h2>
          <p className="text-xl text-gray-300">Veja por que somos a melhor escolha</p>
        </div>

        <div className="max-w-4xl mx-auto overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-purple-500/20">
                <th className="text-left p-4 text-lg font-bold">Recurso</th>
                <th className="text-center p-4 text-lg font-bold text-purple-400">CopyTrader</th>
                <th className="text-center p-4 text-lg font-bold text-gray-400">Outros</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-purple-500/10">
                <td className="p-4">Assertividade 93-97%</td>
                <td className="text-center p-4">
                  <Check className="w-6 h-6 text-green-400 mx-auto" />
                </td>
                <td className="text-center p-4">
                  <X className="w-6 h-6 text-red-400 mx-auto" />
                </td>
              </tr>
              <tr className="border-b border-purple-500/10">
                <td className="p-4">Cópia em Tempo Real</td>
                <td className="text-center p-4">
                  <Check className="w-6 h-6 text-green-400 mx-auto" />
                </td>
                <td className="text-center p-4">
                  <X className="w-6 h-6 text-red-400 mx-auto" />
                </td>
              </tr>
              <tr className="border-b border-purple-500/10">
                <td className="p-4">Gerenciamento de Risco Avançado</td>
                <td className="text-center p-4">
                  <Check className="w-6 h-6 text-green-400 mx-auto" />
                </td>
                <td className="text-center p-4">
                  <X className="w-6 h-6 text-red-400 mx-auto" />
                </td>
              </tr>
              <tr className="border-b border-purple-500/10">
                <td className="p-4">Suporte 24/7</td>
                <td className="text-center p-4">
                  <Check className="w-6 h-6 text-green-400 mx-auto" />
                </td>
                <td className="text-center p-4">
                  <X className="w-6 h-6 text-red-400 mx-auto" />
                </td>
              </tr>
              <tr className="border-b border-purple-500/10">
                <td className="p-4">Garantia de 30 Dias</td>
                <td className="text-center p-4">
                  <Check className="w-6 h-6 text-green-400 mx-auto" />
                </td>
                <td className="text-center p-4">
                  <X className="w-6 h-6 text-red-400 mx-auto" />
                </td>
              </tr>
              <tr>
                <td className="p-4 font-bold">Preço</td>
                <td className="text-center p-4 font-bold text-purple-400">R$ 497</td>
                <td className="text-center p-4 font-bold text-gray-400">R$ 997+</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Perguntas Frequentes</h2>
          <p className="text-xl text-gray-300">Tire suas dúvidas sobre o CopyTrader</p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {[
            {
              question: "Preciso ter experiência em trading?",
              answer:
                "Não! O CopyTrader foi desenvolvido justamente para quem não tem experiência. O sistema copia automaticamente as operações dos melhores traders, então você não precisa saber nada sobre análise técnica ou mercado financeiro.",
            },
            {
              question: "Quanto tempo leva para ver resultados?",
              answer:
                "Muitos usuários começam a ver resultados nas primeiras 24-48 horas após ativar o CopyTrader. No entanto, recomendamos manter o sistema ativo por pelo menos 30 dias para obter resultados mais consistentes.",
            },
            {
              question: "Qual o valor mínimo para começar?",
              answer:
                "Recomendamos começar com pelo menos R$ 500 na sua conta de trading para ter uma margem de segurança adequada. Quanto maior o capital inicial, maiores serão os lucros potenciais.",
            },
            {
              question: "O CopyTrader funciona 24 horas?",
              answer:
                "Sim! O sistema opera automaticamente 24/7, copiando as operações dos traders selecionados em tempo real, mesmo enquanto você dorme ou está fazendo outras atividades.",
            },
            {
              question: "Como funciona a garantia de 30 dias?",
              answer:
                "Se por qualquer motivo você não ficar satisfeito com o CopyTrader nos primeiros 30 dias, basta solicitar o reembolso e devolvemos 100% do seu investimento, sem perguntas e sem burocracia.",
            },
            {
              question: "Posso cancelar a qualquer momento?",
              answer:
                "Sim, você tem total liberdade para pausar ou cancelar o CopyTrader quando quiser. Não há contratos de fidelidade ou taxas de cancelamento.",
            },
          ].map((faq, index) => (
            <div
              key={index}
              className="bg-[#1a2332] border border-purple-500/20 rounded-2xl overflow-hidden hover:border-purple-500/40 transition-all duration-300"
            >
              <button
                onClick={() => toggleFaq(index)}
                className="w-full p-6 text-left flex items-center justify-between"
              >
                <h3 className="text-lg font-bold pr-4">{faq.question}</h3>
                <ChevronDown
                  className={`w-6 h-6 text-purple-400 transition-transform duration-300 flex-shrink-0 ${
                    openFaq === index ? "rotate-180" : ""
                  }`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${openFaq === index ? "max-h-96" : "max-h-0"}`}
              >
                <p className="px-6 pb-6 text-gray-300">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-purple-900/40 via-purple-800/40 to-purple-900/40 backdrop-blur-sm border border-purple-500/40 rounded-3xl p-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Pronto para Transformar Seus Resultados?</h2>
          <p className="text-xl text-gray-300 mb-8">
            Junte-se a centenas de traders que já estão lucrando com o CopyTrader
          </p>
          <Button
            className="bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white px-12 py-6 text-xl font-bold rounded-full shadow-2xl shadow-purple-500/50 hover:shadow-purple-500/70 transition-all duration-300 hover:scale-105"
            asChild
          >
            <a href="#escolha-acesso">
              ATIVAR AGORA
              <ArrowRight className="ml-2 w-6 h-6" />
            </a>
          </Button>
          <p className="text-sm text-gray-400 mt-4">Garantia de 30 dias • Suporte 24/7 • Acesso imediato</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-purple-500/20 bg-[#0f1b2e]/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img src="/logo-apollo.png" alt="Apollo" className="h-8 w-auto object-contain" />
              <span className="text-sm text-gray-400">© 2025 Legacy Broker. Todos os direitos reservados.</span>
            </div>
            <div className="flex gap-6 text-sm text-gray-400">
              <Link href="/termos" className="hover:text-purple-400 transition-colors">
                Termos de Uso
              </Link>
              <Link href="/privacidade" className="hover:text-purple-400 transition-colors">
                Política de Privacidade
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
