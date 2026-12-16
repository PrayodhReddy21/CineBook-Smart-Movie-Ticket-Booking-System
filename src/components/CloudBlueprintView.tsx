import { useEffect, useState } from 'react';
import { Copy, Check, Server, Database, Mail, ShieldCheck } from 'lucide-react';
import type { AwsBlueprintFile } from '../types';

export function CloudBlueprintView() {
  const [files, setFiles] = useState<AwsBlueprintFile[]>([]);
  const [selectedId, setSelectedId] = useState<string>('app-py');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/aws-blueprint')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.files) && data.files.length > 0) {
          setFiles(data.files);
          setSelectedId(data.files[0].id);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const activeFile = files.find((f) => f.id === selectedId) || files[0];

  function handleCopy(file: AwsBlueprintFile) {
    navigator.clipboard.writeText(file.content);
    setCopiedId(file.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-zinc-900">
          AWS Cloud Architecture & Flask Blueprint
        </h1>
        <p className="mt-2 text-sm text-zinc-600 max-w-3xl">
          Reference implementation for deploying Movie Magic on Amazon EC2 with Flask, Boto3, Amazon DynamoDB, Amazon SNS email notifications, least-privilege IAM roles, Gunicorn, and Nginx.
        </p>
      </div>

      {/* Architecture Pipeline Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-2">
          <Server className="w-5 h-5 text-[#C81E32]" />
          <h2 className="font-display text-base font-semibold text-zinc-900">
            01. EC2 + Nginx + Gunicorn
          </h2>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Nginx terminates port 80 HTTP traffic and proxies requests over a Unix socket to multi-worker Gunicorn running Flask.
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-2">
          <ShieldCheck className="w-5 h-5 text-[#C81E32]" />
          <h2 className="font-display text-base font-semibold text-zinc-900">
            02. Least-Privilege IAM Role
          </h2>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Instance profile grants scoped DynamoDB table permissions and <span className="font-mono">sns:Publish</span> without static access keys.
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-2">
          <Database className="w-5 h-5 text-[#C81E32]" />
          <h2 className="font-display text-base font-semibold text-zinc-900">
            03. Amazon DynamoDB
          </h2>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Three on-demand tables (<span className="font-mono">MovieMagicUsers</span>, <span className="font-mono">MovieMagicMovies</span>, <span className="font-mono">MovieMagicBookings</span>) with a User GSI.
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-2">
          <Mail className="w-5 h-5 text-[#C81E32]" />
          <h2 className="font-display text-base font-semibold text-zinc-900">
            04. Amazon SNS Email
          </h2>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Confirmed bookings publish formatted ticket receipts to the <span className="font-mono">MovieMagicConfirmations</span> SNS topic.
          </p>
        </div>
      </div>

      {/* Code Viewer */}
      {isLoading ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-8 text-sm text-zinc-500">
          Loading blueprint files...
        </div>
      ) : activeFile ? (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-zinc-200 bg-zinc-50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {files.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedId(file.id)}
                  className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    file.id === activeFile.id
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
                  }`}
                >
                  {file.filename}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleCopy(activeFile)}
              className="px-3 py-1.5 text-xs font-semibold text-zinc-700 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-md transition-colors inline-flex items-center gap-1.5 shrink-0"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy File</span>
                </>
              )}
            </button>
          </div>

          <div className="px-6 py-4 border-b border-zinc-100">
            <h3 className="font-display text-base font-semibold text-zinc-900">
              {activeFile.title}
            </h3>
            <p className="mt-1 text-xs text-zinc-600">{activeFile.summary}</p>
          </div>

          <pre className="p-6 bg-[#0F1117] text-zinc-100 text-xs font-mono overflow-x-auto leading-relaxed">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      ) : null}
    </section>
  );
}
