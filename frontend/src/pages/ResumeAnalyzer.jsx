import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UploadCloud,
  FileCheck,
  X,
  Sparkles,
  LoaderCircle,
  ChevronDown,
  BriefcaseBusiness,
} from "lucide-react";

// Change this if your jobs page uses a different route
const JOBS_PAGE = "/recommendations";

function ResumeAnalyzer() {
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  // Handle resume upload
  function handleFileChange(event) {
    const file = event.target.files[0];

    if (!file) return;

    // Clear previous resume data when selecting another file
    sessionStorage.removeItem("resumeSkills");

    setResult(null);
    setError("");

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    const validExtension = /\.(pdf|docx)$/i.test(file.name);

    // Validate file type
    if (!validExtension || !allowedTypes.includes(file.type)) {
      setError("Please upload a PDF or DOCX file.");
      setResume(null);
      event.target.value = "";
      return;
    }

    // Validate file size (5 MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      setResume(null);
      event.target.value = "";
      return;
    }

    setResume(file);
  }

  // Remove uploaded resume
  function removeResume() {
    setResume(null);
    setResult(null);
    setError("");

    // Remove saved resume skills
    sessionStorage.removeItem("resumeSkills");
  }

  // Analyze uploaded resume
  async function handleAnalyze() {
    if (!resume) {
      setError("Please upload a resume first.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setResult(null);

    // Remove old skills while analyzing a new resume
    sessionStorage.removeItem("resumeSkills");

    try {
      const formData = new FormData();
      formData.append("file", resume);

      const response = await fetch("http://127.0.0.1:8000/resume/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Resume analysis failed."
        );
      }

      // Save skills only after successful analysis
      const extractedSkills = Array.isArray(data.skills) ? data.skills : [];

      sessionStorage.setItem("resumeSkills", JSON.stringify(extractedSkills));

      setResult(data);
    } catch (err) {
      sessionStorage.removeItem("resumeSkills");
      setError(err.message || "Unable to analyze resume.");
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="min-h-full bg-slate-50 p-5 text-slate-800 md:p-8">
      <div className="mx-auto max-w-2xl">

        {/* PAGE HEADER */}
        <header className="mb-6">
          <p className="text-sm font-medium text-blue-600">Resume Tools</p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Resume Analyzer
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Upload your resume to extract skills and discover matching jobs.
          </p>
        </header>

        {/* UPLOAD CARD */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          {!resume ? (
            <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 transition hover:border-blue-500 hover:bg-blue-50">
              <div className="rounded-full bg-blue-100 p-3">
                <UploadCloud size={22} className="text-blue-600" />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800">
                  Choose your resume
                </p>

                <p className="mt-0.5 text-xs text-slate-500">
                  PDF or DOCX · Max 5 MB
                </p>
              </div>

              <input
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileCheck
                  size={22}
                  className="shrink-0 text-emerald-600"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {resume.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {(resume.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>

              <button
                onClick={removeResume}
                disabled={analyzing}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-red-600 disabled:opacity-50"
                title="Remove resume"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* ACTION BUTTONS */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              onClick={handleAnalyze}
              disabled={!resume || analyzing}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {analyzing ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles size={17} />
                  Analyze Resume
                </>
              )}
            </button>

            <button
              onClick={() => navigate(JOBS_PAGE)}
              disabled={!result || !result.skills?.length || analyzing}
              className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
            >
              <BriefcaseBusiness size={17} />
              View Matching Jobs
            </button>
          </div>
        </section>

        {/* ANALYSIS RESULT */}
        {result && (
          <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            {/* HEADER */}
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-100 p-1.5">
                <FileCheck size={16} className="text-emerald-600" />
              </span>

              <h2 className="text-base font-bold text-slate-900">
                Analysis Complete
              </h2>
            </div>

            {/* FILE INFO */}
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
              <div className="min-w-0 rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs text-slate-500">File</p>

                <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
                  {result.filename}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 px-4 py-3 text-center">
                <p className="text-xs text-slate-500">Words</p>

                <p className="mt-0.5 text-sm font-bold text-blue-600">
                  {result.word_count}
                </p>
              </div>
            </div>

            {/* SKILLS */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Extracted Skills
                </h3>

                <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  {result.skills?.length || 0} found
                </span>
              </div>

              {result.skills?.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {result.skills.map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-500">
                  No matching skills were found in the Naukri dataset.
                </p>
              )}
            </div>

            {/* RESUME TEXT (collapsed by default) */}
            <details className="group mt-5 rounded-xl border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-slate-900">
                Extracted Resume Text
                <ChevronDown
                  size={16}
                  className="text-slate-400 transition group-open:rotate-180"
                />
              </summary>

              <div className="max-h-60 overflow-y-auto whitespace-pre-wrap border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-700">
                {result.extracted_text}
              </div>
            </details>
          </section>
        )}
      </div>
    </div>
  );
}

export default ResumeAnalyzer;