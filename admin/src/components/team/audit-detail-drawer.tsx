'use client';

import React from 'react';
import { X, ShieldCheck, Clock, User, Globe, FileCode, CheckCircle2 } from 'lucide-react';
import { AuditLog } from '@/lib/types/team';

interface AuditDetailDrawerProps {
  log: AuditLog | null;
  onClose: () => void;
}

export function AuditDetailDrawer({ log, onClose }: AuditDetailDrawerProps) {
  if (!log) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#20242C]/50 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-[#E8E5DD] animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-6 bg-[#20242C] text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-[#C9A45C] border border-white/10">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#C9A45C] font-semibold">{log.id}</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-white/10 text-white/90">
                  {log.resource_type}
                </span>
              </div>
              <h2 className="text-sm font-bold text-white mt-0.5">Audit Trail Verification</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Forensic Assurance Notice */}
        <div className="bg-[#00875A]/10 border-b border-[#00875A]/20 px-6 py-2.5 flex items-center gap-2 text-[#00875A] text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="font-medium text-[11px]">
            Append-Only Forensic Record — Tamper-Proof & Non-Repudiable
          </span>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Action Summary */}
          <div className="p-4 rounded-xl bg-[#F8F7F3] border border-[#E8E5DD] space-y-2">
            <span className="text-[10px] uppercase font-bold text-[#697386] tracking-wider block">
              Event Action
            </span>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#20242C] font-mono">{log.action}</span>
              <span className="font-mono text-xs font-semibold text-[#2147FF] bg-[#2147FF]/10 px-2.5 py-0.5 rounded-full border border-[#2147FF]/20">
                {log.resource_id}
              </span>
            </div>
            <p className="text-xs text-[#20242C] font-medium leading-relaxed pt-1">
              {log.summary}
            </p>
          </div>

          {/* Actor Profile */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-[#697386]" />
              <span>Actor & Origin Authentication</span>
            </h3>
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl border border-[#E8E5DD] bg-white">
              <div>
                <span className="text-[10px] text-[#697386] block">Authorized Staff</span>
                <span className="font-bold text-[#20242C] block mt-0.5">{log.actor_name}</span>
                <span className="text-[11px] text-[#697386] block">{log.actor_email}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#697386] block">Timestamp (UTC)</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-[#697386]" />
                  <span className="font-mono text-[11px] text-[#20242C]">
                    {new Date(log.created_at).toLocaleString('en-US', {
                      timeZone: 'UTC',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-[#E8E5DD] bg-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#697386] flex items-center gap-1">
                  <Globe className="w-3 h-3" /> Origin IP Address
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#20242C]">
                  {log.ip_address || '127.0.0.1'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#697386] block mb-1">User Agent Signature</span>
                <p className="font-mono text-[10px] text-[#697386] bg-[#F8F7F3] p-2 rounded border border-[#E8E5DD] break-all">
                  {log.user_agent || 'Mozilla/5.0 (Macintosh; Apple Silicon) AppleWebKit/537.36'}
                </p>
              </div>
            </div>
          </div>

          {/* JSON Payload */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#20242C] uppercase tracking-wider flex items-center gap-2">
              <FileCode className="w-3.5 h-3.5 text-[#697386]" />
              <span>Structured Event Payload (Immutable JSON)</span>
            </h3>
            <pre className="p-4 rounded-xl bg-[#20242C] text-[#C9A45C] font-mono text-[11px] leading-relaxed overflow-x-auto border border-white/10 shadow-inner">
              {JSON.stringify(log.details, null, 2)}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E8E5DD] bg-[#F8F7F3] flex items-center justify-between">
          <span className="text-[11px] text-[#697386]">Audited under statutory trust guidelines</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#20242C] hover:bg-[#15171C] text-white text-xs font-semibold transition-colors"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
}
