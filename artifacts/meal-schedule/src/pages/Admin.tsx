import { useState } from "react";
import { getSchedule, saveSchedule, parseTabSeparatedData } from "@/lib/storage";

const SAMPLE = `date\tmenu\tusers
2026-05-12\t갈비탕\t김형진,오현찬
2026-05-13\t짬뽕밥\t오현찬
2026-05-14\t마제소바\t김형진,왕윤진`;

export default function Admin() {
  const [raw, setRaw] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState(getSchedule);

  function handleApply() {
    if (!raw.trim()) {
      setStatus("error");
      setMessage("데이터를 입력해주세요.");
      return;
    }
    const entries = parseTabSeparatedData(raw);
    if (entries.length === 0) {
      setStatus("error");
      setMessage("올바른 형식의 데이터가 아닙니다. 헤더(date / menu / users)를 확인해주세요.");
      return;
    }
    saveSchedule(entries);
    setPreview(entries);
    window.dispatchEvent(new Event("meal-schedule-updated"));
    setStatus("success");
    setMessage(`${entries.length}개의 일정이 저장되었습니다.`);
  }

  function handleClear() {
    saveSchedule([]);
    setPreview([]);
    setRaw("");
    setStatus("idle");
    setMessage("");
    window.dispatchEvent(new Event("meal-schedule-updated"));
  }

  return (
    <div className="flex flex-col gap-5 px-4 py-6 max-w-md mx-auto w-full">
      <div>
        <h1 className="text-2xl font-bold">관리</h1>
        <p className="text-sm mt-0.5" style={{ color: "hsl(var(--muted-foreground))" }}>
          엑셀 또는 구글 시트에서 붙여넣기
        </p>
      </div>

      <div
        className="rounded-2xl p-5"
        style={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
      >
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "hsl(var(--muted-foreground))" }}>
          데이터 형식 예시
        </p>
        <pre
          className="text-xs rounded-xl p-3 overflow-x-auto"
          style={{
            background: "hsl(var(--secondary))",
            color: "hsl(var(--muted-foreground))",
            fontFamily: "'SF Mono', 'Fira Code', monospace",
            lineHeight: 1.6,
          }}
        >
          {SAMPLE}
        </pre>
        <p className="text-xs mt-2" style={{ color: "hsl(var(--muted-foreground))" }}>
          헤더: <code>date</code> / <code>menu</code> / <code>users</code> (탭으로 구분, 이름은 쉼표로 구분)
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold" style={{ color: "hsl(var(--foreground))" }}>
          데이터 붙여넣기
        </label>
        <textarea
          data-testid="input-paste"
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value);
            setStatus("idle");
            setMessage("");
          }}
          placeholder={SAMPLE}
          className="w-full rounded-2xl p-4 text-sm resize-none focus:outline-none focus:ring-2 transition-all"
          rows={8}
          style={{
            background: "hsl(var(--input))",
            color: "hsl(var(--foreground))",
            border: "1px solid hsl(var(--border))",
            fontFamily: "'SF Mono', 'Fira Code', monospace",
            lineHeight: 1.6,
            caretColor: "hsl(var(--primary))",
          }}
          spellCheck={false}
        />
      </div>

      {status !== "idle" && (
        <div
          className="rounded-xl px-4 py-3 text-sm font-medium"
          style={
            status === "success"
              ? {
                  background: "hsl(142 72% 50% / 0.12)",
                  color: "hsl(142 72% 55%)",
                  border: "1px solid hsl(142 72% 50% / 0.3)",
                }
              : {
                  background: "hsl(0 72% 55% / 0.1)",
                  color: "hsl(0 72% 60%)",
                  border: "1px solid hsl(0 72% 55% / 0.3)",
                }
          }
          data-testid="status-admin"
        >
          {message}
        </div>
      )}

      <div className="flex gap-3">
        <button
          data-testid="button-apply"
          onClick={handleApply}
          className="flex-1 py-3.5 rounded-2xl text-sm font-bold transition-all active:scale-95"
          style={{
            background: "hsl(var(--primary))",
            color: "hsl(var(--primary-foreground))",
          }}
        >
          적용하기
        </button>
        <button
          data-testid="button-clear"
          onClick={handleClear}
          className="px-5 py-3.5 rounded-2xl text-sm font-semibold transition-all active:scale-95"
          style={{
            background: "hsl(var(--secondary))",
            color: "hsl(var(--secondary-foreground))",
          }}
        >
          초기화
        </button>
      </div>

      {preview.length > 0 && (
        <div
          className="rounded-2xl p-5"
          style={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "hsl(var(--muted-foreground))" }}>
            저장된 일정 ({preview.length}건)
          </p>
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
            {preview.map((entry) => (
              <div
                key={entry.date}
                className="flex items-start gap-3 py-2"
                style={{ borderBottom: "1px solid hsl(var(--border))" }}
                data-testid={`row-admin-${entry.date}`}
              >
                <span className="text-sm font-medium w-24 flex-shrink-0">{entry.date}</span>
                <span className="text-sm flex-1 truncate">{entry.menu}</span>
                <span className="text-xs flex-shrink-0" style={{ color: "hsl(var(--muted-foreground))" }}>
                  {entry.users.join(", ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
