
import { useState } from "react";
import {
  LayoutDashboard,
  Ticket,
  BookOpen,
  Search,
  FileText,
  MessageSquare,
  Settings,
  Bell,
  Upload,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Menu,
  X,
  Sparkles,
  ChevronRight,
  Activity,
  FileUp,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const API_BASE = "https://backend-three-virid-82.vercel.app";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Support Tickets", icon: Ticket },
  { name: "Knowledge Base", icon: BookOpen },
  { name: "Gap Detection", icon: Search },
  { name: "Generated Articles", icon: FileText },
  { name: "FAQ Generator", icon: MessageSquare },
];

const chartData = [
  { day: "Mon", tickets: 0, gaps: 0 },
  { day: "Tue", tickets: 0, gaps: 0 },
  { day: "Wed", tickets: 0, gaps: 0 },
  { day: "Thu", tickets: 0, gaps: 0 },
  { day: "Fri", tickets: 0, gaps: 0 },
  { day: "Sat", tickets: 0, gaps: 0 },
  { day: "Sun", tickets: 0, gaps: 0 },
];

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "blue",
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-5 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">
          {title}
        </span>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <div className="text-3xl font-bold text-slate-900">
        {value}
      </div>

      <p className="mt-2 text-xs text-slate-400">
        {description}
      </p>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <Icon size={25} />
      </div>

      <h3 className="font-semibold text-slate-800">
        {title}
      </h3>

      <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
        {description}
      </p>
    </div>
  );
}

