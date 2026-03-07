// ─── Timeline config ──────────────────────────────────────────────────────────

const TIMELINE_STEPS = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];

const STATUS_INDEX = {
    Pending: 0,
    'Under Review': 1,
    'In Progress': 2,
    Resolved: 3,
    Rejected: 3,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
    });
}

function relativeTime(dateStr) {
    if (!dateStr) return '—';
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    return formatDate(dateStr);
}

const PRIORITY_STYLES = {
    Low: 'text-green-700 bg-green-50 border-green-200',
    Medium: 'text-amber-700 bg-amber-50 border-amber-200',
    High: 'text-orange-700 bg-orange-50 border-orange-200',
    Critical: 'text-red-700 bg-red-50 border-red-200',
};

const STATUS_BADGE = {
    Pending: 'bg-yellow-50 border border-yellow-200 text-yellow-800',
    'Under Review': 'bg-blue-50 border border-blue-200 text-blue-700',
    'In Progress': 'bg-blue-50 border border-blue-200 text-blue-700',
    Resolved: 'bg-green-50 border border-green-200 text-green-700',
    Rejected: 'bg-red-50 border border-red-200 text-red-700',
};

// ─── ClaimCard ────────────────────────────────────────────────────────────────

export default function ClaimCard({ claim, expanded, onToggle }) {
    const currentStep = STATUS_INDEX[claim.status] ?? 0;
    const isRejected = claim.status === 'Rejected';

    const steps = isRejected
        ? ['Submitted', 'Under Review', 'In Progress', 'Rejected']
        : TIMELINE_STEPS;

    // Filled bar width based on progress
    const progressPct = `${(currentStep / (steps.length - 1)) * 100}%`;

    const assignedName = claim.assignedTo?.name
        ? `${claim.assignedTo.name}${claim.assignedTo.department ? ` — ${claim.assignedTo.department}` : ''}`
        : 'Unassigned';
    const locationStr = [claim.location?.city, claim.location?.state]
        .filter(Boolean).join(', ') || claim.location?.address || '—';

    const latestNote = claim.adminNotes?.length
        ? [...claim.adminNotes].sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt))[0]
        : null;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] mb-6 overflow-hidden">
            <div className="p-6 md:p-8">

                {/* Top row: badges + status */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-sm font-bold bg-gray-100 text-[#1B2A4A] px-3 py-1 rounded-md border border-gray-200">
                            {claim.claimId}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-50 px-2.5 py-1 rounded border border-gray-200 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">report_problem</span>
                            {claim.incidentType}
                        </span>
                        <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded border ${PRIORITY_STYLES[claim.priority] ?? PRIORITY_STYLES.Medium}`}>
                            {claim.priority} Priority
                        </span>
                    </div>

                    {/* Status badge */}
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${STATUS_BADGE[claim.status] ?? STATUS_BADGE.Pending}`}>
                        {claim.status === 'In Progress' && (
                            <span className="relative flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500" />
                            </span>
                        )}
                        {claim.status !== 'In Progress' && (
                            <span className="material-symbols-outlined text-[16px]">
                                {claim.status === 'Resolved' ? 'check_circle' :
                                    claim.status === 'Rejected' ? 'cancel' : 'schedule'}
                            </span>
                        )}
                        <span className="text-sm font-bold tracking-wide">{claim.status}</span>
                    </div>
                </div>

                {/* Meta grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 text-sm">
                    {[
                        { label: 'Date Reported', icon: 'calendar_today', value: formatDate(claim.date) },
                        { label: 'Location', icon: 'location_on', value: locationStr },
                        { label: 'Assigned To', icon: 'badge', value: assignedName },
                        { label: 'Last Updated', icon: 'update', value: relativeTime(claim.updatedAt) },
                    ].map(({ label, icon, value }) => (
                        <div key={label}>
                            <span className="block text-gray-500 mb-1 text-xs uppercase font-semibold">{label}</span>
                            <span className="font-medium text-[#1B2A4A] flex items-center gap-1">
                                <span className="material-symbols-outlined text-[16px] text-gray-400">{icon}</span>
                                {value}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Progress timeline */}
                <div className="relative py-4 mb-6">
                    {/* Track */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-gray-200" />
                    {/* Fill */}
                    <div
                        className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#0D7377] transition-all duration-500"
                        style={{ width: progressPct }}
                    />
                    <div className="relative flex justify-between">
                        {steps.map((step, idx) => {
                            const done = idx < currentStep;
                            const current = idx === currentStep;
                            const future = idx > currentStep;
                            const isRejectNode = isRejected && idx === steps.length - 1;

                            return (
                                <div key={step} className="flex flex-col items-center">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center relative z-10 border-4 border-white shadow-sm
                    ${done ? 'bg-[#0D7377] text-white' :
                                            current && isRejectNode ? 'bg-red-500 text-white' :
                                                current ? 'bg-white border-2 border-[#0D7377] text-[#0D7377]' :
                                                    'bg-gray-100 border-2 border-gray-300 text-gray-400'}`}
                                    >
                                        {done && <span className="material-symbols-outlined text-[16px]">check</span>}
                                        {current && !isRejectNode && (
                                            <span className="relative flex h-3 w-3">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0D7377] opacity-75" />
                                                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#0D7377]" />
                                            </span>
                                        )}
                                        {current && isRejectNode && (
                                            <span className="material-symbols-outlined text-[16px]">close</span>
                                        )}
                                        {future && (
                                            <span className="material-symbols-outlined text-[16px]">
                                                {step === 'Resolved' ? 'verified' : 'build'}
                                            </span>
                                        )}
                                    </div>
                                    <span className={`text-xs font-${current || done ? 'bold' : 'medium'} mt-2
                    ${done ? 'text-[#1B2A4A]' :
                                            current && isRejectNode ? 'text-red-500' :
                                                current ? 'text-[#0D7377]' : 'text-gray-400'}`}
                                    >
                                        {step}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Toggle button */}
                <button
                    onClick={onToggle}
                    aria-expanded={expanded}
                    className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-[#0D7377] py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    {expanded ? 'Hide Details' : 'View Details'}
                    <span className={`material-symbols-outlined text-[18px] transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}>
                        expand_more
                    </span>
                </button>
            </div>

            {/* Expanded panel */}
            {expanded && (
                <div className="bg-gray-50 p-6 md:p-8 border-t border-[#E2E8F0]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h4 className="text-sm font-bold text-[#1B2A4A] uppercase tracking-wider mb-3">
                                Incident Details
                            </h4>
                            <p className="text-gray-600 text-sm leading-relaxed">
                                {claim.description || 'No description provided.'}
                            </p>

                            <h4 className="text-sm font-bold text-[#1B2A4A] uppercase tracking-wider mb-3 mt-6">
                                Admin Notes
                            </h4>
                            {latestNote ? (
                                <div className="bg-white p-4 rounded-lg border border-gray-200 text-sm">
                                    <p className="text-gray-600">
                                        <span className="font-semibold text-[#1B2A4A]">
                                            {formatDate(latestNote.addedAt)}:
                                        </span>{' '}
                                        {latestNote.note}
                                    </p>
                                </div>
                            ) : (
                                <p className="text-gray-400 text-sm italic">No updates from officials yet.</p>
                            )}
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-[#1B2A4A] uppercase tracking-wider mb-3">
                                Evidence Files
                            </h4>
                            {claim.evidenceFiles?.length > 0 ? (
                                <div className="flex flex-wrap gap-3">
                                    {claim.evidenceFiles.map((f, i) => (
                                        <a
                                            key={i}
                                            href={`/uploads/${f.filename}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title={f.originalname}
                                            className="w-24 h-24 bg-gray-200 rounded-lg border border-gray-300 flex items-center justify-center overflow-hidden hover:border-[#0D7377] transition-colors"
                                        >
                                            {f.mimetype?.startsWith('image/') ? (
                                                <img
                                                    src={`/uploads/${f.filename}`}
                                                    alt={f.originalname}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <span className="material-symbols-outlined text-gray-400 text-3xl">description</span>
                                            )}
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-400 text-sm italic">No evidence attached.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
