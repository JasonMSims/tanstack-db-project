import { $createParagraphNode, $createTextNode, $getRoot } from 'lexical'

// Must be called inside editor.update(...) or editorState.read(...)
export function $setRootText(value: string) {
  const root = $getRoot()
  const current = root.getTextContent()
  if (current !== value) {
    root.clear()
    const paragraph = $createParagraphNode()
    paragraph.append($createTextNode(value))
    root.append(paragraph)
  }
}
