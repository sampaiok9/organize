"use client"
\
import { useState } from "react"
\
IMPLEMENTAR LIMITE DE 5 OPERAÇÕES NA PÁGINA /BOTS DA PLATAFORMA PANDA BROKER:
FLUXO EXATO:
1. Cliente entra na plataforma ✅ (já funciona)
2. Cliente coloca token ✅ (já funciona) 
3. Cliente vai para /bots ✅ (já funciona)
4. Cliente inicia bot ✅ (já funciona)
5. Bot executa EXATAMENTE 5 operações
6. Bot PARA automaticamente
7. Popup animado abre
8. Botão direciona para checkout
CÓDIGO A IMPLEMENTAR:
\`\`\`typescript
// Na página /bots - adicionar contador de operações
const [operationsCount, setOperationsCount] = useState(0)
const [showUpgradePopup, setShowUpgradePopup] = useState(false)
const OPERATIONS_LIMIT = 5
// Modificar a lógica de trading existente
const executeTrade = async () => {
  // ... código de trade existente ...

  // Após cada trade bem-sucedido
  const newCount = operationsCount + 1
  setOperationsCount(newCount)

  if (newCount >= OPERATIONS_LIMIT) {
    setBotRunning(false) // Parar bot
    setShowUpgradePopup(true) // Abrir popup
  }
}
// Popup animado
const UpgradePopup = () => (
  <motion.div
    className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
  >
    <motion.div
      className="bg-gradient-to-br from-purple-600 via-pink-600 to-red-500 rounded-3xl p-8 max-w-md mx-4 text-center text-white shadow-2xl"
      initial={{ scale: 0.3, opacity: 0, rotateY: 180 }}
      animate={{ scale: 1, opacity: 1, rotateY: 0 }}
      transition={{ type: "spring", duration: 0.8 }}
    >
      <motion.div
        className="text-7xl mb-4"
        animate={{
          rotate: [0, 10, -10, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 1.5,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "reverse",
        }}
      >
        🔥
      </motion.div>

      <motion.h2
        className="text-3xl font-bold mb-4"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        VERSÃO TESTE FINALIZADA!
      </motion.h2>

      <motion.p
        className="text-lg mb-6 opacity-90"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        Você completou 5 operações. Libere a licença completa!
      </motion.p>

      <motion.button
        onClick={() => window.open("/checkout", "_blank")}
        className="w-full bg-white text-purple-600 py-4 px-6 rounded-2xl font-bold text-xl hover:bg-gray-100 transition-all shadow-lg border-2 border-white"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        🚀 LIBERAR LICENÇA COMPLETA
      </motion.button>
    </motion.div>
  </motion.div>
)
// Renderizar popup condicionalmente
{
  showUpgradePopup && <UpgradePopup />
}
INTEGRAÇÃO
COM
CÓDIGO
EXISTENTE:
\
Manter todo o fluxo atual de login/token
Manter conexão com MyBroker API
Apenas adicionar contador de 5 operações
Apenas adicionar popup após 5 trades
VERIFICAÇÕES OBRIGATÓRIAS:

Contador incrementa a cada trade executado
Bot para automaticamente na 5ª operação
Popup abre imediatamente após parar
Botão redireciona para /checkout
Design responsivo e atrativo
NÃO REMOVER/ALTERAR:

Sistema de token existente
Integração MyBroker API
Dashboard principal
Outras páginas da plataforma
IMPLEMENTAR EXATAMENTE ISSO - SEM INVENTAR FUNCIONALIDADES EXTRAS.

**🎯 OBJETIVO CLARO:** Contador de 5 operações → Bot para → Popup abre → Redireciona checkout. PONTO FINAL!
