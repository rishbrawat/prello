function parse(text) {
    if (!text) return ''
    let h = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    h = h.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>')
    h = h.replace(/`(.+?)`/g, '<code>$1</code>')
    h = h.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    const lines = h.split('\n')
    let out = []
    let inList = false
    for (let line of lines) {
        if (/^[\-\*] /.test(line)) {
            if (!inList) { out.push('<ul>'); inList = true }
            out.push('<li>' + line.slice(2) + '</li>')
        } else {
            if (inList) { out.push('</ul>'); inList = false }
            out.push(line)
        }
    }
    if (inList) out.push('</ul>')
    return out.join('<br>')
}

export default function Markdown({ text }) {
    if (!text) return null
    return <div className="markdown-body text-sm leading-relaxed" style={{ color: 'var(--tx2)' }} dangerouslySetInnerHTML={{ __html: parse(text) }} />
}
