"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  uploadType?: string;
};

type UploaderResponse = { url?: string; error?: string };

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write content...",
  className,
  uploadType = "misc",
}: RichTextEditorProps) {
  const containerRef = useRef<HTMLTextAreaElement>(null);
  const joditRef = useRef<{ value: string; destruct: () => void; events: { on: (event: string, handler: (val: string) => void) => void } } | null>(null);
  const lastEmittedValueRef = useRef<string>(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    let isMounted = true;
    let editor: { value: string; destruct: () => void; events: { on: (event: string, handler: (val: string) => void) => void } } | null = null;

    const initEditor = async () => {
      if (!containerRef.current) return;
      const { Jodit } = await import("jodit");
      await import("jodit/es2021/jodit.min.css");
      await import("jodit/esm/plugins/all.js");

      if (!isMounted || !containerRef.current) return;

      editor = Jodit.make(containerRef.current, {
        readonly: false,
        theme: isDark ? "dark" : "default",
        placeholder,
        height: 420,
        toolbarAdaptive: false,
        toolbarSticky: false,
        uploader: {
          url: `/api/upload/${uploadType}?folder=content`,
          withCredentials: true,
          format: "json",
          method: "POST",
          filesVariableName() {
            return "file";
          },
          isSuccess(resp: UploaderResponse) {
            return Boolean(resp?.url);
          },
          getMessage(resp: UploaderResponse) {
            return resp?.error ?? "";
          },
          process(resp: UploaderResponse) {
            return {
              files: resp.url ? [resp.url] : [],
              baseurl: "",
              isImages: [true],
            };
          },
        },
      });

      joditRef.current = editor;
      editor.value = value || "";
      lastEmittedValueRef.current = value || "";

      editor.events.on("change", (newHtml: string) => {
        lastEmittedValueRef.current = newHtml;
        onChangeRef.current(newHtml);
      });
    };

    void initEditor();

    return () => {
      isMounted = false;
      if (editor) {
        editor.destruct();
        joditRef.current = null;
      }
    };
  }, [uploadType, isDark, placeholder]);

  // Sync external changes (e.g. language tab switch, data load, or reset) without resetting cursor on user typing
  useEffect(() => {
    if (joditRef.current && value !== lastEmittedValueRef.current) {
      lastEmittedValueRef.current = value || "";
      joditRef.current.value = value || "";
    }
  }, [value]);

  return (
    <div
      className={cn(
        "w-full rounded-md border border-border/80 bg-background overflow-hidden [&_.jodit-container]:w-full",
        className,
      )}
    >
      <textarea ref={containerRef} defaultValue={value || ""} />
    </div>
  );
}
