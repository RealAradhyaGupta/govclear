import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/ui/Navbar';
import ClaimCard from '../components/StatusTracker/ClaimCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import { useToast } from '../store/ToastContext';

export default function TrackStatus() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { addToast } = useToast();

    const [activeTab, setActiveTab] = useState('email'); // 'email' | 'claimId'
    const [inputValue, setInputValue] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [claims, setClaims] = useState(null); // null = not searched, [] = empty result
    const [expandedCards, setExpandedCards] = useState({});

    // ── Auto-search when arriving from the Home page tracker form ──────────────
    useEffect(() => {
        const email = searchParams.get('email');
        const claimId = searchParams.get('claimId');
        if (email) {
            setActiveTab('email');
            setInputValue(email);
            triggerSearch('email', email);
        } else if (claimId) {
            setActiveTab('claimId');
            setInputValue(claimId);
            triggerSearch('claimId', claimId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ── Search handler ─────────────────────────────────────────────────────────
    const triggerSearch = async (tab, value) => {
        const searchValue = value ?? inputValue;
        if (!searchValue.trim()) return;
        setError('');
        setLoading(true);
        setClaims(null);
        try {
            const base = import.meta.env.VITE_API_URL; // http://localhost:3000/api
            if ((tab ?? activeTab) === 'email') {
                // GET /api/claims/track/email?email=...
                const res = await axios.get(`${base}/claims/track/email`, {
                    params: { email: searchValue.trim() },
                });
                const found = res.data.claims ?? [];
                setClaims(found);
                if (found.length === 0) addToast('No claims found for that email.', 'info');
            } else {
                // GET /api/claims/:claimId  (public route)
                const res = await axios.get(`${base}/claims/${searchValue.trim()}`);
                const found = res.data.claim ? [res.data.claim] : [];
                setClaims(found);
                if (found.length === 0) addToast('No claims found for that Claim ID.', 'info');
            }
        } catch (err) {
            setClaims([]);
            const msg = err.response?.status === 404
                ? 'No claims found. Check for typos or file a new report.'
                : err.response?.data?.message || 'Something went wrong. Please try again.';
            setError(msg);
            addToast('Search failed. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = () => triggerSearch(activeTab, inputValue);

    const toggleCard = (claimId) =>
        setExpandedCards((prev) => ({ ...prev, [claimId]: !prev[claimId] }));

    const switchTab = (tab) => {
        setActiveTab(tab);
        setClaims(null);
        setError('');
        setInputValue('');
    };

    // ── Render ─────────────────────────────────────────────────────────────────
    return (
        <div className="bg-[#F8FAFC] text-gray-800 antialiased min-h-screen flex flex-col font-sans">

            {/* Shared navbar */}
            <Navbar />

            {/* Hero strip */}
            <section className="h-[180px] bg-[#1B2A4A] flex items-center px-8 md:px-12 xl:px-24 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#0D7377] opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center relative z-10">
                    <div>
                        {/* Fixed: text-white/70 so readable on navy */}
                        <span className="text-white/70 font-semibold text-xs tracking-wider uppercase mb-2 block">
                            CLAIM STATUS TRACKER
                        </span>
                        <h1 className="text-3xl font-bold text-white mb-2">Track Your Claim</h1>
                        <p className="text-gray-300 text-sm">
                            Enter your registered email or Claim ID to view real-time updates.
                        </p>
                    </div>
                    <div className="text-sm font-medium hidden md:block">
                        <Link to="/" className="text-white/50 hover:text-[#0D7377] transition-colors text-sm font-medium">
                            Home
                        </Link>
                        <span className="text-gray-500 mx-2">&gt;</span>
                        <span className="text-[#0D7377]">Track Claim</span>
                    </div>
                </div>
            </section>

            {/* Search card */}
            <section className="px-8 md:px-12 xl:px-24 -mt-10 relative z-20 mb-12">
                <div className="max-w-[860px] mx-auto bg-white rounded-xl shadow-md border border-[#E2E8F0] overflow-hidden">
                    {/* Tabs */}
                    <div className="flex border-b border-[#E2E8F0]">
                        <button
                            onClick={() => switchTab('email')}
                            className={activeTab === 'email'
                                ? 'flex-1 py-4 text-center font-semibold text-[#0D7377] border-b-2 border-[#0D7377] bg-[#0D7377]/5 transition-colors'
                                : 'flex-1 py-4 text-center font-medium text-gray-500 hover:text-[#1B2A4A] hover:bg-gray-50 transition-colors'}
                        >
                            Search by Email
                        </button>
                        <button
                            onClick={() => switchTab('claimId')}
                            className={activeTab === 'claimId'
                                ? 'flex-1 py-4 text-center font-semibold text-[#0D7377] border-b-2 border-[#0D7377] bg-[#0D7377]/5 transition-colors'
                                : 'flex-1 py-4 text-center font-medium text-gray-500 hover:text-[#1B2A4A] hover:bg-gray-50 transition-colors'}
                        >
                            Search by Claim ID
                        </button>
                    </div>

                    {/* Form */}
                    <div className="p-6 md:p-8">
                        <form
                            className="flex flex-col md:flex-row gap-4 items-end"
                            onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
                        >
                            <div className="flex-1 w-full">
                                <label className="block text-sm font-semibold text-[#1B2A4A] mb-2" htmlFor="claim-search">
                                    {activeTab === 'email' ? 'Registered Email Address' : 'Claim ID'}
                                </label>
                                <input
                                    id="claim-search"
                                    type={activeTab === 'email' ? 'email' : 'text'}
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    placeholder={activeTab === 'email' ? 'e.g. user@example.com' : 'e.g. GC-2023-8942'}
                                    autoComplete={activeTab === 'email' ? 'email' : 'off'}
                                    className="w-full h-[48px] px-4 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#0D7377] focus:border-[#0D7377] text-gray-800 outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="h-[48px] px-8 bg-[#0D7377] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-sm flex items-center justify-center gap-2 w-full md:w-auto disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                <span className="material-symbols-outlined text-sm">search</span>
                                {loading ? 'Searching…' : 'Search Claims'}
                            </button>
                        </form>
                        {error && (
                            <p className="text-red-500 text-sm mt-3 flex items-center gap-1" role="alert">
                                <span className="material-symbols-outlined text-[16px]">error</span>
                                {error}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Results */}
            <section className="flex-grow px-8 md:px-12 xl:px-24 pb-20">
                <div className="max-w-5xl mx-auto">

                    {/* Not searched yet */}
                    {claims === null && !loading && (
                        <div className="text-center py-20 text-gray-400">
                            <span className="material-symbols-outlined text-[56px] mb-4 block">manage_search</span>
                            <p className="text-base">
                                Enter your email or Claim ID above and click Search to see your claims.
                            </p>
                        </div>
                    )}

                    {/* Loading skeleton */}
                    {loading && (
                        <div className="space-y-6 mt-6">
                            <SkeletonCard />
                            <SkeletonCard />
                            <p className="text-center text-gray-400 text-sm mt-4">Fetching your claims…</p>
                        </div>
                    )}

                    {/* Results found */}
                    {!loading && claims !== null && claims.length > 0 && (
                        <>
                            <div className="mb-6 flex justify-between items-end border-b border-[#E2E8F0] pb-4">
                                <h2 className="text-lg font-semibold text-[#1B2A4A]">
                                    Showing{' '}
                                    <span className="text-[#0D7377]">
                                        {claims.length} claim{claims.length !== 1 ? 's' : ''}
                                    </span>{' '}
                                    for <span className="text-[#0D7377]">{inputValue}</span>
                                </h2>
                                <button
                                    onClick={handleSearch}
                                    disabled={loading}
                                    className="flex items-center gap-1.5 text-sm font-semibold text-[#0D7377] border border-[#0D7377]/30 px-3 py-1.5 rounded-lg hover:bg-[#0D7377]/5 transition-colors disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-[16px]">refresh</span>
                                    Refresh
                                </button>
                            </div>
                            {claims.map((claim) => (
                                <ClaimCard
                                    key={claim.claimId}
                                    claim={claim}
                                    expanded={!!expandedCards[claim.claimId]}
                                    onToggle={() => toggleCard(claim.claimId)}
                                />
                            ))}
                        </>
                    )}

                    {/* No results */}
                    {!loading && claims !== null && claims.length === 0 && !error && (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <span className="material-symbols-outlined text-[64px] text-gray-300 mb-5">inbox</span>
                            <h3 className="text-[22px] font-semibold text-[#1B2A4A] mb-3">No claims found</h3>
                            <p className="text-gray-500 text-[15px] leading-relaxed max-w-[400px] mb-8">
                                We couldn't find any claims associated with that {activeTab === 'email' ? 'email address' : 'Claim ID'}.
                                Double-check for typos, or file a new report below.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        setClaims(null);
                                        setInputValue('');
                                        setError('');
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="px-5 py-2.5 rounded-lg border-2 border-[#0D7377] text-[#0D7377] font-semibold text-sm hover:bg-[#0D7377]/5 transition-colors"
                                >
                                    Try a Different Search
                                </button>
                                <button
                                    onClick={() => navigate('/report')}
                                    className="px-5 py-2.5 rounded-lg bg-[#0D7377] text-white font-semibold text-sm hover:opacity-90 transition-opacity"
                                >
                                    File a New Report →
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </section>

            {/* Help banner */}
            <section className="bg-white border-t border-[#E2E8F0] py-12">
                <div className="max-w-7xl mx-auto px-8 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-[#0D7377]/10 rounded-full flex items-center justify-center mb-4">
                        <span className="material-symbols-outlined text-[#0D7377] text-[24px]">help</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#1B2A4A] mb-2">Can't find your claim?</h3>
                    <p className="text-gray-500 mb-6 text-sm">
                        Ensure your Email or Claim ID is entered correctly, or reach out to our support team for assistance.
                    </p>
                    <button
                        onClick={() => { window.location.href = 'mailto:support@govclear.gov.in'; }}
                        className="px-6 py-2.5 rounded-lg border-2 border-gray-300 text-[#1B2A4A] font-semibold text-sm hover:border-[#0D7377] hover:text-[#0D7377] transition-colors"
                    >
                        Contact Support
                    </button>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-[#0F172A] pt-16 pb-8 px-8 md:px-12 xl:px-24 border-t border-white/10 mt-auto">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 mb-12">
                    <div className="flex flex-col items-center md:items-start gap-2">
                        <div
                            className="flex items-center gap-1 cursor-pointer"
                            onClick={() => navigate('/')}
                        >
                            <span className="material-symbols-outlined text-[#0D7377] text-[28px]">account_balance</span>
                            <span className="text-[20px] font-bold tracking-tight text-white">
                                Gov<span className="text-[#0D7377]">Clear</span>
                            </span>
                        </div>
                        <p className="text-gray-400 text-sm">A Government of India Initiative</p>
                    </div>
                    <nav className="flex flex-wrap justify-center gap-6 text-sm font-medium text-gray-300">
                        <Link to="/" className="hover:text-white transition-colors">About Us</Link>
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-white transition-colors">Accessibility Statement</a>
                    </nav>
                    <a
                        href="mailto:support@govclear.gov.in"
                        className="flex items-center gap-2 text-[#0D7377] hover:text-white transition-colors text-sm font-medium"
                    >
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