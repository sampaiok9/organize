## Integração BSPay - Guia de Implementação

### Status de Implementação

✅ **Concluído:**
- Endpoint do webhook BSPay: `/api/webhooks/bspay/route.ts`
- Validação de assinatura HMAC SHA256
- Função de ativação automática do Safety Pro
- Idempotência (evita duplicação de ativações)
- Suporte a reembolso/cancelamento
- Atualização de todos os links de checkout para: `https://checkout.bspay.co/buy/BSNZCZZTBKZG`

### Arquivos Modificados

1. **Novo**: `/app/api/webhooks/bspay/route.ts` - Webhook da BSPay
2. **Atualizado**: `/app/bots/page.tsx` - Links de checkout
3. **Atualizado**: `/app/marketplace/page.tsx` - Links de checkout  
4. **Atualizado**: `/app/sinais/page.tsx` - Links de checkout (já estava correto)

### Configuração no Dashboard BSPay

Para conectar o webhook na BSPay, siga estes passos:

1. Acesse o dashboard da BSPay
2. Vá para Settings → Webhooks
3. Adicione novo webhook com os seguintes dados:

**URL do Webhook:**
```
https://seu-dominio.com/api/webhooks/bspay
```

**Eventos para monitorar:**
- `payment.approved`
- `payment.paid`
- `payment.completed`
- `payment.cancelled`
- `payment.refunded`

**Headers personalizados (opcional):**
- `x-bspay-signature`: Para validação (se habilitado)

### Variáveis de Ambiente Necessárias

Adicione ao seu `.env.local` ou Vercel project settings:

```env
# Chave secreta do webhook BSPay (opcional, para validação de assinatura)
BSPAY_WEBHOOK_SECRET=seu_webhook_secret_aqui
```

### Fluxo de Funcionamento

1. **Usuário compra** → Acessa `https://checkout.bspay.co/buy/BSNZCZZTBKZG`
2. **Pagamento aprovado** → BSPay envia webhook para `/api/webhooks/bspay`
3. **Sistema valida** → Extrai email do cliente
4. **Ativa Safety Pro** → Insere/atualiza registro na tabela `safety_pro_purchases`
5. **Usuário vê** → Safety Pro ativado automaticamente ao fazer login

### Validação de Assinatura

O endpoint suporta validação HMAC SHA256 opcional. Se `BSPAY_WEBHOOK_SECRET` estiver configurado:

- BSPay envia: `x-bspay-signature` header com hash HMAC
- Sistema valida antes de processar
- Rejeita requisições não assinadas corretamente

### Tratamento de Erros

| Cenário | Ação |
|---------|------|
| Email não encontrado | Retorna 400 Bad Request |
| Assinatura inválida | Retorna 401 Unauthorized |
| Erro na ativação | Retorna 500 + log detalhado |
| Evento ignorado | Retorna 200 (sem processar) |

### Logs de Debugging

Todos os eventos são registrados com prefixo `[v0] BSPay:`:

```
[v0] BSPay Webhook recebido: { event: "payment.approved", status: "paid" }
[v0] BSPay: Safety Pro ativado para: usuario@email.com
[v0] BSPay: Assinatura inválida, rejeitando webhook
```

### Próximos Passos

1. Configure as variáveis de ambiente
2. Registre o webhook no dashboard da BSPay
3. Faça um teste de pagamento para validar a integração
4. Monitore os logs para confirmar ativações

### Suporte

Para debugging:
- Acesse `/api/webhooks/bspay` (GET) para verificar status do endpoint
- Verifique logs com prefixo `[v0] BSPay` no console/dashboard
- Valide o email do cliente no banco de dados: `SELECT * FROM safety_pro_purchases WHERE email = 'test@email.com'`
