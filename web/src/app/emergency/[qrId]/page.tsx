"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getPublicProfile } from "@/services/api";
import { 
  HeartPulse, 
  Phone, 
  ShieldAlert, 
  Stethoscope, 
  Pill, 
  PhoneCall, 
  MapPin, 
  AlertTriangle 
} from "lucide-react";
import { motion } from "framer-motion";

export default function EmergencyProfilePage() {
  const { qrId } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (qrId) {
      fetchData();
    }
  }, [qrId]);

  const fetchData = async () => {
    try {
      console.log('Fetching profile for qrId:', qrId);
      const result = await getPublicProfile(qrId as string);
      console.log('Fetch result:', result);
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.message);
      }
    } catch (err: any) {
      console.error('Fetch error details:', err.message, err.response?.data);
      setError("Failed to fetch emergency profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <HeartPulse className="text-red-600 w-8 h-8 animate-bounce" />
          </div>
          <p className="text-slate-500 font-medium">Loading Medical Data...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md">
          <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Profile Not Found</h1>
          <p className="text-slate-600 mb-6">{error || "The requested emergency ID does not exist."}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-100"
          >
            Retry Scan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header Banner */}
      <div className="bg-red-600 text-white p-6 pb-12 rounded-b-[40px] shadow-2xl">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tighter">EMERGENCY PROFILE</h1>
            <p className="text-red-100 font-medium flex items-center gap-1">
              <ShieldAlert className="w-4 h-4" /> LifeQR Safe Identity
            </p>
          </div>
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
             <Stethoscope className="w-8 h-8 text-white" />
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 -mt-8 space-y-6">
        
        {/* Core Info Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200 border border-slate-100"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-3xl font-bold text-slate-800">
              {data.name?.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{data.name}</h2>
              <p className="text-slate-500 font-medium">Age: {data.age} years</p>
            </div>
            <div className="ml-auto bg-red-50 px-4 py-2 rounded-2xl border border-red-100">
              <p className="text-xs font-bold text-red-400 uppercase tracking-widest text-center">Blood</p>
              <p className="text-2xl font-black text-red-600 text-center">{data.bloodGroup || "N/A"}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldAlert className="w-5 h-5 text-orange-600" />
                  <p className="text-sm font-bold text-orange-900">ALLERGIES</p>
                </div>
                <p className="text-orange-800 font-medium">{data.medicalProfile?.allergies || "No known allergies"}</p>
             </div>
             <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-blue-600" />
                  <p className="text-sm font-bold text-blue-900">CHRONIC DISEASES</p>
                </div>
                <p className="text-blue-800 font-medium">{data.medicalProfile?.diseases || "None reported"}</p>
             </div>
          </div>
        </motion.div>

        {/* Medicines Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200"
        >
          <div className="flex items-center gap-3 mb-4">
             <div className="bg-green-100 p-2 rounded-lg">
                <Pill className="text-green-600 w-6 h-6" />
             </div>
             <h3 className="text-lg font-bold text-slate-900 uppercase tracking-wide">Current Medications</h3>
          </div>
          <p className="text-slate-600 leading-relaxed font-medium">
             {data.medicalProfile?.currentMedicines || "Not currently taking any medicines."}
          </p>
        </motion.div>

        {/* Emergency Contacts */}
        <section className="space-y-4">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Emergency Contacts</h3>
          {data.emergencyContacts?.map((contact: any, idx: number) => (
             <motion.div 
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + (idx * 0.1) }}
              className="bg-white rounded-3xl p-5 flex items-center justify-between shadow-lg shadow-slate-100 border border-slate-50"
             >
                <div>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{contact.relation}</p>
                   <p className="text-lg font-bold text-slate-900">{contact.name}</p>
                   <p className="text-slate-500 font-medium underline">{contact.phone}</p>
                </div>
                <a 
                  href={`tel:${contact.phone}`}
                  className="bg-red-600 w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg shadow-red-200 active:scale-95 transition-transform"
                >
                   <PhoneCall className="text-white w-7 h-7" />
                </a>
             </motion.div>
          ))}
        </section>

        {/* Doctor & Hospital */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-900 rounded-3xl p-6 text-white"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Stethoscope className="w-5 h-5 text-red-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Preferred Hospital</p>
                    <p className="font-bold">{data.medicalProfile?.hospitalPref || "General Emergency"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-red-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Personal Doctor</p>
                    <p className="font-bold">{data.medicalProfile?.doctorName || "Not assigned"}</p>
                  </div>
                </div>
            </div>
            {data.medicalProfile?.doctorPhone && (
              <a 
                href={`tel:${data.medicalProfile.doctorPhone}`}
                className="bg-slate-800 p-4 rounded-2xl border border-slate-700"
              >
                <Phone className="w-6 h-6 text-red-500" />
              </a>
            )}
          </div>
        </motion.div>

        {/* Global Emergency Actions */}
        <div className="grid grid-cols-2 gap-4 pt-4">
           <a 
            href="tel:108"
            className="bg-white border-2 border-slate-200 p-4 rounded-3xl flex flex-col items-center justify-center gap-2 group transition-all hover:border-red-600"
           >
              <div className="bg-slate-50 p-3 rounded-full group-hover:bg-red-50">
                 <MapPin className="text-slate-600 w-6 h-6 group-hover:text-red-600" />
              </div>
              <p className="font-bold text-slate-900">Call Ambulance</p>
              <p className="text-2xl font-black text-red-600">108</p>
           </a>
           <a 
            href="tel:112"
            className="bg-white border-2 border-slate-200 p-4 rounded-3xl flex flex-col items-center justify-center gap-2 group transition-all hover:border-blue-600"
           >
              <div className="bg-slate-50 p-3 rounded-full group-hover:bg-blue-50">
                 <ShieldAlert className="text-slate-600 w-6 h-6 group-hover:text-blue-600" />
              </div>
              <p className="font-bold text-slate-900">Call Helpline</p>
              <p className="text-2xl font-black text-blue-600">112</p>
           </a>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="max-w-2xl mx-auto px-6 py-10 text-center">
         <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 font-mono">End of Secure Profile</p>
         <p className="text-[10px] text-slate-400 leading-relaxed italic">
          This data is provided by the LifeQR Emergency Network. The user has authorized the display of this information for life-saving purposes only.
         </p>
      </div>
    </div>
  );
}

function User(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}
