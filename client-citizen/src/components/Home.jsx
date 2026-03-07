import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Home() {
    const navigate = useNavigate();

    // ── Track form state ──────────────────────────────────────────────────────
    const [trackInput, setTrackInput] = useState('');
    const [trackLoading, setTrackLoading] = useState(false);
    const [trackError, setTrackError] = useState('');
    const [claimResult, setClaimResult] = useState(null);
    const [claimCount, setClaimCount] = useState(0); // total claims for email searches

    // Timeline steps and the index each status maps to
    const TRACK_STEPS = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];
    const STATUS_STEP = { Pending: 0, 'Under Review': 1, 'In Progress': 2, Resolved: 3, Rejected: 3 };

    const handleTrack = async (e) => {
        e.preventDefault();
        if (!trackInput.trim()) return;
        setTrackError('');
        setClaimResult(null);
        setClaimCount(0);
        setTrackLoading(true);
        try {
            const isEmail = trackInput.includes('@');
            if (isEmail) {
                // For emails — fetch and show most recent claim inline
                const res = await axios.get(
                    `${import.meta.env.VITE_API_URL}/claims/track/email`,
                    { params: { email: trackInput.trim() } }
                );
                const claims = res.data.claims ?? [];
                if (claims.length > 0) {
                    // Sort by newest and show the first one
                    const sorted = [...claims].sort(
                        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
                    );
                    setClaimResult(sorted[0]);
                    setClaimCount(claims.length);
                } else {
                    setTrackError('No claims found for that email address.');
                }
            } else {
                // For Claim IDs — fetch and show inline
                const res = await axios.get(
                    `${import.meta.env.VITE_API_URL}/claims/${trackInput.trim()}`
                );
                if (res.data.success && res.data.claim) {
                    setClaimResult(res.data.claim);
                    setClaimCount(1);
                } else {
                    setTrackError('No claim found for that ID.');
                }
            }
        } catch (err) {
            setTrackError(
                err.response?.data?.message || 'No claim found. Check your ID or email.'
            );
        } finally {
            setTrackLoading(false);
        }
    };

    // ── Category cards ────────────────────────────────────────────────────────
    const categories = [
        { icon: 'add_road', title: 'Road Damage', desc: 'Potholes, broken pavements, damaged dividers, or missing signage.' },
        { icon: 'water_drop', title: 'Water Supply', desc: 'Leakages, contamination, erratic supply, or damaged pipelines.' },
        { icon: 'electric_bolt', title: 'Electricity', desc: 'Power outages, sparking poles, broken streetlights, or loose cables.' },
        { icon: 'delete', title: 'Sanitation', desc: 'Garbage dumping, overflowing drains, or irregular collection.' },
        { icon: 'park', title: 'Public Property', desc: 'Damage to parks, public buildings, bus stops, or monuments.' },
        { icon: 'more_horiz', title: 'Other Issues', desc: 'Any other civic grievances not covered in the categories above.', muted: true },
    ];

    return (
        <div className="bg-white text-gray-800 antialiased min-h-screen flex flex-col font-sans">

            {/* ── Header ─────────────────────────────────────────────────────────── */}
            <header className="h-[68px] bg-white border-b border-[#E2E8F0] flex items-center justify-between px-8 md:px-12 xl:px-24 sticky top-0 z-50">
                <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[#0D7377] text-[32px]">account_balance</span>
                    <span className="text-[24px] font-bold tracking-tight text-[#1B2A4A]">
                        Gov<span className="text-[#0D7377]">Clear</span>
                    </span>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/track')}
                        className="px-5 py-2.5 rounded-lg border-2 border-[#0D7377] text-[#0D7377] font-semibold text-sm hover:bg-[#0D7377]/5 transition-colors"
                    >
                        Track My Claim
                    </button>
                    <button
                        onClick={() => navigate('/report')}
                        className="px-5 py-2.5 rounded-lg border-2 border-[#0D7377] text-[#0D7377] font-semibold text-sm hover:bg-[#0D7377]/5 transition-colors"
                    >
                        File a Report
                    </button>
                </div>
            </header>

            {/* ── Hero ───────────────────────────────────────────────────────────── */}
            <section className="bg-[#1B2A4A] pt-20 pb-24 px-8 md:px-12 xl:px-24 relative overflow-hidden">
                {/* Decorative blobs */}
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#0D7377] opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#D4860A] opacity-5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3 pointer-events-none" />

                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
                    <div className="space-y-8">
                        <div>
                            {/* Fixed: text-white/70 so readable on navy */}
                            <span className="text-white/70 font-semibold text-sm tracking-wider uppercase mb-4 block">
                                Government of India — Civic Services Portal
                            </span>
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
                                Your Voice, <br />
                                <span className="text-[#0D7377]">Heard</span> by Government
                            </h1>
                            <p className="text-gray-300 text-lg md:text-xl mt-6 max-w-lg leading-relaxed">
                                Report civic issues seamlessly. Track the resolution process in real-time. Build a better community together.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={() => navigate('/report')}
                                className="bg-[#0D7377] text-white px-8 py-3.5 rounded-lg font-semibold hover:opacity-90 transition-opacity shadow-md text-center flex items-center justify-center gap-2"
                            >
                                File a Report Now
                                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                            </button>
                            <button
                                onClick={() => navigate('/track')}
                                className="px-8 py-3.5 rounded-lg border-2 border-white/20 text-white font-semibold hover:bg-white/5 transition-colors text-center"
                            >
                                Track Existing Claim
                            </button>
                        </div>

                        <div className="pt-8 border-t border-white/10 flex items-center gap-6 text-gray-400 text-sm flex-wrap">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[#0D7377] text-lg">verified_user</span>
                                Secure Platform
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[#0D7377] text-lg">lock</span>
                                Data Privacy
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[#0D7377] text-lg">check_circle</span>
                                Verified Authorities
                            </div>
                        </div>
                    </div>

                    {/* Stats cards */}
                    <div className="relative h-[400px] lg:h-[500px] hidden lg:block">
                        <div className="absolute top-10 right-0 w-4/5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-xl transform rotate-3 z-10">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-white/80 font-medium">Issues Resolved</span>
                                <span className="material-symbols-outlined text-white/50">task_alt</span>
                            </div>
                            <div className="text-4xl font-bold text-white">12,847</div>
                            <div className="text-white/60 text-sm mt-1">in the last 30 days</div>
                        </div>
                        <div className="absolute top-40 right-10 w-4/5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-xl transform -rotate-2 z-20">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-white/80 font-medium">Active Workers</span>
                                <span className="material-symbols-outlined text-[#0D7377]">engineering</span>
                            </div>
                            <div className="text-4xl font-bold text-[#0D7377]">3,291</div>
                            <div className="text-white/60 text-sm mt-1">currently on field</div>
                        </div>
                        <div className="absolute bottom-10 right-20 w-4/5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-xl transform rotate-1 z-30">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-white/80 font-medium">Avg. Resolution Time</span>
                                <span className="material-symbols-outlined text-[#D4860A]">timer</span>
                            </div>
                            <div className="text-4xl font-bold text-[#D4860A]">
                                4.2 <span className="text-2xl">days</span>
                            </div>
                            <div className="text-white/60 text-sm mt-1">across all categories</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── How it works ───────────────────────────────────────────────────── */}
            <section className="py-24 px-8 md:px-12 xl:px-24 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <span className="text-[#0D7377] font-semibold text-sm tracking-wider uppercase mb-3 block">
                            THE PROCESS
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold text-[#1B2A4A]">
                            Three steps to resolution
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
                        {[
                            { num: '01', icon: 'edit_document', title: 'File a Report', desc: 'Submit details of the issue including location, category, and photos to help us understand the problem.' },
                            { num: '02', icon: 'manage_search', title: 'Assessment & Assignment', desc: 'Relevant authorities verify the report and assign the task to the appropriate on-ground team.' },
                            { num: '03', icon: 'task_alt', title: 'Resolution', desc: 'The issue is fixed, and you receive a confirmation update with completion proof.' },
                        ].map(({ num, icon, title, desc }) => (
                            <div key={num} className="relative z-10 flex flex-col items-center text-center">
                                <div className="w-20 h-20 bg-gray-50 rounded-2xl border border-[#E2E8F0] flex items-center justify-center mb-6 relative shadow-sm">
                                    <span className="absolute -top-6 -left-6 text-6xl font-bold text-gray-100 z-0 select-none">{num}</span>
                                    <span className="material-symbols-outlined text-[40px] text-[#0D7377] relative z-10">{icon}</span>
                                </div>
                                <h3 className="text-xl font-bold text-[#1B2A4A] mb-3">{title}</h3>
                                <p className="text-gray-600 leading-relaxed">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Categories ─────────────────────────────────────────────────────── */}
            <section className="py-24 px-8 md:px-12 xl:px-24 bg-[#F8FAFC]">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-12">
                        <span className="text-[#0D7377] font-semibold text-sm tracking-wider uppercase mb-3 block">
                            REPORT CATEGORIES
                        </span>
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <h2 className="text-3xl md:text-4xl font-bold text-[#1B2A4A] max-w-lg">
                                What can you report?
                            </h2>
                            <button
                                onClick={() => navigate('/report')}
                                className="text-[#0D7377] font-medium hover:underline flex items-center gap-1"
                            >
                                View all categories
                                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categories.map(({ icon, title, desc, muted }) => (
                            <button
                                key={title}
                                onClick={() => navigate('/report')}
                                className="group text-left bg-white p-8 rounded-2xl border border-transparent hover:border-[#0D7377] shadow-sm hover:shadow-md transition-all duration-300"
                            >
                                <div className={`w-14 h-14 ${muted ? 'bg-gray-100' : 'bg-[#0D7377]/10'} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                    <span className={`material-symbols-outlined text-[32px] ${muted ? 'text-gray-500' : 'text-[#0D7377]'}`}>
                                        {icon}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-[#1B2A4A] mb-2">{title}</h3>
                                <p className="text-gray-500 text-sm">{desc}</p>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Track Your Claim ───────────────────────────────────────────────── */}
            <section className="py-24 px-8 md:px-12 xl:px-24 bg-[#1B2A4A]">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-6">
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Track Your Claim</h2>
                        <p className="text-gray-300 text-lg leading-relaxed max-w-md">
                            Enter your Claim ID or registered email address to check the current status of your reported grievance.
                        </p>
                        <form onSubmit={handleTrack} className="mt-8">
                            <div className="flex flex-col sm:flex-row gap-3">
                                <input
                                    value={trackInput}
                                    onChange={(e) => setTrackInput(e.target.value)}
                                    className="flex-grow bg-white border-0 rounded-lg px-5 py-3.5 focus:ring-2 focus:ring-[#0D7377] text-gray-800 placeholder-gray-400 font-medium outline-none"
                                    placeholder="Enter Claim ID or Email"
                                    type="text"
                                    aria-label="Enter your Claim ID or registered email address"
                                />
                                <button
                                    type="submit"
                                    disabled={trackLoading}
                                    className="bg-[#0D7377] text-white px-8 py-3.5 rounded-lg font-semibold hover:opacity-90 transition-opacity shadow-md flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
                                >
                                    {trackLoading ? 'Searching…' : 'Track Status'}
                                    {!trackLoading && <span className="material-symbols-outlined text-sm">search</span>}
                                </button>
                            </div>
                            {trackError && (
                                <p className="text-red-400 text-sm mt-2" role="alert">{trackError}</p>
                            )}
                        </form>
                    </div>

                    {/* Status card — live when a Claim ID is searched, otherwise placeholder */}
                    {claimResult ? (
                        // ── Live result ────────────────────────────────────────────────
                        <div className="bg-white rounded-2xl p-8 shadow-2xl">
                            {/* Header */}
                            <div className="mb-6 pb-6 border-b border-[#E2E8F0]">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">CLAIM ID</span>
                                        <span className="font-bold text-[#1B2A4A] text-lg">{claimResult.claimId}</span>
                                        {claimResult.incidentType && (
                                            <span className="block text-xs text-gray-500 mt-0.5">{claimResult.incidentType}</span>
                                        )}
                                    </div>
                                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${claimResult.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                                        claimResult.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                            claimResult.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                                claimResult.status === 'Under Review' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-gray-100 text-gray-700'
                                        }`}>{claimResult.status}</span>
                                </div>
                            </div>

                            {/* Timeline */}
                            <div className="space-y-5">
                                {TRACK_STEPS.map((step, idx) => {
                                    const currentIdx = STATUS_STEP[claimResult.status] ?? 0;
                                    const done = idx < currentIdx;
                                    const active = idx === currentIdx;
                                    const future = idx > currentIdx;
                                    return (
                                        <div key={step} className="flex items-center gap-4">
                                            <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow transition-colors ${done ? 'bg-[#0D7377]' :
                                                active ? 'bg-[#0D7377]/20 border-2 border-[#0D7377]' :
                                                    'bg-gray-100'
                                                }`}>
                                                {done && <span className="material-symbols-outlined text-white text-base">check</span>}
                                                {active && <span className="w-3 h-3 rounded-full bg-[#0D7377] block" />}
                                                {future && <span className="w-3 h-3 rounded-full bg-gray-300 block" />}
                                            </div>
                                            <span className={`font-${active || done ? 'bold' : 'medium'} text-base ${done ? 'text-[#1B2A4A]' :
                                                active ? 'text-[#0D7377]' :
                                                    'text-gray-400'
                                                }`}>{step}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* CTA */}
                            <button
                                onClick={() =>
                                    claimCount > 1
                                        ? navigate(`/track?email=${encodeURIComponent(trackInput.trim())}`)
                                        : navigate(`/track?claimId=${claimResult.claimId}`)
                                }
                                className="mt-8 w-full py-3 rounded-lg border-2 border-[#0D7377] text-[#0D7377] font-semibold text-sm hover:bg-[#0D7377]/5 transition-colors flex items-center justify-center gap-2"
                            >
                                {claimCount > 1
                                    ? `View all ${claimCount} claims →`
                                    : 'View Full Details'}
                                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                            </button>
                        </div>
                    ) : (
                        // ── Placeholder ─────────────────────────────────────────────────
                        <div className="bg-white rounded-2xl p-8 shadow-2xl">
                            <div className="mb-6 pb-6 border-b border-[#E2E8F0]">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">CLAIM ID</span>
                                        <span className="font-bold text-[#1B2A4A] text-lg">GC-2023-8942</span>
                                    </div>
                                    <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full">Resolved</span>
                                </div>
                            </div>
                            <div className="space-y-6">
                                {[
                                    { label: 'Submitted', time: 'Oct 12, 10:30 AM' },
                                    { label: 'Under Review', time: 'Oct 13, 09:15 AM' },
                                    { label: 'In Progress', time: 'Oct 14, 02:45 PM' },
                                    { label: 'Resolved', time: 'Oct 16, 11:20 AM' },
                                ].map(({ label, time }) => (
                                    <div key={label} className="flex items-center gap-4">
                                        <div className="w-9 h-9 rounded-full bg-[#0D7377] flex items-center justify-center shrink-0 shadow">
                                            <span className="material-symbols-outlined text-white text-base">check</span>
                                        </div>
                                        <div className="flex justify-between items-center flex-1">
                                            <h4 className="font-bold text-[#1B2A4A] text-base">{label}</h4>
                                            <time className="text-xs text-gray-500 font-medium">{time}</time>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* ── Footer ─────────────────────────────────────────────────────────── */}
            <footer className="bg-[#0F172A] pt-16 pb-8 px-8 md:px-12 xl:px-24 border-t border-white/10 mt-auto">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 mb-12">
                    <div className="flex flex-col items-center md:items-start gap-2">
                        <div className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[#0D7377] text-[28px]">account_balance</span>
                            <span className="text-[20px] font-bold tracking-tight text-white">
                                Gov<span className="text-[#0D7377]">Clear</span>
                            </span>
                        </div>
                        <p className="text-gray-400 text-sm">A Government of India Initiative</p>
                    </div>
                    <nav className="flex flex-wrap justify-center gap-6 text-sm font-medium text-gray-300">
                        <a href="#" className="hover:text-white transition-colors">About Us</a>
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-white transition-colors">Accessibility Statement</a>
                    </nav>
                    <a href="#" className="flex items-center gap-2 text-[#0D7377] hover:text-white transition-colors text-sm font-medium">
                        <span className="material-symbols-outlined text-[20px]">help</span>
                        Support Center
                    </a>
                </div>
                <div className="text-center text-gray-500 text-xs pt-8 border-t border-white/10">
                    <p>© 2025 GovClear Civic Services Portal. All rights reserved.</p>
                </div>
            </footer>

        </div>
    );
}