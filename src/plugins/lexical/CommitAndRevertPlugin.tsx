import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { $getRoot, COMMAND_PRIORITY_HIGH, KEY_DOWN_COMMAND } from 'lexical'
import { useEffect, useRef } from 'react'
import { $setRootText } from '@/plugins/lexical/utils'

type CommitAndRevertPluginProps = {
  value: string
  onCommit: (text: string) => void
  shouldCommitOnEnter: boolean
  revertOnEscape: boolean
  singleLine: boolean
}

export function CommitAndRevertPlugin({
  value,
  onCommit,
  shouldCommitOnEnter,
  revertOnEscape,
  singleLine,
}: CommitAndRevertPluginProps) {
  const [editor] = useLexicalComposerContext()
  const skipNextCommitRef = useRef(false)

  useEffect(() => {
    return editor.registerCommand(
      KEY_DOWN_COMMAND,
      (event: KeyboardEvent) => {
        if (event.key === 'Enter') {
          if (shouldCommitOnEnter) {
            event.preventDefault()
            commit()
            return true
          }
          if (singleLine) {
            event.preventDefault()
            return true
          }
        }
        if (event.key === 'Escape' && revertOnEscape) {
          event.preventDefault()
          skipNextCommitRef.current = true
          editor.update(() => $setRootText(value))
          return true
        }
        return false
      },
      COMMAND_PRIORITY_HIGH
    )
  }, [editor, shouldCommitOnEnter, revertOnEscape, singleLine, value])

  useEffect(() => {
    const elem = editor.getRootElement()
    if (!elem) return
    const handleBlur = () => {
      if (skipNextCommitRef.current) {
        skipNextCommitRef.current = false
        return
      }
      commit()
    }
    elem.addEventListener('blur', handleBlur)
    return () => elem.removeEventListener('blur', handleBlur)
  }, [editor])

  function commit() {
    const state = editor.getEditorState()
    state.read(() => {
      const text = $getRoot().getTextContent().trim()
      onCommit(text)
    })
  }

  return null
}
