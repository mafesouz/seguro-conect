import { useState, useRef, useEffect } from 'react' 
import { faqData } from './faqData'

export default function App() {
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Olá 👋 Sou a assistente virtual da Seguro Conect. Como posso ajudar você hoje?'
    }
  ])

  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  // Reseta o chat para a mensagem inicial
  const handleResetChat = () => {
    setMessages([
      {
        sender: 'bot',
        text: 'Olá 👋 Sou a assistente virtual da Seguro Conect. Como posso ajudar você hoje?'
      }
    ])
    setMessage('')
  }

  // Função de envio de mensagem corrigida
const handleSendMessage = async (textToSend = message) => {
    const currentMessage = textToSend.trim()
    if (!currentMessage || isLoading) return

    // 1. Adiciona a mensagem do usuário na tela imediatamente
    setMessages((prev) => [...prev, { sender: 'user', text: currentMessage }])
    setMessage('')
    setIsLoading(true)

    try {
      const apiKey = "AIzaSyClbTvz0_gHUq-TKDWC4-maiCq2yl5jwZo"

      if (!apiKey) {
        throw new Error('Chave API não configurada!')
      }

      // 2. Transforma o seu arquivo de FAQ em uma string de contexto estruturada para a IA
      const faqString = faqData.map(item => 
        `ID: ${item.id}\nCategoria: ${item.categoria}\nPergunta Frequente: ${item.pergunta}\nResposta Oficial: ${item.resposta}`
      ).join('\n\n---\n\n');

      const contextoSistema = `
Você é a assistente virtual inteligente da Seguro Conect. Seu objetivo é ajudar o cliente respondendo dúvidas com base estrita na nossa base de conhecimento oficial fornecida abaixo.

DIRETRIZES IMPORTANTES:
1. Use as Informações Oficiais abaixo para responder à dúvida do usuário.
2. Seja direta, profissional e empática.
3. Se a pergunta do cliente NÃO tiver qualquer relação com as informações da base abaixo, responda educadamente: "Desculpe, não encontrei essa informação na minha base de dados. Deseja que eu te direcione para um atendente humano?"
4. (Regra de Histórico de Suporte): Se o cliente mencionar uma batida, colisão ou acidente, pergunte primeiro se todos estão bem antes de passar os procedimentos.

--- INÍCIO DA BASE DE CONHECIMENTO (FAQ) ---
${faqString}
--- FIM DA BASE DE CONHECIMENTO (FAQ) ---
`;

      // 3. Chamada para a API passando o contexto completo atualizado
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `${contextoSistema}\n\nPergunta atual do cliente: "${currentMessage}"`
                  }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.15 // Temperatura baixa força o Gemini a usar apenas as suas respostas oficiais
            }
          })
        }
      )

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error?.message || `Erro HTTP: ${response.status}`)
      }

      const data = await response.json()
      const botResponse = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Não consegui gerar uma resposta agora.'

      // 4. Adiciona a resposta da IA na tela
      setMessages((prev) => [...prev, { sender: 'bot', text: botResponse }])

    } catch (error) {
      console.error('Erro detalhado:', error)
      setMessages((prev) => [
        ...prev, 
        { sender: 'bot', text: `⚠️ Erro ao conectar com o Gemini: ${error.message}` }
      ])
    } finally {
      setIsLoading(false)
    }
  }
  
  return (
    <div className="min-h-screen bg-[#070b19] text-white font-sans relative overflow-x-hidden antialiased">
      
      {/* GLOWS DE FUNDO */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[130px]" />
        <div className="absolute top-[20%] right-[-10%] w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[180px]" />
        <div className="absolute bottom-[10%] left-[10%] w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* NAVBAR */}
        <header className="border-b border-white/5 backdrop-blur-md bg-[#070b19]/50 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src="/logo.png.png" 
                alt="Logo Seguro Conect" 
                className="h-10 w-auto object-contain rounded-lg" 
                style={{ maxHeight: '40px', maxWidth: '160px' }}
              />
            </div>

            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
              <a href="#sobre" className="hover:text-white transition">Sobre</a>
              <a href="#funcionalidades" className="hover:text-white transition">Funcionalidades</a>
              <a href="#tecnologias" className="hover:text-white transition">Tecnologias</a>
              <a href="#arquitetura" className="hover:text-white transition">Arquitetura</a>
            </nav>

            <button className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-sm font-medium shadow-lg shadow-blue-600/20 transition-all active:scale-95">
              Iniciar Atendimento
            </button>
          </div>
        </header>

        {/* HERO SECTION */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-12 gap-12 items-center">
          
          {/* LADO ESQUERDO */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-medium text-blue-400 backdrop-blur-sm">
              <span>🤖</span> Inteligência Artificial + RAG + LLMs
            </div>

            <h2 className="text-4xl lg:text-6xl font-bold leading-[1.15] tracking-tight">
              Atendimento Inteligente para <br />
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(6,182,212,0.2)]">
                Seguro Auto
              </span>
            </h2>

            <p className="text-base lg:text-lg text-gray-400 leading-relaxed max-w-xl">
              O Seguro Conect automatiza o atendimento ao segurado utilizando Inteligência Artificial Generativa, RAG e busca semântica para responder perguntas frequentes com rapidez, precisão e contexto.
            </p>

            <div className="flex gap-4 flex-wrap pt-2">
              <button 
                onClick={handleResetChat}
                className="bg-blue-600 hover:bg-blue-500 shadow-xl shadow-blue-600/20 transition px-6 py-3 rounded-xl font-medium text-sm active:scale-95"
              >
                Testar ChatBot
              </button>
              <button className="border border-white/10 hover:bg-white/5 transition px-6 py-3 rounded-xl font-medium text-sm backdrop-blur-sm">
                Ver Arquitetura
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/5 max-w-md">
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold text-cyan-400">24h</h3>
                <p className="text-[11px] text-gray-500 mt-0.5 uppercase font-semibold tracking-wider">Atendimento Inteligente</p>
              </div>
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold text-blue-500">RAG</h3>
                <p className="text-[11px] text-gray-500 mt-0.5 uppercase font-semibold tracking-wider">Busca Semântica</p>
              </div>
              <div>
                <h3 className="text-2xl lg:text-3xl font-bold text-indigo-400">IA</h3>
                <p className="text-[11px] text-gray-500 mt-0.5 uppercase font-semibold tracking-wider">LLMs Avançados</p>
              </div>
            </div>
          </div>

          {/* CHATBOX */}
          <div className="lg:col-span-5 bg-[#0e1424]/70 border border-white/10 rounded-[24px] p-5 backdrop-blur-xl shadow-2xl shadow-black/40 flex flex-col h-[520px]">
            
            <div className="border-b border-white/5 pb-3 mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold tracking-wide">Seguro Conect IA</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-xs text-emerald-400 font-medium">Online</p>
                </div>
              </div>
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                <span className="text-lg">🤖</span>
              </div>
            </div>

            {/* MENSAGENS */}
            <div className="flex-1 space-y-3 overflow-y-auto mb-4 pr-1 custom-scrollbar">
              {messages.map((msg, index) => (
                <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-[#171f35] border border-white/5 text-gray-200 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}

              {/* BALÃO DE CARREGAMENTO */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#171f35] border border-white/5 text-gray-400 max-w-[85%] px-4 py-2.5 rounded-xl text-sm rounded-tl-none flex items-center gap-1">
                    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* INTERAÇÃO */}
            <div className="space-y-3 mt-auto">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={isLoading ? "Aguardando resposta..." : "Ex: Como faço abertura de sinistro?"}
                  value={message}
                  disabled={isLoading}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 bg-[#121829] border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 transition-all placeholder:text-gray-600 disabled:opacity-50"
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-500 transition px-4 rounded-xl font-medium text-sm active:scale-95 disabled:opacity-50"
                >
                  Enviar
                </button>
              </div>

              {/* BOTOES RAPIDOS */}
              <div className="flex gap-1.5 flex-wrap pt-0.5">
                {['Sinistro', 'Guincho', 'Cobertura', '2ª via boleto'].map((item) => (
                  <button
                    key={item}
                    onClick={() => !isLoading && handleSendMessage(item)}
                    disabled={isLoading}
                    className="bg-[#171f35] hover:bg-[#202b49] border border-white/5 text-[11px] text-gray-400 hover:text-white px-2.5 py-1.5 rounded-lg font-medium transition active:scale-95 disabled:opacity-50"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </main>

        {/* SECTION TECNOLOGIAS */}
        <section className="py-16 border-t border-white/5 bg-white/[0.01] relative z-10">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold mb-10 tracking-tight">Tecnologias Integradas</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['React 18', 'Tailwind CSS', 'Google Gemini API', 'Vector Database (RAG)'].map((tech) => (
                <div key={tech} className="p-5 rounded-xl bg-[#0e1424]/60 border border-white/5 hover:border-blue-500/30 transition-all backdrop-blur-sm">
                  <div className="text-blue-400 font-semibold text-sm tracking-wide">{tech}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-8 border-t border-white/5 text-center text-gray-500 text-xs relative z-10 bg-[#070b19]">
          <p>&copy; 2026 Seguro Conect IA. Todos os direitos reservados.</p>
        </footer>
      </div>
    </div>
  )
}