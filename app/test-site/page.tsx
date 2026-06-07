"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Download,
  Filter,
  Package,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  SlidersHorizontal,
  Trash2,
  UserPlus
} from "lucide-react";

type LogEntry = {
  label: string;
  status: number;
  payload: unknown;
};

const customers = [
  { id: "cus_1001", name: "Asha Mehta", company: "Northstar Retail", tier: "Gold", health: "Active", value: "$18.4k" },
  { id: "cus_1002", name: "Noah Carter", company: "Orbit Foods", tier: "Silver", health: "At risk", value: "$5.2k" },
  { id: "cus_1003", name: "Mira Iyer", company: "Blue Pine Labs", tier: "Platinum", health: "Active", value: "$43.1k" },
  { id: "cus_1004", name: "Leo Brooks", company: "Harbor Supply", tier: "Bronze", health: "New", value: "$1.8k" }
];

const orders = [
  { id: "ord_2401", item: "Ergo chair bundle", status: "Packed", owner: "Asha Mehta", amount: "$1,840" },
  { id: "ord_2402", item: "Office pantry kit", status: "Payment pending", owner: "Noah Carter", amount: "$520" },
  { id: "ord_2403", item: "Standing desk set", status: "Dispatched", owner: "Mira Iyer", amount: "$4,310" }
];

