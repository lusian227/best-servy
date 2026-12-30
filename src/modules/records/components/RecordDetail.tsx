
import React, { useMemo, useState } from 'react';
import {
  X,
  Download,
  Eye,
  Trash2,
  Loader2,
  FileText,
  FileImage,
  FileSpreadsheet,
  FileVideo,
  FileAudio,
  File,
  CalendarDays,
  Clock3,
  Tag,
  Layers3,
  FolderOpen,
  HardDrive,
  User,
  CheckCircle2,
  AlertCircle,
  Paperclip,
} from 'lucide-react';

import { EngineeringRecord } from '../domain/EngineeringRecord';
import { ViewerFactory } from '../viewers/ViewerFactory';

interface RecordDetailProps {
  record: EngineeringRecord | null;
  onClose?: () => void;
  onDownload?: () => void;
  onDelete?: (record: EngineeringRecord) => Promise<void> | void;
}

const formatLabel = (value?: string | null) => {
  if (!value) return 'Not specified';

  return value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const formatDate = (value?: Date | string | null) => {
  if (!value) return 'Not available';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Not available';

  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatFileSize = (size?: number | null) => {
  if (size == null || !Number.isFinite(size) || size < 0) {
    return 'Size unavailable';
  }

  if (size < 1024) return `${size} Bytes`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

const getStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case 'approved':
    case 'active':
    case 'completed':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';

    case 'rejected':
    case 'archived':
    case 'cancelled':
      return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20';

    case 'review':
    case 'under_review':
    case 'pending':
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';

    default:
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
  }
};

const getFileIcon = (mimeType: string, fileName: string) => {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';

  if (mimeType.startsWith('image/') || ['png', 'jpg', 'jpeg', 'svg', 'webp'].includes(extension)) {
    return FileImage;
  }

  if (mimeType.startsWith('video/')) return FileVideo;
  if (mimeType.startsWith('audio/')) return FileAudio;

  if (['xlsx', 'xls', 'csv'].includes(extension)) {
    return FileSpreadsheet;
  }

  if (['pdf', 'doc', 'docx', 'txt'].includes(extension)) {
    return FileText;
  }

  return File;
};

export function RecordDetail({
  record,
  onClose,
  onDownload,
  onDelete,
}: RecordDetailProps) {
  const [showViewer, setShowViewer] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const metadata = record?.metadata || {};

  const attachment = useMemo(() => {
    if (!record) return null;

    const fileName =
      record.fileName ||
      (typeof metadata.originalFileName === 'string'
        ? metadata.originalFileName
        : typeof metadata.fileName === 'string'
          ? metadata.fileName
          : 'Untitled attachment');

    const fileUrl =
      record.storageUrl ||
      (typeof metadata.storageUrl === 'string'
        ? metadata.storageUrl
        : '');

    const fileSize =
      record.fileSize ??
      (typeof metadata.fileSize === 'number'
        ? metadata.fileSize
        : null);

    const mimeType =
      record.mimeType ||
      (typeof metadata.mimeType === 'string'
        ? metadata.mimeType
        : '');

    return {
      fileName,
      fileUrl,
      fileSize,
      mimeType,
      Icon: getFileIcon(mimeType, fileName),
    };
  }, [record, metadata]);

  if (!record) {
    return (
      <div className="flex h-full items-center justify-center bg-white dark:bg-slate-950">
        <p className="text-sm text-slate-500">
          No record selected.
        </p>
      </div>
    );
  }

  const fileCount = Math.max(
    record.fileIds?.length || 0,
    record.fileId ? 1 : 0,
    attachment?.fileUrl ? 1 : 0
  );

  const uploadedBy =
    typeof metadata.uploadedBy === 'string'
      ? metadata.uploadedBy
      : null;

  const uploadedAt =
    typeof metadata.uploadedAt === 'string'
      ? metadata.uploadedAt
      : null;

  const handleDelete = async () => {
    if (!onDelete || isDeleting) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${record.title}"?`
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await onDelete(record);
    } catch (error) {
      console.error('Record deletion failed:', error);
      window.alert('Unable to delete this record. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const FileIcon = attachment?.Icon || File;

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">

      {/* HEADER */}
      <div className="shrink-0 border-b border-slate-200 bg-white px-5 py-5 dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <FolderOpen className="h-4 w-4" />
            Record details
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="Close record details"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <FileText className="h-6 w-6" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="break-words text-lg font-bold leading-snug text-slate-900 dark:text-white">
              {record.title || 'Untitled record'}
            </h2>

            <p className="mt-1 break-all font-mono text-xs text-slate-500">
              {record.recordNumber || record.id}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(String(record.status))}`}
          >
            {formatLabel(String(record.status))}
          </span>

          <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {formatLabel(record.category)}
          </span>

          <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {formatLabel(record.discipline)}
          </span>
        </div>

        {/* ACTIONS */}
        <div className="mt-5 flex flex-wrap gap-2">
          {attachment?.fileUrl && (
            <button
              onClick={() => setShowViewer(true)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Eye className="h-4 w-4" />
              Preview
            </button>
          )}

          {onDownload && (
            <button
              onClick={onDownload}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-4 w-4" />
              Download
            </button>
          )}

          {onDelete && (
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="ml-auto flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Delete
            </button>
          )}
        </div>
      </div>

      {/* SCROLLABLE CONTENT */}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">

        {/* DESCRIPTION */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-400" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Description
            </h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {record.description || 'No description has been provided for this record.'}
            </p>
          </div>
        </section>

        {/* ATTACHMENT */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Paperclip className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Attachments
              </h3>
            </div>

            <span className="text-xs text-slate-500">
              {fileCount} {fileCount === 1 ? 'file' : 'files'}
            </span>
          </div>

          {attachment?.fileUrl ? (
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <FileIcon className="h-6 w-6" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {attachment.fileName}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {attachment.mimeType || 'File'}
                    {' · '}
                    {formatFileSize(attachment.fileSize)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  onClick={() => setShowViewer(true)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Eye className="h-4 w-4" />
                  View file
                </button>

                {onDownload && (
                  <button
                    onClick={onDownload}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center dark:border-slate-700 dark:bg-slate-900">
              <File className="mx-auto h-8 w-8 text-slate-400" />

              <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                No accessible attachment
              </p>

              <p className="mt-1 text-xs text-slate-400">
                This record does not currently have a usable file URL.
              </p>
            </div>
          )}
        </section>

        {/* RECORD INFORMATION */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Layers3 className="h-4 w-4 text-slate-400" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Record information
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Discipline</p>
              <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {formatLabel(record.discipline)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Category</p>
              <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {formatLabel(record.category)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Revision</p>
              <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {record.revision || 'Not specified'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Version</p>
              <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                v{record.version}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Latest version</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {record.isLatest ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Yes
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-amber-500" />
                    No
                  </>
                )}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Owner type</p>
              <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {formatLabel(record.ownerType)}
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Workspace</p>
              <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {record.workspaceId ? 'Linked to a workspace' : 'Not assigned'}
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500">Project</p>
              <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {record.projectId ? 'Linked to a project' : 'Not assigned'}
              </p>
            </div>
          </div>
        </section>

        {/* TAGS */}
        {record.tags && record.tags.length > 0 && (
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Tag className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Tags
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {record.tags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* ACTIVITY */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-slate-400" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Record activity
            </h3>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <CalendarDays className="h-4 w-4" />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Record created
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(record.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Clock3 className="h-4 w-4" />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Last updated
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(record.updatedAt)}
                </p>
              </div>
            </div>

            {uploadedAt && (
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400">
                  <Paperclip className="h-4 w-4" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Attachment uploaded
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(uploadedAt)}
                  </p>
                  {uploadedBy && (
                    <p className="mt-1 text-xs text-slate-400">
                      By {formatLabel(uploadedBy)}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ADDITIONAL FILE INFORMATION */}
        {attachment && (
          <section>
            <div className="mb-3 flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                File information
              </h3>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">File name</span>
                <span className="break-all text-right font-medium text-slate-700 dark:text-slate-300">
                  {attachment.fileName}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">File size</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {formatFileSize(attachment.fileSize)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500">File format</span>
                <span className="break-all text-right font-medium text-slate-700 dark:text-slate-300">
                  {attachment.mimeType || 'Unknown'}
                </span>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* EXISTING FILE VIEWER */}
      {showViewer && attachment?.fileUrl && (
        <ViewerFactory
          fileUrl={attachment.fileUrl}
          fileName={attachment.fileName}
          mimeType={attachment.mimeType || undefined}
          fileSize={attachment.fileSize ?? undefined}
          onClose={() => setShowViewer(false)}
          onDownload={onDownload}
        />
      )}
    </div>
  );
}
