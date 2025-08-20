import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Placeholder from '@tiptap/extension-placeholder'
import Text from '@tiptap/extension-text'
import { UndoRedo } from '@tiptap/extensions'
import { EditorContent, EditorContext, useEditor } from '@tiptap/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import '@/styles/tiptap.css'

export function InlineEditor({
  className,
  value,
  editable = true,
  placeholder = 'Enter text...',
  onCommit,
  onCancel,
}: {
  className?: string
  editable?: boolean
  value: string
  placeholder?: string
  onCommit?: (v: string) => void
  onCancel?: () => void
}) {
  const initialValueRef = useRef(value)
  const [isDirty, setIsDirty] = useState(false)

  const editor = useEditor({
    content: value,
    editable,
    editorProps: {
      handleKeyDown: (_view, event) => {
        if (event.key === 'Enter' && !event.isComposing) {
          event.preventDefault()
          commit()
          editor?.commands.blur()
          return true
        }
        if (event.key === 'Escape' && !event.isComposing) {
          event.preventDefault()
          cancel()
          return true
        }
        return false
      },
    },
    extensions: [
      Document,
      Text,
      Paragraph,
      Placeholder.configure({ placeholder }),
      UndoRedo,
    ],
    onBlur: () => {
      // optional: commit on blur
      commit()
    },
  })

  const getText = () => editor?.getText() ?? ''
  const setText = (text: string) => {
    editor?.commands.setContent(
      [{ content: text ? [{ text, type: 'text' }] : [], type: 'paragraph' }],
      { emitUpdate: false }
    )
    editor?.commands.setTextSelection(text.length)
  }

  // Mark dirty when content changes compared to the initial value
  // biome-ignore lint/correctness/useExhaustiveDependencies: we don't want to re-render when the value changes
  useEffect(() => {
    if (!editor) return
    const handleUpdate = () => {
      setIsDirty(getText() !== initialValueRef.current)
    }
    editor.on('update', handleUpdate)
    return () => {
      editor.off('update', handleUpdate)
    }
  }, [editor])

  // If parent prop 'value' changes externally, sync it
  // biome-ignore lint/correctness/useExhaustiveDependencies: we don't want to re-render when the value changes
  useEffect(() => {
    if (!editor) return
    if (value !== getText()) {
      setText(value)
      initialValueRef.current = value
      setIsDirty(false)
    }
  }, [value, editor])

  const commit = () => {
    if (!editor) return
    const text = getText().trim()
    onCommit?.(text)
    initialValueRef.current = text
    setIsDirty(false)
  }

  const cancel = () => {
    if (!editor) return
    setText(initialValueRef.current)
    onCancel?.()
    setIsDirty(false)
    editor.commands.blur()
  }

  const providerValue = useMemo(() => ({ editor }), [editor])

  return (
    <EditorContext.Provider value={providerValue}>
      <EditorContent
        className={className}
        data-dirty={isDirty ? 'true' : 'false'}
        editor={editor}
      />
    </EditorContext.Provider>
  )
}