function App() {
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [ticketResult, setTicketResult] = useState(null);

  const [apiStatus, setApiStatus] = useState("Checking backend...");

  const [clusterResult, setClusterResult] = useState(null);
  const [clustering, setClustering] = useState(false);
  const [clusterError, setClusterError] = useState("");

  const [kbComparisonResult, setKbComparisonResult] = useState(null);
  const [kbComparing, setKbComparing] = useState(false);
  const [kbComparisonError, setKbComparisonError] = useState("");

  const [queryLogResult, setQueryLogResult] = useState(null);
const [queryLogLoading, setQueryLogLoading] = useState(false);
const [queryLogError, setQueryLogError] = useState("");

  const [articleResult, setArticleResult] = useState(null);
  const [generatingArticle, setGeneratingArticle] = useState(false);
  const [articleError, setArticleError] = useState("");

  const [faqResult, setFaqResult] = useState(null);
  const [generatingFaqs, setGeneratingFaqs] = useState(false);
  const [faqError, setFaqError] = useState("");

  const changePage = (page) => {
    setActive(page);
    setMobileOpen(false);
  };

  // Upload support tickets

  const uploadTickets = async (file) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setUploadError("Please select a CSV file.");
      return;
    }

    setSelectedFile(file);
    setUploadError("");
    setUploading(true);

    setTicketResult(null);
    setClusterResult(null);
    setKbComparisonResult(null);
    setArticleResult(null);
    setFaqResult(null);

    setQueryLogResult(null);
    setQueryLogError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_BASE}/upload/tickets`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Ticket upload failed.");
      }

      setTicketResult(data);
      setUploadError("");
    } catch (error) {
      setUploadError(
        `${error.message}. Make sure the FastAPI server is running at ${API_BASE}.`
      );
    } finally {
      setUploading(false);
    }
  };

  // Analyze customer question clusters

  const analyzeClusters = async () => {
    if (!selectedFile) {
      setClusterError("Please upload a ticket CSV first.");
      return;
    }

    setClustering(true);
    setClusterError("");
    setClusterResult(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(`${API_BASE}/analyze/clusters`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Clustering failed.");
      }

      setClusterResult(data);
    } catch (error) {
      setClusterError(error.message);
    } finally {
      setClustering(false);
    }
  };

  // Compare questions with the knowledge base

  const analyzeKBComparison = async () => {
    if (!selectedFile) {
      setKbComparisonError("Please upload a ticket CSV first.");
      return;
    }

    setKbComparing(true);
    setKbComparisonError("");
    setKbComparisonResult(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        `${API_BASE}/analyze/kb-comparison`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Knowledge base comparison failed."
        );
      }

      setKbComparisonResult(data);
    } catch (error) {
      setKbComparisonError(error.message);
    } finally {
      setKbComparing(false);
    }
  };

  const analyzeQueryLogs = async () => {
  if (!selectedFile) {
    setQueryLogError("Please upload a ticket CSV first.");
    return;
  }

  setQueryLogLoading(true);
  setQueryLogError("");
  setQueryLogResult(null);

  const formData = new FormData();
  formData.append("file", selectedFile);

  try {
    const response = await fetch(`${API_BASE}/analyze/query-logs`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Query-log analysis failed.");
    }

    setQueryLogResult(data);
  } catch (error) {
    setQueryLogError(error.message);
  } finally {
    setQueryLogLoading(false);
  }
};

  // Generate knowledge base article

  const generateArticle = async () => {
    if (!selectedFile) {
      setArticleError("Please upload a ticket CSV first.");
      return;
    }

    setGeneratingArticle(true);
    setArticleError("");
    setArticleResult(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        `${API_BASE}/generate/article`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Article generation failed.");
      }

      setArticleResult(data);
    } catch (error) {
      setArticleError(error.message);
    } finally {
      setGeneratingArticle(false);
    }
  };

  // Generate FAQs

  const generateFAQs = async () => {
    if (!selectedFile) {
      setFaqError("Please upload a ticket CSV first.");
      return;
    }

    setGeneratingFaqs(true);
    setFaqError("");
    setFaqResult(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        `${API_BASE}/generate/faqs`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "FAQ generation failed.");
      }

      setFaqResult(data);
    } catch (error) {
      setFaqError(error.message);
    } finally {
      setGeneratingFaqs(false);
    }
  };

  // Check backend connection

  const checkBackend = async () => {
    try {
      const response = await fetch(`${API_BASE}/health`);

      if (!response.ok) {
        throw new Error("Backend health check failed");
      }

      const data = await response.json();

      setApiStatus(
        data.status === "healthy" ? "Connected" : "Unavailable"
      );
    } catch {
      setApiStatus("Offline");
    }
  };

  // Dashboard page

  const renderDashboard = () => (
    <>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="mb-1 text-sm text-slate-500">
            Welcome back, Admin 👋
          </p>

          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Knowledge Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Upload resolved support tickets to begin identifying knowledge gaps.
          </p>
        </div>

        <button
          onClick={() => changePage("Gap Detection")}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          <Sparkles size={17} />
          Analyze Knowledge Gaps
          <ChevronRight size={17} />
        </button>
      </div>

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Tickets Analyzed"
          value={ticketResult ? ticketResult.total_tickets : "—"}
          description="From the latest uploaded CSV"
          icon={Ticket}
          tone="blue"
        />

        <StatCard
          title="KB Unhelpful"
          value={ticketResult ? ticketResult.unhelpful_kb_tickets : "—"}
          description="Tickets marked as not helpful"
          icon={AlertTriangle}
          tone="orange"
        />

        <StatCard
          title="High Handle Time"
          value={ticketResult ? ticketResult.high_handle_time_tickets : "—"}
          description={`Above ${
            ticketResult?.handle_time_threshold_minutes ?? 20
          } minutes`}
          icon={Clock3}
          tone="purple"
        />

        <StatCard
          title="Flagged Tickets"
          value={ticketResult ? ticketResult.flagged_tickets : "—"}
          description="Unique tickets needing review"
          icon={Activity}
          tone="green"
        />
      </div>

      <div className="mb-7 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 xl:col-span-2">
          <div className="mb-5">
            <h3 className="font-bold text-slate-900">
              Support Activity
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Weekly chart will be populated when date-wise ticket analytics are added.
            </p>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e9edf3"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar
                  dataKey="tickets"
                  fill="#3b82f6"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="gaps"
                  fill="#f59e0b"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-center text-xs text-slate-400">
            No weekly data yet — upload a ticket file to begin.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Upload size={19} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Upload Tickets
              </h3>
              <p className="text-xs text-slate-400">
                CSV file supported
              </p>
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-200 p-6 text-center transition hover:border-blue-400">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <FileUp size={22} />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              Click to choose a CSV file
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Required ticket columns must be present
            </p>

            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) =>
                uploadTickets(event.target.files?.[0])
              }
            />
          </label>

          {selectedFile && (
            <p className="mt-3 break-all text-xs text-slate-600">
              Selected: {selectedFile.name}
            </p>
          )}

          {uploading && (
            <p className="mt-3 flex items-center gap-2 text-sm text-blue-600">
              <LoaderCircle className="animate-spin" size={16} />
              Uploading and analyzing...
            </p>
          )}

          {uploadError && (
            <p
              role="alert"
              className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700"
            >
              {uploadError}
            </p>
          )}

          {ticketResult && !uploading && (
            <p className="mt-3 flex items-center gap-2 text-xs font-medium text-green-700">
              <CheckCircle2 size={16} />
              {ticketResult.message}
            </p>
          )}

          <button
            onClick={() => changePage("Support Tickets")}
            className="mt-4 w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            View Ticket Results
            <ArrowUpRight size={15} className="ml-2 inline" />
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="mb-3">
          <h3 className="font-bold text-slate-900">
            Latest Analysis
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Results from your most recent ticket upload
          </p>
        </div>

        {ticketResult ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">
                Total tickets
              </p>
              <p className="mt-1 text-2xl font-bold">
                {ticketResult.total_tickets}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">
                KB unhelpful
              </p>
              <p className="mt-1 text-2xl font-bold">
                {ticketResult.unhelpful_kb_tickets}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">
                Flagged unique tickets
              </p>
              <p className="mt-1 text-2xl font-bold">
                {ticketResult.flagged_tickets}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No ticket file has been analyzed yet.
          </p>
        )}
      </div>
    </>
  );

  // Support tickets page

  const renderTickets = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Support Tickets
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Upload a resolved-ticket CSV and review the backend analysis.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-200 p-8 text-center hover:border-blue-400">
          <Upload className="mb-3 text-blue-600" size={28} />

          <span className="font-semibold text-slate-700">
            Choose ticket CSV
          </span>

          <span className="mt-1 text-xs text-slate-400">
            The file is sent to your FastAPI backend.
          </span>

          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(event) =>
              uploadTickets(event.target.files?.[0])
            }
          />
        </label>

        {selectedFile && (
          <p className="mt-3 text-sm text-slate-600">
            Selected: {selectedFile.name}
          </p>
        )}

        {uploading && (
          <p className="mt-3 text-sm text-blue-600">
            Uploading...
          </p>
        )}

        {uploadError && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {uploadError}
          </p>
        )}
      </div>

      {ticketResult ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total tickets"
              value={ticketResult.total_tickets}
              description="Rows read from CSV"
              icon={Ticket}
            />

            <StatCard
              title="KB unhelpful"
              value={ticketResult.unhelpful_kb_tickets}
              description="Marked no / unhelpful"
              icon={BookOpen}
              tone="orange"
            />

            <StatCard
              title="High handle time"
              value={ticketResult.high_handle_time_tickets}
              description={`Over ${ticketResult.handle_time_threshold_minutes} minutes`}
              icon={Clock3}
              tone="purple"
            />

            <StatCard
              title="Flagged unique"
              value={ticketResult.flagged_tickets}
              description="Union of both conditions"
              icon={AlertTriangle}
              tone="green"
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-5">
              <h2 className="font-bold text-slate-900">
                Ticket preview
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                First five rows returned by the API
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Ticket ID</th>
                    <th className="px-4 py-3">Customer question</th>
                    <th className="px-4 py-3">Handle time</th>
                    <th className="px-4 py-3">KB helpful</th>
                  </tr>
                </thead>

                <tbody>
                  {ticketResult.preview?.map((ticket, index) => (
                    <tr
                      key={ticket.ticket_id ?? index}
                      className="border-t border-slate-100"
                    >
                      <td className="px-4 py-3 font-medium">
                        {ticket.ticket_id}
                      </td>

                      <td className="max-w-md px-4 py-3">
                        {ticket.customer_question}
                      </td>

                      <td className="px-4 py-3">
                        {ticket.handle_time_minutes} min
                      </td>

                      <td className="px-4 py-3">
                        {String(ticket.kb_helpful)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          icon={Ticket}
          title="No tickets analyzed yet"
          description="Choose a CSV file above. The CSV must include ticket_id, customer_question, agent_notes, resolution_summary, handle_time_minutes and kb_helpful."
        />
      )}
    </div>
  );

// Gap Detection page: Semantic Customer Question Clustering

const renderGapDetection = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold text-slate-900">
        Gap Detection
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Identify repeated customer questions and discover emerging knowledge gaps.
      </p>
    </div>

    {!selectedFile && (
      <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
        Please upload a ticket CSV first from the Support Tickets page.
      </p>
    )}

    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Semantic Question Clustering
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Group similar flagged customer questions using sentence embeddings.
          </p>
        </div>

        <button
          onClick={analyzeClusters}
          disabled={!selectedFile || clustering}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {clustering ? "Analyzing..." : "Analyze Questions"}
        </button>
      </div>

      {clusterError && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {clusterError}
        </p>
      )}
    </div>

    {clusterResult && (
      <>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Flagged Tickets</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {clusterResult.flagged_ticket_count ?? 0}
            </h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Questions Analyzed</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {clusterResult.total_questions ?? 0}
            </h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Identified Clusters</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {clusterResult.number_of_clusters ?? clusterResult.clusters?.length ?? 0}
            </h3>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Similarity Threshold</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {clusterResult.similarity_threshold ?? "N/A"}
            </h3>
          </div>
        </div>

        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Detected Question Themes
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Questions are grouped according to their semantic similarity.
            </p>
          </div>

          {clusterResult.clusters?.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {clusterResult.clusters.map((cluster) => (
                <div
                  key={cluster.cluster_id}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {cluster.theme || `Cluster ${cluster.cluster_id}`}
                    </h3>

                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
                      {cluster.frequency} questions
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      Average Similarity
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {typeof cluster.average_similarity === "number"
                        ? cluster.average_similarity.toFixed(3)
                        : "N/A"}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    {cluster.questions?.map((question, index) => (
                      <p
                        key={index}
                        className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700"
                      >
                        {question}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
              {clusterResult.message || "No question clusters were identified."}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-semibold text-slate-900">
            Clustering Method
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            {clusterResult.clustering_method ||
              "Sentence Transformers + Cosine Similarity"}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Sentence embeddings represent the meaning of customer questions.
            Cosine similarity is used to group semantically related questions.
          </p>
        </div>
      </>
    )}
  </div>
);

  // Knowledge Base page: Comparison results

  const renderKnowledgeBase = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Knowledge Base
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Compare customer questions against existing knowledge base articles and identify missing documentation.
        </p>
        {/* Search Indexing Diagnostics */}
<div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="text-lg font-semibold text-slate-900">
        Search Indexing Diagnostics
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Identify simulated cases where the wrong knowledge base article appears in search results.
      </p>
    </div>

    <button
      onClick={analyzeQueryLogs}
      disabled={!selectedFile || queryLogLoading}
      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {queryLogLoading ? "Analyzing..." : "Analyze Search Indexing"}
    </button>
  </div>

  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
    Note: These are synthetic test search logs generated from support tickets,
    not actual customer search logs.
  </p>

  {queryLogError && (
    <p className="text-sm text-red-600">{queryLogError}</p>
  )}

  {queryLogResult && (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total Queries", queryLogResult.total_queries],
          ["Misindexed", queryLogResult.misindexed],
          ["Correctly Indexed", queryLogResult.correctly_indexed],
          ["No Matching Article", queryLogResult.no_matching_article],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {value ?? 0}
            </p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-3 font-semibold text-slate-900">
          Search Query Results
        </h3>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-187.5 text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Customer Query</th>
                <th className="p-3">Returned Article</th>
                <th className="p-3">Expected Article</th>
                <th className="p-3">Indexing Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {queryLogResult.results?.map((item, index) => (
                <tr key={item.query_id || index}>
                  <td className="p-3">{item.search_query}</td>
                  <td className="p-3">
                    {item.top_result_article || "No result"}
                  </td>
                  <td className="p-3">
                    {item.expected_article || "No known article"}
                  </td>
                  <td className="p-3">
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                      {item.indexing_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )}
</div>
      </div>

      {!selectedFile && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          Please upload a ticket CSV first from the Support Tickets page.
        </p>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Knowledge Base Comparison
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Check whether flagged customer questions are covered by existing knowledge base articles.
            </p>
          </div>

          <button
            onClick={analyzeKBComparison}
            disabled={!selectedFile || kbComparing}
            className="rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
          >
            {kbComparing ? "Comparing..." : "Compare Knowledge Base"}
          </button>
        </div>

        {kbComparisonError && (
          <p className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">
            {kbComparisonError}
          </p>
        )}

        {kbComparisonResult && (
          <div className="mt-6 space-y-5">
            <h3 className="text-xl font-semibold">
              Knowledge Base Comparison Results
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-green-100 p-4">
                <p className="text-sm text-green-700">Covered</p>
                <p className="text-2xl font-bold text-green-800">
                  {kbComparisonResult.covered}
                </p>
              </div>

              <div className="rounded-xl bg-yellow-100 p-4">
                <p className="text-sm text-yellow-700">Incomplete</p>
                <p className="text-2xl font-bold text-yellow-800">
                  {kbComparisonResult.incomplete}
                </p>
              </div>

              <div className="rounded-xl bg-red-100 p-4">
                <p className="text-sm text-red-700">Missing</p>
                <p className="text-2xl font-bold text-red-800">
                  {kbComparisonResult.missing}
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-500">
              Total questions analyzed: {kbComparisonResult.total_questions}
            </p>

            <div className="space-y-3">
              {kbComparisonResult.results?.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-gray-200 p-4"
                >
                  <p className="font-semibold">{item.question}</p>

                  <p className="mt-2 text-sm">
                    Status: <strong>{item.status}</strong>
                  </p>

                  <p className="text-sm text-gray-600">
                    Matched article: {item.matched_article}
                  </p>

                  <p className="text-sm text-gray-600">
                    Similarity: {item.similarity_score}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Generated Articles page

  const renderArticles = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Generated Articles
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Generate and review Markdown articles for identified knowledge gaps.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <button
          onClick={generateArticle}
          disabled={!selectedFile || generatingArticle}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {generatingArticle ? "Generating..." : "Generate KB Article"}
        </button>

        {!selectedFile && (
          <p className="mt-4 text-sm text-amber-700">
            Please upload a ticket CSV first from the Support Tickets page.
          </p>
        )}

        {articleError && (
          <p className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">
            {articleError}
          </p>
        )}

        {articleResult && (
          <div className="mt-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">
              Generated Knowledge Base Article
            </h2>

            <p className="text-sm text-gray-600">
              Total gaps: {articleResult.total_gaps}
              {" | "}
              Missing: {articleResult.missing_count}
              {" | "}
              Incomplete: {articleResult.incomplete_count}
            </p>

            <button
              onClick={() => {
                const blob = new Blob(
                  [articleResult.article],
                  { type: "text/markdown" }
                );

                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");

                link.href = url;
                link.download = "knowledge_base_draft.md";
                link.click();

                URL.revokeObjectURL(url);
              }}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
            >
              Download Markdown Article
            </button>

            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-100 p-4 text-sm">
              {articleResult.article}
            </pre>
          </div>
        )}
      </div>
    </div>
  );

  // FAQ Generator page

  const renderFAQs = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          FAQ Generator
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Generate question-and-answer pairs from identified knowledge gaps.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <button
          onClick={generateFAQs}
          disabled={!selectedFile || generatingFaqs}
          className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
        >
          {generatingFaqs ? "Generating FAQs..." : "Generate FAQs"}
        </button>

        {!selectedFile && (
          <p className="mt-4 text-sm text-amber-700">
            Please upload a ticket CSV first from the Support Tickets page.
          </p>
        )}

        {faqError && (
          <p className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">
            {faqError}
          </p>
        )}

        {faqResult && (
          <div className="mt-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>

            <p className="text-sm text-gray-600">
              Total FAQs Generated: {faqResult.total_faqs}
            </p>

            <button
              onClick={() => {
                const content = faqResult.faqs
                  .map(
                    (faq, index) =>
                      `## ${index + 1}. ${faq.question}\n\n` +
                      `**Answer:** ${faq.answer}\n\n` +
                      `**Status:** ${faq.status}\n\n` +
                      `**Review Required:** ${
                        faq.review_required ? "Yes" : "No"
                      }`
                  )
                  .join("\n\n---\n\n");

                const blob = new Blob(
                  [content],
                  { type: "text/markdown" }
                );

                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");

                link.href = url;
                link.download = "knowledge_base_faqs.md";
                link.click();

                URL.revokeObjectURL(url);
              }}
              className="rounded-lg bg-teal-600 px-4 py-2 text-white hover:bg-teal-700"
            >
              Download FAQs
            </button>

            {faqResult.faqs?.map((faq, index) => (
              <div
                key={index}
                className="rounded-xl border border-gray-200 p-4"
              >
                <h3 className="font-semibold">
                  {index + 1}. {faq.question}
                </h3>

                <p className="mt-3 text-sm text-gray-600">
                  {faq.answer}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs text-yellow-800">
                    {faq.status}
                  </span>

                  {faq.review_required && (
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-xs text-orange-800">
                      Review Required
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Settings page and page navigation

  const renderPage = () => {
    switch (active) {
      case "Dashboard":
        return renderDashboard();

      case "Support Tickets":
        return renderTickets();

      case "Knowledge Base":
        return renderKnowledgeBase();

      case "Gap Detection":
        return renderGapDetection();

      case "Generated Articles":
        return renderArticles();

      case "FAQ Generator":
        return renderFAQs();

      case "Settings":
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Settings
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Backend connection and analysis configuration.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    FastAPI backend
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {API_BASE}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    apiStatus === "Connected"
                      ? "bg-green-50 text-green-700"
                      : "bg-orange-50 text-orange-700"
                  }`}
                >
                  {apiStatus}
                </span>
              </div>

              <button
                onClick={checkBackend}
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw size={15} />
                Check connection
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold text-slate-900">
                High handle-time threshold
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Currently set to 20 minutes in the FastAPI upload endpoint.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Main application layout

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Sparkles className="text-white" size={23} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Ziro KB
            </h1>

            <p className="text-xs text-slate-400">
              Knowledge Intelligence
            </p>
          </div>

          <button
            className="ml-auto lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const selected = active === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => changePage(item.name)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    selected
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={19} />

                  {item.name}

                  {item.name === "Gap Detection" &&
                    ticketResult?.flagged_tickets > 0 && (
                      <span className="ml-auto rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700">
                        {ticketResult.flagged_tickets}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="mb-4 rounded-2xl bg-blue-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-blue-700">
              <Sparkles size={17} />

              <span className="text-sm font-semibold">
                AI Agent Status
              </span>
            </div>

            <p className="mb-3 text-xs text-slate-500">
              Semantic clustering and knowledge gap analysis are available.
            </p>

            <div className="flex items-center gap-2 text-xs font-medium text-green-700">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Frontend initialized
            </div>
          </div>

          <button
            onClick={() => {
              changePage("Settings");
              checkBackend();
            }}
            className={`flex w-full items-center gap-3 rounded-xl p-3 text-sm ${
              active === "Settings"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Settings size={19} />
            Settings
          </button>

          <div className="mt-2 flex items-center gap-3 border-t border-slate-100 pt-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              SA
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Admin User
              </p>

              <p className="text-xs text-slate-400">
                Knowledge Manager
              </p>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {active}
              </h2>

              <p className="hidden text-xs text-slate-400 sm:block">
                Knowledge intelligence / {active}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                changePage("Settings");
                checkBackend();
              }}
              className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"
              aria-label="Check notifications and settings"
            >
              <Bell size={20} />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              SA
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-full p-5 md:p-8">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default App;
