import { useRef } from "react";

interface Props {
  editorRef: React.RefObject<HTMLDivElement | null>;
  onImageInsert: () => void;
}

export function FormatToolbar({ editorRef, onImageInsert }: Props) {
  const colorPickerRef = useRef<HTMLInputElement>(null);

  const exec = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
  };

  return (
    <div className="format-toolbar">
      <button
        className="format-btn"
        onClick={() => exec("bold")}
        title="太字"
      >
        <b>B</b>
      </button>

      <button
        className="format-btn"
        onClick={() => colorPickerRef.current?.click()}
        title="文字色"
      >
        <span style={{ color: "var(--accent)", fontWeight: 600 }}>A</span>
      </button>
      <input
        ref={colorPickerRef}
        type="color"
        className="format-color-picker"
        onChange={(e) => exec("foreColor", e.target.value)}
      />

      <button className="format-btn" onClick={onImageInsert} title="画像">
        📷
      </button>
    </div>
  );
}
