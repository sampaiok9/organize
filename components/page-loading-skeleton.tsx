export default function PageLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#000814] via-[#001d3d] to-[#003566]">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="w-full max-w-md">
          {/* Logo com animação */}
          <div className="mb-12 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full blur-xl opacity-50 animate-pulse" />
              <img
                src="/logo-apollo.png"
                alt="Apollo"
                className="h-20 w-20 object-contain relative"
              />
            </div>
          </div>

          {/* Card de carregamento */}
          <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-2xl p-8 space-y-6">
            {/* Título */}
            <div className="h-4 bg-gradient-to-r from-white/20 to-white/5 rounded-full animate-pulse" />

            {/* Skeleton lines */}
            <div className="space-y-3">
              <div className="h-3 bg-gradient-to-r from-white/15 to-white/5 rounded-full animate-pulse" />
              <div className="h-3 bg-gradient-to-r from-white/15 to-white/5 rounded-full animate-pulse w-5/6" />
              <div className="h-3 bg-gradient-to-r from-white/15 to-white/5 rounded-full animate-pulse w-4/6" />
            </div>

            {/* Loading bar */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full animate-pulse" />
                <div className="absolute inset-y-0 left-1/3 w-1/4 bg-gradient-to-r from-blue-500 to-cyan-500 animate-pulse" 
                     style={{ animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) 0.5s infinite' }} />
              </div>
              <p className="text-center text-sm text-white/50 mt-4 font-medium">Carregando...</p>
            </div>

            {/* Dots animados */}
            <div className="flex justify-center gap-2 mt-6">
              <div className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0.1s' }} />
              <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
            </div>
          </div>

          {/* Texto de status */}
          <div className="mt-8 text-center">
            <p className="text-white/40 text-xs tracking-wider uppercase">
              Preparando sua experiência
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
