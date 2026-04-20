import React, { useEffect, useMemo, useState } from "react";

// -----------------------------
// Mock product data (replace with real URLs / UPC feeds later)
// -----------------------------
const initialProducts = [
  {
    id: 1,
    name: "Pokemon ETB - Surging Sparks",
    retailer: "Walmart",
    status: "unknown",
    lastChecked: null,
  },
  {
    id: 2,
    name: "Masters of the Universe - He-Man",
    retailer: "Target",
    status: "unknown",
    lastChecked: null,
  },
  {
    id: 3,
    name: "Pokemon Booster Bundle",
    retailer: "Best Buy",
    status: "unknown",
    lastChecked: null,
  },
  {
    id: 4,
    name: "MOTU Masterverse Figure",
    retailer: "GameStop",
    status: "unknown",
    lastChecked: null,
  },
];

const statusColors = {
  in_stock: "text-green-500",
  out_of_stock: "text-red-500",
  unknown: "text-gray-400",
};

// Simulated stock checker (replace with real API calls later)
function fakeCheckStock() {
  const roll = Math.random();
  if (roll > 0.8) return "in_stock";
  if (roll > 0.3) return "out_of_stock";
  return "unknown";
}

export default function RestockDashboard() {
  const [products, setProducts] = useState(initialProducts);
  const [logs, setLogs] = useState([]);
  const [intervalMin, setIntervalMin] = useState(60);
  const [running, setRunning] = useState(false);

  const addLog = (msg) => {
    setLogs((prev) => [
      { time: new Date().toLocaleTimeString(), msg },
      ...prev.slice(0, 50),
    ]);
  };

  const checkAll = () => {
    setProducts((prev) =>
      prev.map((p) => {
        const newStatus = fakeCheckStock();
        const updated = {
          ...p,
          status: newStatus,
          lastChecked: new Date().toLocaleTimeString(),
        };

        if (newStatus === "in_stock") {
          addLog(`🚨 IN STOCK: ${p.name} @ ${p.retailer}`);
        } else {
          addLog(`Checked ${p.name} → ${newStatus}`);
        }

        return updated;
      })
    );
  };

  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => {
      checkAll();
    }, intervalMin * 1000);

    return () => clearInterval(interval);
  }, [running, intervalMin]);

  const grouped = useMemo(() => {
    return {
      in_stock: products.filter((p) => p.status === "in_stock"),
      out_of_stock: products.filter((p) => p.status === "out_of_stock"),
      unknown: products.filter((p) => p.status === "unknown"),
    };
  }, [products]);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* LEFT PANEL */}
      <div className="md:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Restock Monitor Dashboard</h1>

          <button
            onClick={() => setRunning(!running)}
            className={`px-4 py-2 rounded-xl font-semibold ${
              running ? "bg-red-600" : "bg-green-600"
            }`}
          >
            {running ? "Stop" : "Start"}
          </button>
        </div>

        {/* Controls */}
        <div className="bg-gray-900 p-4 rounded-2xl space-y-2">
          <label className="text-sm text-gray-300">
            Check Interval (seconds): {intervalMin}
          </label>
          <input
            type="range"
            min="10"
            max="3600"
            value={intervalMin}
            onChange={(e) => setIntervalMin(Number(e.target.value))}
            className="w-full"
          />
          <button
            onClick={checkAll}
            className="mt-2 px-4 py-2 bg-blue-600 rounded-xl"
          >
            Run Manual Check
          </button>
        </div>

        {/* Product Table */}
        <div className="bg-gray-900 rounded-2xl p-4">
          <h2 className="text-lg font-semibold mb-4">Tracked Products</h2>

          <table className="w-full text-sm">
            <thead className="text-gray-400">
              <tr>
                <th className="text-left">Product</th>
                <th className="text-left">Retailer</th>
                <th className="text-left">Status</th>
                <th className="text-left">Last Checked</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t border-gray-800">
                  <td className="py-2">{p.name}</td>
                  <td>{p.retailer}</td>
                  <td className={statusColors[p.status]}>
                    {p.status.replace("_", " ")}
                  </td>
                  <td className="text-gray-400">{p.lastChecked || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="space-y-6">
        {/* Summary */}
        <div className="bg-gray-900 p-4 rounded-2xl">
          <h2 className="font-semibold mb-2">Status Summary</h2>
          <p className="text-green-400">In Stock: {grouped.in_stock.length}</p>
          <p className="text-red-400">Out of Stock: {grouped.out_of_stock.length}</p>
          <p className="text-gray-400">Unknown: {grouped.unknown.length}</p>
        </div>

        {/* Logs */}
        <div className="bg-gray-900 p-4 rounded-2xl h-[500px] overflow-y-auto">
          <h2 className="font-semibold mb-2">Live Logs</h2>
          <div className="space-y-2 text-xs text-gray-300">
            {logs.map((l, i) => (
              <div key={i} className="border-b border-gray-800 pb-1">
                <span className="text-gray-500">[{l.time}]</span> {l.msg}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
