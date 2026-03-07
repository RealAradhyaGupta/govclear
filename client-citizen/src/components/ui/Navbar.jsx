import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Shared GovClear navigation bar.
 * Active-page button is filled; the other is outlined.
 * On home (/), both buttons are outlined.
 */
export default function Navbar() {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const onTrack = pathname === '/track';
    const onReport = pathname === '/report';

    // Filled (solid) style
    const solid = 'px-5 py-2.5 rounded-lg bg-[#0D7377] text-white font-semibold text-sm hover:opacity-90 transition-opacity shadow-sm';
    // Outline (stroke) style
    const outline = 'px-5 py-2.5 rounded-lg border-2 border-[#0D7377] text-[#0D7377] font-semibold text-sm hover:bg-[#0D7377]/5 transition-colors';

    return (
        <header className="h-[68px] bg-white border-b border-[#E2E8F0] flex items-center justify-between px-8 md:px-12 xl:px-24 sticky top-0 z-50">
            <div
                className="flex items-center gap-1 cursor-pointer"
                onClick={() => navigate('/')}
            >
                <span className="material-symbols-outlined text-[#0D7377] text-[32px]">account_balance</span>
                <span className="text-[24px] font-bold tracking-tight text-[#1B2A4A]">
                    Gov<span className="text-[#0D7377]">Clear</span>
                </span>
            </div>
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/track')}
                    className={onTrack ? solid : outline}
                >
                    Track My Claim
                </button>
                <button
                    onClick={() => navigate('/report')}
                    className={onReport ? solid : outline}
                >
                    File a Report
                </button>
            </div>
        </header>
    );
}
