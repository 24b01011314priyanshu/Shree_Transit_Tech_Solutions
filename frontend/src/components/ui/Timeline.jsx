import Badge from "./Badge";

export default function Timeline({ updates = [] }) {
  if (!updates.length) return <p className="text-sm text-muted">No updates yet.</p>;
  const list = [...updates].reverse(); // latest upar
  return (
    <ol className="relative space-y-5 border-l border-line pl-6">
      {list.map((u) => (
        <li key={u.id} className="relative">
          <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-white bg-brand-500 ring-1 ring-brand-200" />
          <div className="flex flex-wrap items-center gap-2">
            <Badge status={u.toStatus}>{u.toStatus.replaceAll("_", " ")}</Badge>
            <span className="text-xs text-muted">
              {u.actorRole === "ADMIN" ? "NovaTech team" : "You / client"} · {new Date(u.createdAt).toLocaleString()}
            </span>
          </div>
          {u.note && <p className="mt-1.5 text-sm text-ink/85">{u.note}</p>}
        </li>
      ))}
    </ol>
  );
}
