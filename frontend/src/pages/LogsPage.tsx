import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Search, Terminal } from "lucide-react";

type LogEntry = {
  id?: number;
  level: string;
  event: string;
  message: string;
  created_at: string;
};

export function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchLogs = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/v1/logs");

      if (!response.ok) {
        throw new Error("Failed to load logs");
      }

      const data = await response.json();

      setLogs(data.logs || data);
    } catch (error) {
      console.error("Logs fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();

    const interval = setInterval(() => {
      fetchLogs();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) =>
      `${log.level} ${log.event} ${log.message}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [logs, search]);

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="rounded-3xl border border-white/10 bg-[#070d19] p-6">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-primary/10 p-4">
            <Terminal className="h-8 w-8 text-primary" />
          </div>

          <div>
            <h1 className="text-3xl font-bold">System Logs</h1>

            <p className="text-muted-foreground">
              Monitor trading activity and backend events
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-2xl border border-white/10 bg-[#070d19] p-4">
        <div className="flex items-center gap-3">
          <Search className="h-4 w-4 text-muted-foreground" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search logs..."
            className="w-full bg-transparent outline-none"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#070d19]">
        <div className="border-b border-white/10 px-6 py-4">
          <h2 className="font-semibold">Activity Stream</h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-muted-foreground">
            Loading logs...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-10">
            <AlertCircle className="h-10 w-10 text-muted-foreground" />

            <p className="text-muted-foreground">No logs found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-6 py-4 text-left">Time</th>

                  <th className="px-6 py-4 text-left">Level</th>

                  <th className="px-6 py-4 text-left">Event</th>

                  <th className="px-6 py-4 text-left">Message</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log, index) => (
                  <tr
                    key={log.id ?? index}
                    className="border-b border-white/5 hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(log.created_at + "Z").toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          log.level === "ERROR"
                            ? "bg-red-500/10 text-red-400"
                            : log.level === "WARNING"
                              ? "bg-yellow-500/10 text-yellow-400"
                              : "bg-emerald-500/10 text-emerald-400"
                        }`}
                      >
                        {log.level}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-medium">{log.event}</td>

                    <td className="px-6 py-4 text-muted-foreground">
                      {log.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
