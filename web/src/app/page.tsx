"use client";

import { ShieldAlert, HeartPulse, QrCode, Search } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [searchId, setSearchId] = useState("");
  const router = useRouter();

  const handleSearch = () => {
    let id = searchId.trim();
    // Strip "LifeQR-" prefix if user typed it literally
    if (id.toLowerCase().startsWith("lifeqr-")) {
      id = id.substring(7);
    }
    if (id) {
      router.push(`/emergency/${id}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-xl w-full bg-white rounded-[40px] p-10 shadow-2xl shadow-slate-200 border border-slate-100">
        <div className="bg-red-600 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-red-200">
          <ShieldAlert className="text-white w-12 h-12" />
        </div>
        
        <h1 className="text-4xl font-black tracking-tight text-slate-900 mb-4">LifeQR NETWORK</h1>
        <p className="text-slate-500 font-medium text-lg leading-relaxed mb-10">
          Digital Emergency Profile System. Scan a user's QR code to view life-saving medical data and contact their family.
        </p>

        <div className="space-y-4">
          <div className="flex items-center gap-3 bg-slate-50 p-6 rounded-3xl border border-dashed border-slate-300">
            <QrCode className="text-slate-400 w-8 h-8" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm text-left">
              Scan QR on Victim's Phone
            </p>
          </div>

          <div className="relative">
            <input 
              type="text" 
              placeholder="Enter Emergency ID (e.g. LifeQR-XXXX)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full bg-slate-100 border-none rounded-3xl p-6 pl-14 text-slate-900 font-bold focus:ring-2 focus:ring-red-600 transition-all outline-none"
            />
            <Search className="absolute left-6 top-6 text-slate-400 w-6 h-6" />
          </div>

          <button 
            onClick={handleSearch}
            className="w-full bg-slate-900 text-white p-6 rounded-3xl font-black tracking-wide shadow-xl active:scale-95 transition-all"
          >
            SEARCH PROFILE
          </button>
        </div>

        <div className="mt-12 flex items-center justify-center gap-6 text-slate-400 font-bold text-xs tracking-widest uppercase">
          <div className="flex items-center gap-1">
             <HeartPulse className="w-4 h-4 text-red-500" /> Medical
          </div>
          <div className="w-1 h-1 bg-slate-300 rounded-full" />
          <div className="flex items-center gap-1">
             <ShieldAlert className="w-4 h-4 text-red-500" /> Emergency
          </div>
          <div className="w-1 h-1 bg-slate-300 rounded-full" />
          <div className="flex items-center gap-1">
             <QrCode className="w-4 h-4 text-red-500" /> QR Secure
          </div>
        </div>
      </div>

      <footer className="mt-10 text-slate-400 font-medium text-sm">
        &copy; 2026 LifeQR Emergency Network. Saving lives through connectivity.
      </footer>
    </div>
  );
}
