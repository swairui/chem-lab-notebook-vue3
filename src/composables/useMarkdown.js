import { marked } from 'marked'
import DOMPurify from 'dompurify'

// Configure marked
marked.setOptions({
  breaks: true,
  gfm: true
})

// Custom renderer for chemical formulas
const renderer = new marked.Renderer()

// Process LaTeX in text
function processLatex(text) {
  if (!text) return text
  
  // Display math: $$...$$
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, '<div class="math-display">$$ $1 $$</div>')
  
  // Inline math: $...$
  text = text.replace(/\$([^\$\n]+?)\$/g, '<span class="math-inline">\\($1\\)</span>')
  
  return text
}

// Custom paragraph renderer
renderer.paragraph = (text) => {
  return `<p>${processLatex(text)}</p>\n`
}

// Custom heading renderer
renderer.heading = (text, level) => {
  return `<h${level}>${processLatex(text)}</h${level}>\n`
}

// Custom list item renderer
renderer.listitem = (text) => {
  return `<li>${processLatex(text)}</li>\n`
}

// Custom table cell renderer
renderer.tablecell = (content, flags) => {
  const type = flags.header ? 'th' : 'td'
  return `<${type}>${processLatex(content)}</${type}>\n`
}

marked.use({ renderer })

export function useMarkdown() {
  function renderMarkdown(content) {
    if (!content) return ''
    
    // First pass: marked
    let html = marked.parse(content)
    
    // Sanitize
    html = DOMPurify.sanitize(html, {
      ADD_TAGS: ['div', 'span'],
      ADD_ATTR: ['class']
    })
    
    // Trigger MathJax rendering after DOM update
    if (window.MathJax && window.MathJax.typesetPromise) {
      setTimeout(() => {
        window.MathJax.typesetPromise()
      }, 0)
    }
    
    return html
  }
  
  return {
    renderMarkdown
  }
}