export default function TestSitePage() {
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState(customers[0]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    tier: "Gold",
    budget: 2500,
    urgent: false,
    notes: ""
  });

  const visibleCustomers = useMemo(
    () =>
      customers.filter((customer) => {
        const matchesQuery = `${customer.name} ${customer.company}`
          .toLowerCase()
          .includes(query.toLowerCase());
        const matchesSegment = segment === "all" || customer.tier === segment;
        return matchesQuery && matchesSegment;
      }),
    [query, segment]
  );

  async function request(label: string, path: string, init?: RequestInit) {
    setBusyAction(label);
    const response = await fetch(path, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...init?.headers
      }
    });
    const payload = await response.json();
    setLogs((current) => [{ label, status: response.status, payload }, ...current].slice(0, 8));
    setBusyAction(null);
    return payload;
  }

  async function searchCustomers(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await request(
      "Search customers",
      `/api/test-site/customers?q=${encodeURIComponent(query)}&segment=${encodeURIComponent(segment)}`
    );
  }

  async function createCustomer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await request("Create customer", "/api/test-site/customers", {
      method: "POST",
      body: JSON.stringify(form)
    });
    setDrawerOpen(false);
  }

  async function updateCustomerHealth(status: string) {
    await request("Update customer health", "/api/test-site/customers", {
      method: "PATCH",
      body: JSON.stringify({ id: selectedCustomer.id, status })
    });
  }

  async function createOrder() {
    await request("Create order", "/api/test-site/orders", {
      method: "POST",
      body: JSON.stringify({
        customerId: selectedCustomer.id,
        item: "Workspace starter pack",
        quantity: 3,
        priority: form.urgent ? "urgent" : "normal"
      })
    });
  }

  async function updateOrder(orderId: string, status: string) {
    await request("Update order status", "/api/test-site/orders", {
      method: "PATCH",
      body: JSON.stringify({ id: orderId, status, note: "Updated from operations board" })
    });
  }

  async function openTicket() {
    await request("Open support ticket", "/api/test-site/tickets", {
      method: "POST",
      body: JSON.stringify({
        customerId: selectedCustomer.id,
        subject: "Delivery follow-up",
        priority: form.urgent ? "high" : "medium"
      })
    });
  }

  async function exportReport() {
    await request("Export report", `/api/test-site/reports?format=csv&range=30d`);
  }

  async function deleteCustomer() {
    await request("Delete customer", "/api/test-site/customers", {
      method: "DELETE",
      body: JSON.stringify({ id: selectedCustomer.id })
    });
  }

  return (
    <main className="min-h-screen bg-[#F4F7FB] text-ink">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase text-brand">Acme Ops Console</p>
            <h1 className="mt-1 text-2xl font-semibold">Customer operations</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => request("Refresh orders", "/api/test-site/orders")} className="btn-secondary">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
            <button onClick={exportReport} className="btn-secondary">
              <Download className="h-4 w-4" />
              Export
            </button>
            <button onClick={() => setDrawerOpen(true)} className="btn-primary">
              <UserPlus className="h-4 w-4" />
              New customer
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-6 py-6 xl:grid-cols-[280px_1fr_360px]">
        <aside className="space-y-5">
          <section className="panel">
            <h2 className="panel-title">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </h2>
            <form onSubmit={searchCustomers} className="mt-4 space-y-4">
              <label className="field">
                <span>Search</span>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
                  <input value={query} onChange={(event) => setQuery(event.target.value)} className="input pl-9" placeholder="Name or company" />
                </div>
              </label>
              <label className="field">
                <span>Segment</span>
                <select value={segment} onChange={(event) => setSegment(event.target.value)} className="input">
                  <option value="all">All segments</option>
                  <option value="Bronze">Bronze</option>
                  <option value="Silver">Silver</option>
                  <option value="Gold">Gold</option>
                  <option value="Platinum">Platinum</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-muted">
                <input type="checkbox" checked={form.urgent} onChange={(event) => setForm({ ...form, urgent: event.target.checked })} />
                Priority only
              </label>
              <button className="btn-primary w-full" type="submit">
                <Filter className="h-4 w-4" />
                Apply filters
              </button>
            </form>
          </section>

          <section className="panel">
            <h2 className="panel-title">
              <BarChart3 className="h-4 w-4" />
              Metrics
            </h2>
            <div className="mt-4 grid gap-3">
              <Metric label="Open pipeline" value="$68.2k" />
              <Metric label="At-risk accounts" value="7" />
              <Metric label="Orders today" value="18" />
            </div>
          </section>
        </aside>

        <section className="space-y-5">
          <div className="grid gap-4 md:grid-cols-4">
            {["Active", "Pending", "Escalated", "Resolved"].map((status, index) => (
              <button key={status} onClick={() => updateCustomerHealth(status)} className="panel text-left transition hover:border-brand">
                <p className="text-sm text-muted">{status}</p>
                <p className="mt-2 text-2xl font-semibold">{[42, 9, 3, 128][index]}</p>
              </button>
            ))}
          </div>

          <section className="overflow-hidden rounded-md border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-semibold">Customers</h2>
              <span className="text-sm text-muted">{visibleCustomers.length} shown</span>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-panel text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3">Health</th>
                  <th className="px-4 py-3">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visibleCustomers.map((customer) => (
                  <tr key={customer.id} onClick={() => setSelectedCustomer(customer)} className="cursor-pointer hover:bg-panel">
                    <td className="px-4 py-4 font-medium">{customer.name}</td>
                    <td className="px-4 py-4 text-muted">{customer.company}</td>
                    <td className="px-4 py-4">{customer.tier}</td>
                    <td className="px-4 py-4">
                      <span className="rounded-md bg-[#EAFBF4] px-2 py-1 text-xs font-semibold text-mint">{customer.health}</span>
                    </td>
                    <td className="px-4 py-4">{customer.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="panel">
            <div className="flex items-center justify-between">
              <h2 className="panel-title">
                <Package className="h-4 w-4" />
                Orders
              </h2>
              <button onClick={createOrder} className="btn-secondary">
                <Plus className="h-4 w-4" />
                Create order
              </button>
            </div>
            <div className="mt-4 grid gap-3">
              {orders.map((order) => (
                <div key={order.id} className="grid gap-3 rounded-md border border-line p-3 md:grid-cols-[1fr_auto]">
                  <div>
                    <p className="font-medium">{order.item}</p>
                    <p className="mt-1 text-sm text-muted">{order.owner} - {order.amount} - {order.status}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => updateOrder(order.id, "Packed")} className="icon-btn" title="Pack order">
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                    <button onClick={() => updateOrder(order.id, "Escalated")} className="icon-btn" title="Escalate order">
                      <AlertCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </section>

        <aside className="space-y-5">
          <section className="panel">
            <h2 className="panel-title">Selected customer</h2>
            <div className="mt-4 space-y-3 text-sm">
              <p className="text-xl font-semibold">{selectedCustomer.name}</p>
              <p className="text-muted">{selectedCustomer.company}</p>
              <label className="field">
                <span>Account note</span>
                <textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} className="input min-h-24" placeholder="Next action or context" />
              </label>
              <label className="field">
                <span>Budget</span>
                <input type="range" min="500" max="10000" step="250" value={form.budget} onChange={(event) => setForm({ ...form, budget: Number(event.target.value) })} />
                <span className="text-muted">${form.budget}</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={openTicket} className="btn-secondary">
                  <Send className="h-4 w-4" />
                  Open ticket
                </button>
                <button onClick={deleteCustomer} className="btn-danger">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          </section>

          <section className="panel">
            <h2 className="panel-title">Activity log</h2>
            <div className="mt-4 space-y-3">
              {busyAction ? <p className="text-sm text-brand">{busyAction}...</p> : null}
              {logs.length === 0 ? <p className="text-sm text-muted">No requests yet.</p> : null}
              {logs.map((log, index) => (
                <div key={`${log.label}-${index}`} className="rounded-md bg-panel p-3 text-xs">
                  <div className="flex justify-between gap-3">
                    <span className="font-semibold">{log.label}</span>
                    <span>{log.status}</span>
                  </div>
                  <pre className="mt-2 max-h-28 overflow-auto whitespace-pre-wrap text-muted">
                    {JSON.stringify(log.payload, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 px-4">
          <form onSubmit={createCustomer} className="w-full max-w-xl rounded-md bg-white p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">New customer</h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="icon-btn">x</button>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <TextField label="Name" value={form.name} onChange={(name) => setForm({ ...form, name })} />
              <TextField label="Email" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} />
              <TextField label="Company" value={form.company} onChange={(company) => setForm({ ...form, company })} />
              <label className="field">
                <span>Tier</span>
                <select value={form.tier} onChange={(event) => setForm({ ...form, tier: event.target.value })} className="input">
                  <option>Bronze</option>
                  <option>Silver</option>
                  <option>Gold</option>
                  <option>Platinum</option>
                </select>
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerOpen(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">
                <Save className="h-4 w-4" />
                Save customer
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-panel p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}

function TextField({
  label,
  type = "text",
  value,
  onChange
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input required type={type} value={value} onChange={(event) => onChange(event.target.value)} className="input" />
    </label>
  );
}
