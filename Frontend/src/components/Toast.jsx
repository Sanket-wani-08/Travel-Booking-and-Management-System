import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Toast = () => {
  const { toast, clearToast } = useAuth();

  if (!toast) return null;

  const getStyle = () => {
    switch (toast.type) {
      case "error":
        return "bg-rose-50 border-rose-200 text-rose-800";
      case "info":
        return "bg-blue-50 border-blue-200 text-blue-800";
      case "success":
      default:
        return "bg-emerald-50 border-emerald-200 text-emerald-800";
    }
  };

  const getIcon = () => {
    switch (toast.type) {
      case "error":
        return <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />;
      case "info":
        return <Info className="w-5 h-5 text-blue-600 shrink-0" />;
      case "success":
      default:
        return <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />;
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-in fade-in slide-in-from-bottom-5 duration-200 px-4">
      <div
        className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-sm ${getStyle()}`}
      >
        {getIcon()}
        <div className="flex-1 text-sm font-medium leading-relaxed">
          {toast.message}
        </div>
        <button
          onClick={clearToast}
          className="text-slate-400 hover:text-slate-700 transition p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};


