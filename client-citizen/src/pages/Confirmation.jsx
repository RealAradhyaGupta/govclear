import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/ui/Navbar';
import SkeletonConfirmation from '../components/ui/SkeletonConfirmation';
import { useToast } from '../store/ToastContext';

function fmtDate(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

const STATUS_COLORS = {
    Pending: { bg: 'bg-amber-100', text: 'text-amber-700' },
    'Under Review': { bg: 'bg-blue-100', text: 'text-blue-700' },
    'In Progress': { bg: 'bg-teal-100', text: 'text-[#0D7377]' },
    Resolved: { bg: 'bg-green-100', text: 'text-green-700' },
    Rejected: { bg: 'bg-red-100', text: 'text-red-700' },
};

export default function Confirmation() {
    const { claimId } = useParams();
    const navigate = useNavigate();
    const { addToast } = useToast();

    const [claim, setClaim] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const base = import.meta.env.VITE_API_URL;
        axios.get(`${base}/claims/${claimId}`)
            .then(res => {
                setClaim(res.data.claim || res.data);
            })
            .catch(() => {
                setError('Could not load claim details.');
                addToast('Could not load claim details.', 'error');
            })
            .finally(() => setLoading(false));
    }, [claimId]);

    const statusStyle = claim ? (STATUS_COLORS[claim.status] || STATUS_COLORS.Pending) : STATUS_COLORS.Pending;

    return (
        <div className="bg-[#F8FAFC] min-h-screen flex flex-col font-sans antialiased">
            <Navbar />

            {/* Hero strip */}
            <section className="h-[160px] bg-[#1B2A4A] flex items-center px-8 md:px-12 xl:px-24">
                <div className="max-w-7xl mx-auto w-full">
                    <span className="text-white/60 text-xs font-semibold uppercase tracking-wider block mb-2">
                        Claim Submitted
                    </span>
                    <h1 className="text-3xl font-bold text-white">Confirmation</h1>
                </div>
            </section>

            <main className="flex-grow px-8 md:px-12 xl:px-24 py-12">
                <div className="max-w-2xl mx-auto">

                    {/* Loading */}
                    {loading && <SkeletonConfirmation />}

                    {/* Error */}
                    {!loading && error && (
                        <div className="bg-white rounded-xl border border-[#E2E8F0] p-12 text-center">
                            <span className="material-symbols-outlined text-[56px] text-red-400 mb-4 block">error</span>
                            <h2 className="text-xl font-semibold text-[#1B2A4A] mb-3">Couldn't load claim</h2>
                            <p className="text-gray-500 mb-8">{error}</p>
                            <button
                                onClick={() => navigate('/track')}
                                className="px-6 py-3 bg-[#0D7377] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
                            >
                                Track Your Claim
                            </button>
                        </div>
                    )}

                    {/* Success */}
                    {!loading && claim && (
                        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">

                            {/* Green banner */}
                            <div className="bg-[#0D7377] px-10 py-8 text-center">
                                <span className="material-symbols-outlined text-white text-[56px] block mb-2">check_circle</span>
                                <h2 className="text-2xl font-bold text-white mb-1">Claim Submitted!</h2>
                                <p className="text-white/80 text-sm">
                                    Your grievance has been received and is being processed.
                                </p>
                            </div>

                            {/* Claim ID box */}
                            <div className="px-10 py-6 border-b border-[#E2E8F0] text-center bg-[#F8FAFC]">
                                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                                    Your Claim ID
                                </p>
                                <p className="text-3xl font-bold font-mono text-[#1B2A4A] tracking-widest">
                                    {claim.claimId}
                                </p>
                                <p className="text-xs text-gray-500 mt-2">
                                    Save this ID — you'll need it to track your complaint.
                                </p>
                            </div>

                            {/* Details rows */}
                            <div className="px-10 py-6 space-y-0 divide-y divide-[#E2E8F0]">
                                {[
                                    ['Citizen Name', claim.citizenName],
                                    ['Email', claim.citizenEmail],
                                    ['Incident Type', claim.incidentType],
                                    ['Submitted On', fmtDate(claim.createdAt)],
                                    ['Location', [claim.location?.city, claim.location?.state].filter(Boolean).join(', ') || '—'],
                                ].map(([label, value]) => (
                                    <div key={label} className="flex justify-between items-center py-3">
                                        <span className="text-gray-500 text-sm">{label}</span>
                                        <span className="text-[#1B2A4A] font-semibold text-sm text-right max-w-[60%]">{value}</span>
                                    </div>
                                ))}
                                <div className="flex justify-between items-center py-3">
                                    <span className="text-gray-500 text-sm">Status</span>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusStyle.bg} ${statusStyle.text}`}>
                                        {claim.status}
                                    </span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="px-10 pb-10 pt-4 flex flex-col sm:flex-row gap-3">
                                <Link
                                    to={`/track?claimId=${claim.claimId}`}
                                    className="flex-1 text-center px-6 py-3 bg-[#0D7377] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
                                >
                                    Track This Claim →
                                </Link>
                                <Link
                                    to="/report"
                                    className="flex-1 text-center px-6 py-3 border-2 border-[#1B2A4A] text-[#1B2A4A] font-semibold rounded-lg hover:bg-[#1B2A4A]/5 transition-colors"
                                >
                                    File Another Report
                                </Link>
                            </div>
                        </div>
                    )}

                </div>
            </main>

            {/* Footer */}
            <footer className="bg-[#0F172A] py-8 px-8 text-center border-t border-white/10">
                <p className="text-gray-500 text-xs">© 2025 GovClear Civic Services Portal. All rights reserved.</p>
            </footer>
        </div>
    );
}