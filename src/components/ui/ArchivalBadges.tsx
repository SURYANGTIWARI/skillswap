import React from 'react';
import { BookingStatus, FeedbackNotice } from '../../types/skillswap';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  X,
  XCircle,
} from 'lucide-react';

export const StatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
  if (status === 'Booked') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider border border-[#1D4ED8]/30 bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#172554]/60 dark:text-[#93C5FD] dark:border-[#3B82F6]/40">
        <Clock className="w-3 h-3" aria-hidden="true" />
        <span>Booked</span>
      </span>
    );
  }
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider border border-[#047857]/30 bg-[#ECFDF5] text-[#047857] dark:bg-[#064E3B]/50 dark:text-[#6EE7B7] dark:border-[#10B981]/40">
        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wider border border-[#BE123C]/30 bg-[#FFF1F2] text-[#BE123C] dark:bg-[#4C0519]/50 dark:text-[#FDA4AF] dark:border-[#F43F5E]/40">
      <XCircle className="w-3 h-3" aria-hidden="true" />
      <span>Cancelled</span>
    </span>
  );
};

export const SerialStamp: React.FC<{
  label?: string;
  value: string;
  accent?: boolean;
}> = ({ label, value, accent = false }) => {
  return (
    <span
      className={`serial-stamp inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono tabular-nums ${
        accent
          ? 'text-[#B45309] dark:text-[#F59E0B] border-[#B45309]/35 dark:border-[#F59E0B]/35'
          : 'text-[#18181B] dark:text-[#F4F1EA]'
      }`}
    >
      {label && (
        <span className="text-[10px] uppercase tracking-widest text-[#57534E] dark:text-[#9CA3AF]">
          {label}
        </span>
      )}
      <span className="font-semibold">{value}</span>
    </span>
  );
};

export const FeedbackToast: React.FC<{
  notice: FeedbackNotice | null;
  onDismiss: () => void;
}> = ({ notice, onDismiss }) => {
  if (!notice) return null;

  const palette =
    notice.kind === 'error'
      ? 'border-[#BE123C]/45 bg-[#FFF1F2] text-[#881337] dark:bg-[#2A0E15] dark:text-[#FDA4AF] dark:border-[#F43F5E]/45'
      : notice.kind === 'success'
      ? 'border-[#047857]/45 bg-[#ECFDF5] text-[#065F46] dark:bg-[#0B2922] dark:text-[#6EE7B7] dark:border-[#10B981]/45'
      : 'border-[#B45309]/40 bg-[#FDFCF9] text-[#18181B] dark:bg-[#191C1F] dark:text-[#F4F1EA] dark:border-[#F59E0B]/40';

  const Icon =
    notice.kind === 'error'
      ? AlertCircle
      : notice.kind === 'success'
      ? CheckCircle2
      : Info;

  return (
    <div
      role={notice.kind === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 max-w-md border px-4 py-3 shadow-lg transition-all ${palette}`}
    >
      <div className="flex items-start gap-3">
        <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-mono font-bold uppercase tracking-wider">
            {notice.title}
          </p>
          <p className="text-xs mt-1 leading-relaxed opacity-90">
            {notice.detail}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 opacity-70 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-current"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
