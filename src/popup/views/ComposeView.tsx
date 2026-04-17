import { useState, useEffect, useRef, SetStateAction } from "react";
import { Send, MailCheck, Loader2 } from "lucide-react";
import TemplateSelector from "../components/TemplateSelector";
import StatusBanner from "../components/StatusBanner";

const API_BASE = "http://localhost:8000";

interface ComposeViewProps {
  onViewChange: (view: string) => void;
}

export default function ComposeView({ onViewChange }: ComposeViewProps) {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [detectedEmail, setDetectedEmail] = useState("");
  const [status, setStatus] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const resumeRef = useRef<HTMLInputElement>(null);

  // Load detected email + templates on open
  useEffect(() => {
    // Auto-fill detected email
    chrome.storage.local.get(["detectedEmail"], (data: { detectedEmail: SetStateAction<string>; }) => {
      if (data.detectedEmail) setDetectedEmail(data.detectedEmail);
    });

    // Load templates from backend
    chrome.storage.local.get(["access_token"], async (data: { access_token: any; }) => {
      if (!data.access_token) return;
      try {
        const resp = await fetch(`${API_BASE}/templates/`, {
          headers: { Authorization: `Bearer ${data.access_token}` },
        });
        const result = await resp.json();
        setTemplates(result.templates || []);
      } catch (err) {
        console.error("Failed to load templates:", err);
      }
    });
  }, []);

  const handleTemplateChange = (id: string) => {
    setSelectedTemplate(id);
    const template = templates.find((t: any) => t.id === id);
    if (template) {
      setSubject(template.subject);
      setBody(template.body_html.replace(/<[^>]*>/g, "")); // strip HTML for textarea
    }
  };

  // Convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Save to local history
  const saveToHistory = async (to: string, subject: string) => {
    const result = await chrome.storage.local.get(["sentHistory"]);
    const history: any[] = (result.sentHistory as any[]) || []; // ← fix here
    history.unshift({ to, subject, sentAt: new Date().toISOString() });
    await chrome.storage.local.set({ sentHistory: history.slice(0, 50) });
  };

  const handleSend = async () => {
    if (!to || !subject || !body) {
      setStatus({
        message: "Please fill in all required fields",
        type: "error",
      });
      return;
    }

    setIsSending(true);
    setStatus(null);

    try {
      // Step 1 — get Google OAuth token
      const googleToken = await new Promise<string>((resolve, reject) => {
        chrome.identity.getAuthToken({ interactive: false }, (result: any) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          const token =
            typeof result === "string" ? result : (result as any)?.token;
          if (!token) reject(new Error("No token — please sign in again"));
          else resolve(token);
        });
      });
      // Step 2 — get backend access token
      const storageData = await chrome.storage.local.get(["access_token"]);
      const accessToken = storageData.access_token;
      if (!accessToken) throw new Error("Not signed in");

      // Step 3 — get resume file if selected
      let resumeBase64 = null;
      let resumeFilename = null;
      const file = resumeRef.current?.files?.[0];
      if (file) {
        resumeBase64 = await fileToBase64(file);
        resumeFilename = file.name;
      }

      // Step 4 — call YOUR backend (not Gmail directly)
      // Use same google token for BOTH authorization and sending
      const response = await fetch(`${API_BASE}/email/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${googleToken}`, // ← google token here too
        },
        body: JSON.stringify({
          to,
          subject,
          body_html: `<p>${body.replace(/\n/g, "<br/>")}</p>`,
          google_token: googleToken, // ← same token
          resume_base64: resumeBase64,
          resume_filename: resumeFilename,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Send failed");
      }

      // Step 5 — save to local history
      await saveToHistory(to, subject);

      // Step 6 — show success
      setStatus({ message: `Email sent to ${to}`, type: "success" });
      setTo("");
    } catch (error: any) {
      console.error("Send error:", error);
      setStatus({
        message: error.message || "Failed to send email",
        type: "error",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="p-4 space-y-4 bg-gray-50 min-h-[500px]">
      <StatusBanner
        message={status?.message || ""}
        type={status?.type || "success"}
        onClose={() => setStatus(null)}
      />

      {detectedEmail && (
        <button
          onClick={() => setTo(detectedEmail)}
          className="w-full flex items-center gap-2 p-3 bg-green-50 border border-green-100 rounded-lg text-green-700 text-sm font-medium hover:bg-green-100 transition-colors text-left"
        >
          <MailCheck size={18} />
          <span>
            Email detected: <span className="underline">{detectedEmail}</span> —
            Click to use
          </span>
        </button>
      )}

      <div className="space-y-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            To
          </label>
          <input
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="recruiter@company.com"
            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>

        <TemplateSelector
          templates={templates}
          selectedId={selectedTemplate}
          onChange={handleTemplateChange}
        />

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Email subject"
            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Body
          </label>
          <textarea
            rows={8}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your email here..."
            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
          />
        </div>

        {/* Resume — upload fresh each time */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Attach Resume (PDF)
          </label>
          <input
            ref={resumeRef}
            type="file"
            accept="application/pdf"
            className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
          />
          <p className="text-xs text-gray-400 mt-1">
            Optional — upload fresh each time
          </p>
        </div>

        <button
          onClick={handleSend}
          disabled={isSending}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white rounded-lg py-3 font-semibold hover:bg-blue-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed active:scale-95"
        >
          {isSending ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              <Send size={18} />
              Send Email
            </>
          )}
        </button>
      </div>
    </div>
  );
}