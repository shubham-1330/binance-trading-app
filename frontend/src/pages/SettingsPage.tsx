import { Settings, Shield, Activity, Database, Wifi, Save } from "lucide-react";
import { useState } from "react";

export function SettingsPage() {
  const [symbol, setSymbol] = useState("BTCUSDT");
  const [orderSize, setOrderSize] = useState("0.001");
  const [riskLimit, setRiskLimit] = useState("5");

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="rounded-3xl border border-white/10 bg-[#070d19] p-6">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-primary/10 p-4">
            <Settings className="h-8 w-8 text-primary" />
          </div>

          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-muted-foreground">
              Configure your Binance Futures Terminal
            </p>
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#070d19] p-5">
          <div className="flex items-center gap-3">
            <Wifi className="text-emerald-400" />
            <div>
              <p className="text-sm text-muted-foreground">WebSocket Status</p>
              <p className="font-semibold text-emerald-400">Connected</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#070d19] p-5">
          <div className="flex items-center gap-3">
            <Database className="text-emerald-400" />
            <div>
              <p className="text-sm text-muted-foreground">Backend Status</p>
              <p className="font-semibold text-emerald-400">Online</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#070d19] p-5">
          <div className="flex items-center gap-3">
            <Shield className="text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Trading Mode</p>
              <p className="font-semibold text-primary">Binance Testnet</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trading Settings */}
      <div className="rounded-3xl border border-white/10 bg-[#070d19] p-6">
        <h2 className="mb-6 text-xl font-semibold">Trading Configuration</h2>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-muted-foreground">
              Default Symbol
            </label>

            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/30 p-3"
            >
              <option>BTCUSDT</option>
              <option>ETHUSDT</option>
              <option>BNBUSDT</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-muted-foreground">
              Default Order Size
            </label>

            <input
              value={orderSize}
              onChange={(e) => setOrderSize(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/30 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-muted-foreground">
              Max Risk Per Trade (%)
            </label>

            <input
              value={riskLimit}
              onChange={(e) => setRiskLimit(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/30 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-muted-foreground">
              Trading Enabled
            </label>

            <div className="flex h-12 items-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4">
              <Activity className="mr-2 h-5 w-5 text-emerald-400" />
              <span className="text-emerald-400">Enabled</span>
            </div>
          </div>
        </div>

        <button className="mt-8 flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-black">
          <Save size={18} />
          Save Settings
        </button>
      </div>

      {/* Environment */}
      <div className="rounded-3xl border border-white/10 bg-[#070d19] p-6">
        <h2 className="mb-6 text-xl font-semibold">Environment Information</h2>

        <div className="space-y-4">
          <div className="flex justify-between">
            <span>Environment</span>
            <span className="text-primary">Development</span>
          </div>

          <div className="flex justify-between">
            <span>API Version</span>
            <span>v1</span>
          </div>

          <div className="flex justify-between">
            <span>Exchange</span>
            <span>Binance Futures Testnet</span>
          </div>

          <div className="flex justify-between">
            <span>Trading Enabled</span>
            <span className="text-emerald-400">TRUE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
