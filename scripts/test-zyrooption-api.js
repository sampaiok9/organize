async function testZyroOptionAPI() {
  try {
    console.log('[v0] Fazendo login na ZyroOption...')
    
    // Login
    const loginResponse = await fetch('https://zyrooption.com/api/bot/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'sampak9@gmail.com',
        password: 'teste123'
      })
    })

    console.log('[v0] Login response status:', loginResponse.status)
    const loginData = await loginResponse.json()
    console.log('[v0] Login response:', JSON.stringify(loginData, null, 2))

    if (!loginData.success || !loginData.access_token) {
      console.error('[v0] Erro ao fazer login!')
      return
    }

    const token = loginData.access_token
    console.log('[v0] Token obtido com sucesso!')

    // Buscar assets
    console.log('\n[v0] Buscando ativos da ZyroOption...')
    const assetsResponse = await fetch('https://zyrooption.com/api/bot/assets', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    })

    console.log('[v0] Assets response status:', assetsResponse.status)
    const assetsData = await assetsResponse.json()
    console.log('[v0] Assets response:', JSON.stringify(assetsData, null, 2))

  } catch (error) {
    console.error('[v0] Erro:', error.message)
  }
}

testZyroOptionAPI()
