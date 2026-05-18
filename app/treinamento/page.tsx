"use client"

import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function TreinamentoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/area-de-membros"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar para Área de Membros
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Page Title */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Centro de Treinamento</h1>
            <p className="text-xl text-slate-400">Aprenda a dominar as ferramentas da plataforma</p>
          </div>

          {/* Training Sections */}
          <div className="space-y-12">
            {/* Gerenciamento Section */}
            <section className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="relative aspect-[21/9] w-full">
                <Image src="/images/img-0962.png" alt="Gerenciamento" fill className="object-cover" priority />
              </div>
              <div className="p-8">
                <h2 className="text-2xl font-bold text-white mb-4">Gerenciamento Financeiro</h2>
                <p className="text-slate-400 mb-6">
                  Aprenda a gerenciar seu capital de forma eficiente, definindo metas de lucro e stop loss para proteger
                  seus investimentos.
                </p>
                <div className="space-y-3 text-slate-300">
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <p>Como definir metas de lucro diário</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <p>Configuração de stop loss automático</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <p>Estratégias de gerenciamento de risco</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Bot Automático Section */}
            <section className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="relative aspect-[21/9] w-full">
                <Image src="/images/img-0961.png" alt="Bot Automático" fill className="object-cover" />
              </div>
              <div className="p-8">
                <h2 className="text-2xl font-bold text-white mb-4">Bot Automático</h2>
                <p className="text-slate-400 mb-6">
                  Descubra como configurar e otimizar o bot de trading automático para maximizar seus resultados
                  enquanto você descansa.
                </p>
                <div className="space-y-3 text-slate-300">
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <p>Configuração inicial do bot</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <p>Escolha de estratégias de trading</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <p>Monitoramento e ajustes em tempo real</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Gerador de Sinais Section */}
            <section className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="relative aspect-[21/9] w-full">
                <Image src="/images/img-0960.png" alt="Gerador de Sinais" fill className="object-cover" />
              </div>
              <div className="p-8">
                <h2 className="text-2xl font-bold text-white mb-4">Gerador de Sinais</h2>
                <p className="text-slate-400 mb-6">
                  Entenda como interpretar e utilizar os sinais de trading para tomar decisões informadas no mercado.
                </p>
                <div className="space-y-3 text-slate-300">
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <p>Como interpretar sinais de compra e venda</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <p>Melhores horários para operar</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <p>Análise de probabilidade de acerto</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
