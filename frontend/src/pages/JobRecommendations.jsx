import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    MapPin,
    Building2,
    RefreshCw,
    AlertCircle,
    BriefcaseBusiness,
} from "lucide-react";

const API = "http://127.0.0.1:8000";

// Read the skills saved by the Resume Analyzer
function readSavedSkills() {
    try {
        const saved = JSON.parse(
            sessionStorage.getItem("resumeSkills") || "[]"
        );
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function JobRecommendations() {
    // Skills are read ONCE when this page opens
    const [skills] = useState(readSavedSkills);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(skills.length > 0);
    const [error, setError] = useState("");

    // Fetch matching jobs from backend
    async function getRecommendations(candidateSkills, signal) {
        if (!candidateSkills || candidateSkills.length === 0) {
            setJobs([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API}/recommendations`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    skills: candidateSkills,
                }),
                signal,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Could not load recommendations."
                );
            }

            setJobs(data.recommendations || []);
        } catch (err) {
            if (err.name === "AbortError") return;
            setJobs([]);
            setError(err.message || "Could not load recommendations.");
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        getRecommendations(skills, controller.signal);

        // When the user leaves this page, clear the resume skills.
        // Recommendations will only appear again after a new resume
        // is uploaded and analyzed.
        return () => {
            controller.abort();
            sessionStorage.removeItem("resumeSkills");
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function refreshRecommendations() {
        getRecommendations(skills);
    }

    return (
        <div className="min-h-full bg-slate-50 p-5 text-slate-800 md:p-8">

            {/* PAGE HEADER */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-blue-600">
                        Career Opportunities
                    </p>

                    <h1 className="mt-1 text-3xl font-bold text-slate-900">
                        Job Recommendations
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Discover jobs matched with your resume skills.
                    </p>
                </div>

                {skills.length > 0 && (
                    <button
                        onClick={refreshRecommendations}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                    >
                        <RefreshCw size={18} />
                        Refresh
                    </button>
                )}
            </div>

            {/* NO RESUME MESSAGE */}
            {skills.length === 0 ? (
                <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white px-6 py-8 text-center shadow-sm">
                    <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-50">
                        <AlertCircle size={20} className="text-amber-500" />
                    </div>

                    <h2 className="text-base font-semibold text-slate-900">
                        No resume analyzed yet
                    </h2>

                    <p className="mt-1 text-sm font-normal leading-5 text-slate-500">
                        Analyze your resume to see matching jobs here.
                    </p>

                    <Link
                        to="/resume-analyzer"
                        className="mt-5 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                    >
                        Go to Resume Analyzer
                    </Link>
                </div>
            ) : (
                <>
                    {/* EXTRACTED SKILLS */}
                    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-slate-800">
                            Your Extracted Skills
                        </h2>

                        <div className="mt-4 flex flex-wrap gap-2">
                            {skills.map((skill, index) => (
                                <span
                                    key={`${skill}-${index}`}
                                    className="rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700"
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* JOB SECTION HEADER */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Matching Jobs
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Jobs ranked by resume skill overlap.
                            </p>
                        </div>

                        <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                            {jobs.length} Recommendations
                        </span>
                    </div>

                    {/* LOADING */}
                    {loading && (
                        <div className="rounded-xl bg-white p-8 text-center text-slate-500">
                            Finding matching jobs...
                        </div>
                    )}

                    {/* ERROR */}
                    {error && (
                        <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* NO MATCHING JOBS */}
                    {!loading && !error && jobs.length === 0 && (
                        <div className="rounded-xl bg-white p-8 text-center text-slate-500">
                            No matching jobs were found for these skills.
                        </div>
                    )}

                    {/* TWO JOB CARDS PER ROW */}
                    {!loading && !error && jobs.length > 0 && (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                            {jobs.map((job, index) => (
                                <article
                                    key={
                                        job.job_id ||
                                        `${job.job_title}-${index}`
                                    }
                                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    {/* JOB TITLE AND MATCH SCORE */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                                                <BriefcaseBusiness
                                                    size={21}
                                                    className="text-blue-600"
                                                />
                                            </div>

                                            <h3 className="text-lg font-bold leading-6 text-slate-900">
                                                {job.job_title}
                                            </h3>
                                        </div>

                                        <div className="shrink-0 rounded-xl bg-green-50 px-3 py-2 text-center">
                                            <p className="text-2xl font-bold text-green-700">
                                                {Math.round(job.match_score)}%
                                            </p>

                                            <p className="text-xs font-medium text-green-700">
                                                Match
                                            </p>
                                        </div>
                                    </div>

                                    {/* COMPANY AND LOCATION */}
                                    <div className="mt-4 space-y-2 text-sm text-slate-500">
                                        <p className="flex items-center gap-2">
                                            <Building2
                                                size={16}
                                                className="shrink-0"
                                            />
                                            {job.company ||
                                                "Company not specified"}
                                        </p>

                                        <p className="flex items-center gap-2">
                                            <MapPin
                                                size={16}
                                                className="shrink-0"
                                            />
                                            {job.location ||
                                                "Location not specified"}
                                        </p>
                                    </div>

                                    {/* MATCHED SKILLS */}
                                    <div className="mt-5">
                                        <p className="text-sm font-semibold text-slate-700">
                                            Matched Skills
                                        </p>

                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {job.matched_skills?.length > 0 ? (
                                                job.matched_skills.map(
                                                    (skill, skillIndex) => (
                                                        <span
                                                            key={`${skill}-${skillIndex}`}
                                                            className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700"
                                                        >
                                                            {skill}
                                                        </span>
                                                    )
                                                )
                                            ) : (
                                                <span className="text-sm text-slate-400">
                                                    No matched skills
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* MISSING SKILLS */}
                                    <div className="mt-4">
                                        <p className="text-sm font-semibold text-slate-700">
                                            Skills to Improve
                                        </p>

                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {job.missing_skills?.length > 0 ? (
                                                job.missing_skills.map(
                                                    (skill, skillIndex) => (
                                                        <span
                                                            key={`${skill}-${skillIndex}`}
                                                            className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700"
                                                        >
                                                            {skill}
                                                        </span>
                                                    )
                                                )
                                            ) : (
                                                <span className="text-sm text-slate-400">
                                                    No missing skills
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* JOB DESCRIPTION */}
                                    {job.description && (
                                        <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
                                            {job.description}
                                        </p>
                                    )}

                                    {/* EXPERIENCE AND APPLY BUTTON */}
                                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-5">
                                        <span className="text-sm text-slate-500">
                                            Experience:{" "}
                                            {job.experience || "Not specified"}
                                        </span>

                                        {job.apply_url && (
                                            <a
                                                href={job.apply_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                                            >
                                                View Job
                                            </a>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default JobRecommendations;