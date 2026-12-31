import { useEffect, useRef, useState } from "react"
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Link2,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  RemoveFormatting,
  Code,
  Heading2,
  Heading3,
  Pilcrow,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  className?: string
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Tulis isi artikel berita di sini...",
  className,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const [sourceMode, setSourceMode] = useState(false)

  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || ""
    }
  }, [value, sourceMode])

  function exec(command: string, commandValue?: string) {
    if (sourceMode) return
    editorRef.current?.focus()
    document.execCommand(command, false, commandValue)
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML)
    }
  }

  function insertLink() {
    const url = window.prompt("Masukkan URL tautan (contoh: https://...):")
    if (!url) return
    exec("createLink", url.trim())
  }

  function insertImage() {
    const url = window.prompt("Masukkan URL gambar (contoh: https://... atau /images/...):")
    if (!url) return
    exec("insertImage", url.trim())
  }

  function ToolbarBtn({
    onClick,
    title,
    active,
    children,
  }: {
    onClick: () => void
    title: string
    active?: boolean
    children: React.ReactNode
  }) {
    return (
      <button
        type="button"
        title={title}
        onMouseDown={(e) => {
          e.preventDefault()
          onClick()
        }}
        className={cn(
          "p-1.5 rounded border text-xs transition-colors flex items-center justify-center",
          active
            ? "bg-electric text-on-electric border-electric"
            : "bg-dark-surface-container text-dark-on-surface border-dark-outline-variant hover:border-electric hover:text-white",
        )}
      >
        {children}
      </button>
    )
  }

  return (
    <div
      className={cn(
        "rounded-lg border border-dark-outline-variant bg-dark-surface-container-low overflow-hidden",
        className,
      )}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 bg-dark-surface-container border-b border-dark-outline-variant">
        <ToolbarBtn title="Paragraf Normal" onClick={() => exec("formatBlock", "<p>")}>
          <Pilcrow className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Heading 2" onClick={() => exec("formatBlock", "<h2>")}>
          <Heading2 className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Heading 3" onClick={() => exec("formatBlock", "<h3>")}>
          <Heading3 className="w-4 h-4" />
        </ToolbarBtn>

        <span className="w-px h-5 bg-dark-outline-variant mx-1" />

        <ToolbarBtn title="Tebal (Bold)" onClick={() => exec("bold")}>
          <Bold className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Miring (Italic)" onClick={() => exec("italic")}>
          <Italic className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Garis Bawah (Underline)" onClick={() => exec("underline")}>
          <Underline className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Coret (Strikethrough)" onClick={() => exec("strikeThrough")}>
          <Strikethrough className="w-4 h-4" />
        </ToolbarBtn>

        <span className="w-px h-5 bg-dark-outline-variant mx-1" />

        <ToolbarBtn title="Daftar Bullet" onClick={() => exec("insertUnorderedList")}>
          <List className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Daftar Angka" onClick={() => exec("insertOrderedList")}>
          <ListOrdered className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Kutipan (Blockquote)" onClick={() => exec("formatBlock", "<blockquote>")}>
          <Quote className="w-4 h-4" />
        </ToolbarBtn>

        <span className="w-px h-5 bg-dark-outline-variant mx-1" />

        <ToolbarBtn title="Rata Kiri" onClick={() => exec("justifyLeft")}>
          <AlignLeft className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Rata Tengah" onClick={() => exec("justifyCenter")}>
          <AlignCenter className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Rata Kanan" onClick={() => exec("justifyRight")}>
          <AlignRight className="w-4 h-4" />
        </ToolbarBtn>

        <span className="w-px h-5 bg-dark-outline-variant mx-1" />

        <ToolbarBtn title="Sisipkan Tautan" onClick={insertLink}>
          <Link2 className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Sisipkan Gambar via URL" onClick={insertImage}>
          <ImageIcon className="w-4 h-4" />
        </ToolbarBtn>
        <ToolbarBtn title="Hapus Format" onClick={() => exec("removeFormat")}>
          <RemoveFormatting className="w-4 h-4" />
        </ToolbarBtn>

        <div className="ml-auto">
          <ToolbarBtn
            title="Mode Kode HTML"
            active={sourceMode}
            onClick={() => setSourceMode((prev) => !prev)}
          >
            <Code className="w-4 h-4 mr-1" />
            <span>{sourceMode ? "Visual" : "HTML"}</span>
          </ToolbarBtn>
        </div>
      </div>

      {/* Editor Body */}
      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={12}
          className="w-full p-4 bg-dark-surface-container-lowest text-dark-on-surface font-mono text-xs focus:outline-none resize-y"
          placeholder="<p>Tulis HTML artikel di sini...</p>"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange((e.currentTarget as HTMLDivElement).innerHTML)}
          data-placeholder={placeholder}
          className={cn(
            "min-h-[260px] max-h-[480px] overflow-y-auto p-4 text-sm text-dark-on-surface focus:outline-none leading-relaxed",
            "[&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-white",
            "[&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:text-white",
            "[&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-2",
            "[&_blockquote]:border-l-4 [&_blockquote]:border-electric [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-dark-on-surface-variant [&_blockquote]:my-2",
            "[&_a]:text-electric [&_a]:underline [&_img]:max-w-full [&_img]:rounded-lg [&_img]:my-2",
            "empty:before:content-[attr(data-placeholder)] empty:before:text-dark-on-surface-variant/60",
          )}
        />
      )}
    </div>
  )
}
