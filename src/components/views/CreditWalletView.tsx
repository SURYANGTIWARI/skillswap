import React from 'react';
import { getMemberAccounting, getMemberLedger, useSkillSwap } from '../../context/SkillSwapContext';
import { SerialStamp } from '../ui/ArchivalBadges';
import { formatDateTime } from '../../utils/formatters';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Landmark,
  RotateCcw,
} from 'lucide-react';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const CreditWalletView: React.FC = () => {
  const { state, activeMember } = useSkillSwap();

  const entries = getMemberLedger(state.ledger, activeMember.id);
  const accounting = getMemberAccounting(state.ledger, activeMember.id);

  const totalEarned = entries
    .filter((e) => e.type === 'Earning')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalSpent = entries
    .filter((e) => e.type === 'Booking')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);
  const totalRefunded = entries
    .filter((e) => e.type === 'Refund')
    .reduce((sum, e) => sum + e.amount, 0);

  const handleExportCsv = () => {
    const header = ['Timestamp', 'Type', 'Related ID', 'Description', 'Credit Amount'];
    const rows = entries.map((e) => [
      e.timestamp,
      e.type,
      e.relatedId,
      e.description,
      e.amount > 0 ? `+${e.amount}` : String(e.amount),
    ]);
    const csvContent = [header, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `skillswap-ledger-${activeMember.id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const netSign = accounting.postGrantNet >= 0 ? '+' : '';

  return (
    <div className="space-y-6">
      {/* Accounting Reconciliation Header */}
      <section
        aria-label="Clearinghouse Accounting Reconciliation"
        className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-5 sm:p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#DCD7CC] dark:border-[#2A2E33]">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#0B5D51] dark:text-[#2DD4BF]">
              <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reconciled Time-Credit Clearinghouse Ledger</span>
            </div>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
              {activeMember.name} — Wallet Statement
            </h2>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="btn-shimmer inline-flex items-center gap-2 px-4 py-2 border border-[#0B5D51] dark:border-[#2DD4BF] bg-[#0B5D51] dark:bg-[#2DD4BF] text-white dark:text-[#111315] text-xs font-mono font-bold uppercase tracking-wider self-start lg:self-auto"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export Ledger CSV</span>
          </button>
        </div>

        {/* Mathematical Reconciliation Formula Strip */}
        <div className="mt-5 p-4 border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-sm tabular-nums">
            <span className="text-[#57534E] dark:text-[#9CA3AF]">Starting Credits</span>
            <SerialStamp value={`+${accounting.initialGrant}`} />
            <span className="text-[#57534E] dark:text-[#9CA3AF]">+ Net Ledger</span>
            <SerialStamp
              value={`${netSign}${accounting.postGrantNet}`}
              accent={accounting.postGrantNet !== 0}
            />
            <span className="text-[#57534E] dark:text-[#9CA3AF]">= Current Balance</span>
            <span className="serial-stamp px-3 py-1 text-base font-bold text-[#0B5D51] dark:text-[#2DD4BF] border-[#0B5D51]/50 dark:border-[#2DD4BF]/50">
              {accounting.totalBalance} CR
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#047857] dark:text-[#6EE7B7]">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Ledger Strictly Reconciled</span>
          </div>
        </div>

        {/* Summary Breakdown Grid */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="border border-[#DCD7CC] dark:border-[#2A2E33] p-3 hover:border-[#0B5D51]/40 dark:hover:border-[#2DD4BF]/40 transition-colors">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
              Initial Grant
            </div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#18181B] dark:text-[#F4F1EA]">
              +{accounting.initialGrant} CR
            </div>
          </div>

          <div className="border border-[#DCD7CC] dark:border-[#2A2E33] p-3 hover:border-[#047857]/40 dark:hover:border-[#6EE7B7]/40 transition-colors">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
              Mentor Earnings
            </div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#047857] dark:text-[#6EE7B7]">
              +{totalEarned} CR
            </div>
          </div>

          <div className="border border-[#DCD7CC] dark:border-[#2A2E33] p-3 hover:border-[#BE123C]/40 dark:hover:border-[#FDA4AF]/40 transition-colors">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
              Session Bookings
            </div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#BE123C] dark:text-[#FDA4AF]">
              -{totalSpent} CR
            </div>
          </div>

          <div className="border border-[#DCD7CC] dark:border-[#2A2E33] p-3 hover:border-[#B45309]/40 dark:hover:border-[#F59E0B]/40 transition-colors">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
              Refunds Received
            </div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
              +{totalRefunded} CR
            </div>
          </div>
        </div>
      </section>

      {/* Transaction History Table with Left-Edge Accent Bar Reveal */}
      <section className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F]">
        <div className="px-5 py-3.5 border-b border-[#DCD7CC] dark:border-[#2A2E33] flex items-center justify-between">
          <h3 className="font-serif text-lg font-semibold text-[#18181B] dark:text-[#F4F1EA]">
            Chronological Ledger Entries ({entries.length})
          </h3>
          <span className="text-[11px] font-mono text-[#57534E] dark:text-[#9CA3AF]">
            1 Credit = 1 Peer Exchange Unit
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Related Ref</th>
                <th className="py-2.5 px-4">Particulars</th>
                <th className="py-2.5 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCD7CC] dark:divide-[#2A2E33] text-xs">
              {entries.map((entry, idx) => {
                const isPositive = entry.amount >= 0;
                return (
                  <tr
                    key={entry.id}
                    style={{ animationDelay: `${Math.min(idx * 35, 250)}ms` }}
                    className="stagger-item group relative transition-colors hover:bg-[#0B5D51]/[0.05] dark:hover:bg-[#2DD4BF]/[0.06]"
                  >
                    <td className="py-3 px-4 font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF] whitespace-nowrap border-l-2 border-l-transparent group-hover:border-l-[#0B5D51] dark:group-hover:border-l-[#2DD4BF] transition-colors">
                      {formatDateTime(entry.timestamp)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono font-semibold border ${
                          entry.type === 'Earning'
                            ? 'border-[#047857]/30 bg-[#ECFDF5] text-[#047857] dark:bg-[#064E3B]/40 dark:text-[#6EE7B7]'
                            : entry.type === 'Booking'
                            ? 'border-[#BE123C]/30 bg-[#FFF1F2] text-[#BE123C] dark:bg-[#4C0519]/40 dark:text-[#FDA4AF]'
                            : entry.type === 'Refund'
                            ? 'border-[#B45309]/30 bg-[#FFFBEB] text-[#B45309] dark:bg-[#451A03]/40 dark:text-[#FCD34D]'
                            : 'border-[#0B5D51]/30 bg-[#F0FDFA] text-[#0B5D51] dark:bg-[#0B5D51]/25 dark:text-[#2DD4BF]'
                        }`}
                      >
                        {entry.type === 'Booking' ? (
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        ) : entry.type === 'Refund' ? (
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <ArrowDownLeft className="w-3 h-3" aria-hidden="true" />
                        )}
                        {entry.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <SerialStamp value={entry.relatedId} />
                    </td>
                    <td className="py-3 px-4 text-[#18181B] dark:text-[#F4F1EA]">
                      {entry.description}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                        isPositive
                          ? 'text-[#047857] dark:text-[#6EE7B7]'
                          : 'text-[#BE123C] dark:text-[#FDA4AF]'
                      }`}
                    >
                      {isPositive ? `+${entry.amount}` : entry.amount} CR
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
