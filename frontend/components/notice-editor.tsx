"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Italic, List, ListOrdered, Underline } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sanitizeNoticeHtml } from "@/lib/notice-content";

const tools = [
  { command: "bold", label: "গাঢ়", icon: Bold },
  { command: "italic", label: "বাঁকা", icon: Italic },
  { command: "underline", label: "আন্ডারলাইন", icon: Underline },
  { command: "insertUnorderedList", label: "বুলেট তালিকা", icon: List },
  { command: "insertOrderedList", label: "ক্রমিক তালিকা", icon: ListOrdered },
] as const;

export function NoticeEditor({
  initialValue,
}: {
  initialValue: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState(initialValue);

  useEffect(() => {
    const safeHtml = sanitizeNoticeHtml(initialValue);
    if (editorRef.current) editorRef.current.innerHTML = safeHtml;
  }, [initialValue]);

  return (
    <div className="overflow-hidden rounded-md border border-input bg-white">
      <div className="flex flex-wrap gap-1 border-b bg-muted/40 p-1">
        {tools.map(({ command, label, icon: Icon }) => (
          <Button
            key={command}
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            title={label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              editorRef.current?.focus();
              document.execCommand(command);
              if (editorRef.current) {
                const safeHtml = sanitizeNoticeHtml(editorRef.current.innerHTML);
                editorRef.current.innerHTML = safeHtml;
                setContent(safeHtml);
              }
            }}
          >
            <Icon />
          </Button>
        ))}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="নোটিশের বিস্তারিত বিবরণ"
        aria-multiline="true"
        onInput={(event) =>
          setContent(sanitizeNoticeHtml(event.currentTarget.innerHTML))
        }
        className="min-h-48 whitespace-pre-wrap px-3 py-2 text-xs leading-6 outline-none [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
      />
      <input type="hidden" name="content" value={content} />
    </div>
  );
}
