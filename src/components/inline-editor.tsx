import { useDebouncedCallback } from '@tanstack/react-pacer'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Placeholder from '@tiptap/extension-placeholder'
import Text from '@tiptap/extension-text'
import { UndoRedo } from '@tiptap/extensions'
import { EditorContent, EditorContext, useEditor } from '@tiptap/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import '@/styles/tiptap.css'

type InlineEditorProps = {
  className?: string
  editable?: boolean
  value: string
  placeholder?: string
  onCommit?: (v: string) => void
  onCancel?: () => void
  trimOnCommit?: boolean
  commitOnBlur?: boolean
  debounceMs?: number
}

export function InlineEditor({
  className,
  value,
  editable = true,
  placeholder = 'Enter text...',
  onCommit,
  onCancel,
  trimOnCommit = true,
  commitOnBlur = true,
  debounceMs = 500,
}: InlineEditorProps) {
  const initialValueRef = useRef(value)
  const [isDirty, setIsDirty] = useState(false)
  const suppressBlurCommit = useRef(false)

  const normalizeText = (s: string) => (trimOnCommit ? s.trim() : s)

  const editor = useEditor({
    content: value,
    editable,
    editorProps: {
      handleKeyDown: (_view, event) => {
        if (event.key === 'Enter' && !event.isComposing) {
          event.preventDefault()
          commit()
          suppressBlurCommit.current = true
          editor?.commands.blur()
          return true
        }
        if (event.key === 'Escape' && !event.isComposing) {
          event.preventDefault()
          suppressBlurCommit.current = true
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
    onBlur: commitOnBlur
      ? () => {
          if (suppressBlurCommit.current) {
            suppressBlurCommit.current = false
            return
          }
          commit()
        }
      : undefined,
    onUpdate: () =>
      setIsDirty(normalizeText(getText()) !== initialValueRef.current),
  })

  const getText = () => editor?.getText() ?? ''
  const setText = (text: string) => {
    editor?.commands.setContent(
      [{ content: text ? [{ text, type: 'text' }] : [], type: 'paragraph' }],
      { emitUpdate: false }
    )
    editor?.commands.setTextSelection(text.length)
  }

  // If parent prop 'value' changes externally, sync it
  // biome-ignore lint/correctness/useExhaustiveDependencies: getText and setText are not dependencies of the effect
  useEffect(() => {
    if (!editor) return
    if (value !== getText()) {
      setText(normalizeText(value))
      initialValueRef.current = value
      setIsDirty(false)
    }
  }, [value, editor])

  const commit = useDebouncedCallback(
    () => {
      if (!editor) return
      const text = normalizeText(getText())
      if (text === initialValueRef.current) return
      console.log('commit')
      onCommit?.(text)
      initialValueRef.current = text
      setIsDirty(false)
    },
    { leading: true, trailing: false, wait: debounceMs }
  )

  const cancel = () => {
    if (!editor) return
    if (isDirty) {
      setText(initialValueRef.current)
      onCancel?.()
      setIsDirty(false)
    }
    suppressBlurCommit.current = true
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
