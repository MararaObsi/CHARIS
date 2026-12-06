"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { IssueAttachment, IssueAttachmentUpload } from "@/lib/types";

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function IssueAttachmentPreview({ issueId, attachment }: { issueId: string; attachment: IssueAttachment }) {
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<IssueAttachmentUpload | null>(null);

  async function toggleAttachment() {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (!file) {
      setLoading(true);
      try {
        const result = await api<{ attachment: IssueAttachmentUpload }>(`/issues/${issueId}/attachment`);
        setFile(result.attachment);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not load this attachment.");
        return;
      } finally {
        setLoading(false);
      }
    }
    setExpanded(true);
  }

  return (
    <div className="mt-3 rounded-xl border border-blue-100 bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="break-all text-sm font-semibold text-slate-800">{attachment.fileName}</p>
          <p className="mt-0.5 text-xs text-slate-500">{formatBytes(attachment.sizeBytes)}</p>
        </div>
        <button type="button" onClick={() => void toggleAttachment()} disabled={loading} className="rounded-full border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-50">
          {loading ? "Loading…" : expanded ? "Hide file" : "View file"}
        </button>
      </div>
      {expanded && file && (
        file.mimeType.startsWith("image/")
          ? <Image src={file.dataUrl} alt={file.fileName} width={720} height={540} unoptimized className="mt-3 h-auto max-h-80 w-auto max-w-full rounded-lg border border-slate-200 object-contain" />
          : <a href={file.dataUrl} download={file.fileName} className="mt-3 inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100">Download PDF</a>
      )}
      {expanded && file && <a href={file.dataUrl} download={file.fileName} className="mt-3 inline-flex text-sm font-semibold text-blue-700 hover:underline">Download {attachment.mimeType.startsWith("image/") ? "image" : "PDF"}</a>}
    </div>
  );
}
