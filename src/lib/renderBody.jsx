export function parseBody(text) {
  const blocks = []
  for (const chunk of text.split(/\n\s*\n/)) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean)
    if (lines.length === 0) continue
    if (lines[0].startsWith('## ')) {
      blocks.push({ type: 'h2', text: lines[0].slice(3) })
      if (lines.length > 1) blocks.push({ type: 'p', text: lines.slice(1).join(' ') })
    } else if (lines.every((l) => l.startsWith('- '))) {
      blocks.push({ type: 'ul', items: lines.map((l) => l.slice(2)) })
    } else {
      blocks.push({ type: 'p', text: lines.join(' ') })
    }
  }
  return blocks
}

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function renderBlock(block, i) {
  if (block.type === 'h2') return <h2 key={i} id={slugify(block.text)}>{block.text}</h2>
  if (block.type === 'ul')
    return (
      <ul key={i}>
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    )
  return <p key={i}>{block.text}</p>
}
