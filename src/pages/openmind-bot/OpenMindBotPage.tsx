import { useState, type FormEvent } from 'react'
import { ArrowRight, CircleAlert, FileSearch, Image, Lightbulb, Plus, Send, Sparkles, WandSparkles } from 'lucide-react'

const capabilities = [
  { icon: FileSearch, title: 'Market research', description: 'Explore audiences, competitors, and categories.', prompt: 'Help me understand my market and competitors.' },
  { icon: Lightbulb, title: 'Marketing strategy', description: 'Turn business goals into a focused plan.', prompt: 'Help me shape a marketing strategy.' },
  { icon: WandSparkles, title: 'Content ideas', description: 'Develop a direction for your next message.', prompt: 'Help me brainstorm marketing content.' },
  { icon: Image, title: 'Campaign concepts', description: 'Work through a creative brief before launch.', prompt: 'Help me develop a campaign concept.' },
]

export function OpenMindBotPage() {
  const [prompt, setPrompt] = useState('')
  const [notice, setNotice] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!prompt.trim()) return
    setNotice('OpenMind AI is not connected yet. Your message was not sent.')
  }

  return <div className="bot-workspace">
    <aside className="conversation-rail">
      <div className="conversation-heading">
        <div><span className="eyebrow-line" /> CONVERSATIONS</div>
        <button className="quiet-icon" type="button" aria-label="Start a conversation" onClick={() => setNotice('Conversation history is not available until conversation persistence is implemented.')}>
          <Plus size={17} />
        </button>
      </div>
      <button className="new-conversation" type="button" onClick={() => setNotice('Conversation history is not available until conversation persistence is implemented.')}>
        <Plus size={15} /> New conversation
      </button>
      <div className="conversation-empty">
        <span><Sparkles size={17} /></span>
        <p>Your workspace is ready</p>
        <small>Conversations will appear here when persistence is connected.</small>
      </div>
      <div className="conversation-rail-foot"><i />AI PROVIDER NOT CONNECTED</div>
    </aside>

    <section className="bot-main">
      <div className="bot-topline">
        <div className="bot-presence"><span className="bot-presence-icon"><Sparkles size={16} /></span><span>OpenMind Bot</span></div>
        <span className="connection-status"><i />Provider unavailable</span>
      </div>
      <div className="bot-center">
        <div className="bot-intro-block">
          <span className="eyebrow bot-eyebrow">YOUR MARKETING WORKSPACE</span>
          <h1>Think clearly.<br /><span>Choose your next move.</span></h1>
          <p>Use OpenMind to explore your market, shape a strategy, and develop marketing ideas. AI responses are not available until the external provider is connected.</p>
        </div>
        <div className="capability-grid">
          {capabilities.map(({ icon: Icon, title, description, prompt: suggestedPrompt }) => <button
            key={title}
            className="capability-card"
            type="button"
            onClick={() => setPrompt(suggestedPrompt)}
          >
            <span className="capability-icon"><Icon size={18} /></span>
            <span><strong>{title}</strong><small>{description}</small></span>
            <ArrowRight size={15} className="capability-arrow" />
          </button>)}
        </div>
        <form className="prompt-composer" onSubmit={submit}>
          <label className="sr-only" htmlFor="openmind-prompt">Message OpenMind</label>
          <textarea
            id="openmind-prompt"
            value={prompt}
            onChange={event => setPrompt(event.target.value)}
            placeholder="Describe a question or challenge you want to explore…"
            rows={3}
          />
          <div className="composer-bottom">
            <span className="composer-hint"><CircleAlert size={14} />AI connection required to send</span>
            <button type="submit" className="send-button" aria-label="Send message" disabled={!prompt.trim()}><Send size={15} /></button>
          </div>
        </form>
        {notice && <div className="integration-notice" role="status"><CircleAlert size={16} /><span>{notice}</span><button aria-label="Dismiss notice" onClick={() => setNotice('')}>×</button></div>}
        <p className="bot-disclaimer">No prompt is sent or saved. <a href="/settings">View integration status</a></p>
      </div>
    </section>
  </div>
}
