import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import TodoService from "@/Services/todo.service";

export default function UnifiedAgenda() {
  const accessToken = useSelector((state) => state.auth.accessToken);
  const [items, setItems] = useState([]);
  useEffect(() => {
    let active = true;
    const start = new Date(); start.setHours(0,0,0,0);
    const end = new Date(); end.setDate(end.getDate()+7); end.setHours(23,59,59,999);
    TodoService.getAgenda(start.toISOString(), end.toISOString(), accessToken)
      .then((data) => { if (active) setItems(data.slice(0, 8)); })
      .catch((error) => console.error("Unable to load agenda", error));
    return () => { active = false; };
  }, [accessToken]);
  return <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#151a24]">
    <div className="mb-3 flex items-center justify-between"><div><p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">Your schedule</p><h2 className="text-lg font-semibold text-slate-900 dark:text-white">Upcoming agenda</h2></div><Link to="calendar" className="text-xs font-semibold text-blue-600 hover:underline">Open calendar</Link></div>
    {items.length ? <div className="space-y-2">{items.map((item) => <div key={`${item.type}-${item._id}`} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-white/[0.04]"><span className={`h-2 w-2 rounded-full ${item.type === "task" ? "bg-violet-500" : "bg-blue-500"}`} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{item.title}</p><p className="text-[11px] text-slate-500">{new Date(item.startDate).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p></div><span className="text-[10px] font-semibold uppercase text-slate-500">{item.type}</span></div>)}</div> : <p className="py-5 text-center text-sm text-slate-500">Nothing scheduled for the next 7 days.</p>}
  </section>;
}
