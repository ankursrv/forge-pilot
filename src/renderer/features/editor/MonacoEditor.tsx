import React from 'react'
import * as monaco from 'monaco-editor'

export interface MonacoEditorProps {
  value: string
  onChange: (value: string) => void
  language?: string
  theme?: string
}

export function MonacoEditor({ value, onChange, language = 'typescript', theme = 'vs-dark' }: MonacoEditorProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const editorRef = React.useRef<monaco.editor.IStandaloneCodeEditor | null>(null)

  // Create the Monaco instance once for the given language/theme.
  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const editor = monaco.editor.create(container, {
      value: '',
      language,
      theme,
      automaticLayout: true,
      fontSize: 14,
      renderWhitespace: 'none'
    })

    editorRef.current = editor

    editor.onDidChangeModelContent(() => {
      onChange(editor.getModel()?.getValue() ?? '')
    })

    return () => {
      editor.dispose()
      editorRef.current = null
    }
  }, [language, theme])

  // Push external value changes (tab switches) into the model.
  React.useEffect(() => {
    const editor = editorRef.current
    const model = editor?.getModel()
    if (model && model.getValue() !== value) {
      model.setValue(value)
    }
  }, [value])

  return <div ref={containerRef} className="monaco-editor" style={{ height: '100%', width: '100%' }} />
}
