"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import { Bold, Heading2, Italic, List, Redo, Undo } from "lucide-react";
import { cn } from "@/lib/utils";

export function TiptapEditor({
  content,
  onChange,
}: {
  content: string;
  onChange: (html: string) => void;
}) {
  const editor = useEditor({
    extensions: [StarterKit, ImageExtension],
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose-reda min-h-[180px] focus:outline-none px-3 py-2.5 text-base sm:text-sm",
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
  });

  const button = (label: string, active: boolean, action: () => void, Icon: typeof Bold) => (
    <button
      type="button"
      onClick={action}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
        active && "bg-accent text-accent-foreground",
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );

  return (
    <div className="overflow-hidden rounded-lg border border-input bg-background">
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/50 px-1.5 py-1">
        {button("Bold", editor?.isActive("bold") ?? false, () => editor?.chain().focus().toggleBold().run(), Bold)}
        {button("Italic", editor?.isActive("italic") ?? false, () => editor?.chain().focus().toggleItalic().run(), Italic)}
        {button("Heading", editor?.isActive("heading", { level: 2 }) ?? false, () => editor?.chain().focus().toggleHeading({ level: 2 }).run(), Heading2)}
        {button("Bullet list", editor?.isActive("bulletList") ?? false, () => editor?.chain().focus().toggleBulletList().run(), List)}
        <span className="mx-1 h-5 w-px bg-border" />
        {button("Undo", false, () => editor?.chain().focus().undo().run(), Undo)}
        {button("Redo", false, () => editor?.chain().focus().redo().run(), Redo)}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}