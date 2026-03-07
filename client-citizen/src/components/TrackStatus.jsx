< !DOCTYPE html >
    <html lang="en"><head>
        <meta charset="utf-8" />
        <meta content="width=device-width, initial-scale=1.0" name="viewport" />
        <title>GovClear Track Claim Page Desktop</title>
        <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet" />
        <style type="text/tailwindcss">
            :root {
                --navy: #1B2A4A;
            --navy-dark: #0F172A;
            --teal: #0D7377;
            --amber: #D4860A;
            --gray-light: #F8FAFC;
            --border-color: #E2E8F0;
        }
            body {
                font - family: 'Inter', sans-serif;
        }
            .text-navy {color: var(--navy); }
            .bg-navy {background - color: var(--navy); }
            .text-teal {color: var(--teal); }
            .bg-teal {background - color: var(--teal); }
            .border-teal {border - color: var(--teal); }
            .text-amber {color: var(--amber); }
            .bg-amber {background - color: var(--amber); }
            .bg-navy-dark {background - color: var(--navy-dark); }
            .bg-gray-light {background - color: var(--gray-light); }
            .border-gray {border - color: var(--border-color); }
        </style>
    </head>
        <body class="bg-gray-light text-gray-800 antialiased min-h-screen flex flex-col">
            <header class="h-[68px] bg-white border-b border-gray flex items-center justify-between px-8 md:px-12 xl:px-24 sticky top-0 z-50">
                <div class="flex items-center gap-1">
                    <span class="material-symbols-outlined text-teal text-[32px]">account_balance</span>
                    <span class="text-[24px] font-bold tracking-tight text-navy">Gov<span class="text-teal">Clear</span></span>
                </div>
                <div class="flex items-center gap-4">
                    <button class="px-5 py-2.5 rounded-lg border-2 border-teal text-teal font-semibold text-sm hover:bg-teal/5 transition-colors">Track My Claim</button>
                    <button class="px-5 py-2.5 rounded-lg bg-teal text-white font-semibold text-sm hover:bg-opacity-90 transition-colors shadow-sm">File a Report</button>
                </div>
            </header>
            <section class="h-[180px] bg-navy flex items-center px-8 md:px-12 xl:px-24 relative overflow-hidden">
                <div class="absolute top-0 right-0 w-[400px] h-[400px] bg-teal opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                <div class="max-w-7xl mx-auto w-full flex justify-between items-center relative z-10">
                    <div>
                        <span class="text-teal font-semibold text-xs tracking-wider uppercase mb-2 block">CLAIM STATUS TRACKER</span>
                        <h1 class="text-3xl font-bold text-white mb-2">Track Your Claim</h1>
                        <p class="text-gray-300 text-sm">Enter your registered email or Claim ID to view real-time updates.</p>
                    </div>
                    <div class="text-sm font-medium">
                        <a class="text-white hover:text-teal transition-colors" href="#">Home</a>
                        <span class="text-gray-500 mx-2">&gt;</span>
                        <span class="text-teal">Track Claim</span>
                    </div>
                </div>
            </section>
            <section class="px-8 md:px-12 xl:px-24 -mt-10 relative z-20 mb-12">
                <div class="max-w-[860px] mx-auto bg-white rounded-xl shadow-md border border-gray overflow-hidden">
                    <div class="flex border-b border-gray">
                        <button class="flex-1 py-4 text-center font-semibold text-teal border-b-2 border-teal bg-teal/5 transition-colors">Search by Email</button>
                        <button class="flex-1 py-4 text-center font-medium text-gray-500 hover:text-navy hover:bg-gray-50 transition-colors">Search by Claim ID</button>
                    </div>
                    <div class="p-6 md:p-8">
                        <form class="flex flex-col md:flex-row gap-4 items-end">
                            <div class="flex-1 w-full">
                                <label class="block text-sm font-semibold text-navy mb-2" for="email-search">Registered Email Address</label>
                                <input class="w-full h-[48px] px-4 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal focus:border-teal text-gray-800" id="email-search" placeholder="e.g. user@example.com" type="email" value="arjun.kumar@email.com" />
                            </div>
                            <button class="h-[48px] px-8 bg-teal text-white font-semibold rounded-lg hover:bg-opacity-90 transition-colors shadow-sm flex items-center justify-center gap-2 w-full md:w-auto" type="button">
                                <span class="material-symbols-outlined text-sm">search</span>
                                Search Claims
                            </button>
                        </form>
                    </div>
                </div>
            </section>
            <section class="flex-grow px-8 md:px-12 xl:px-24 pb-20">
                <div class="max-w-5xl mx-auto">
                    <div class="mb-6 flex justify-between items-end border-b border-gray pb-4">
                        <h2 class="text-lg font-semibold text-navy">Showing 2 claims for <span class="text-teal">arjun.kumar@email.com</span></h2>
                        <div class="flex items-center gap-2 text-sm text-gray-500">
                            <span class="material-symbols-outlined text-[18px]">filter_list</span>
                            <span>Sort by: Newest First</span>
                        </div>
                    </div>
                    <div class="bg-white rounded-xl shadow-sm border border-gray mb-6 overflow-hidden">
                        <div class="p-6 md:p-8">
                            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                                <div class="flex flex-wrap items-center gap-3">
                                    <span class="font-mono text-sm font-bold bg-gray-100 text-navy px-3 py-1 rounded-md border border-gray-200">GC-2023-8942</span>
                                    <span class="text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-50 px-2.5 py-1 rounded border border-gray-200 flex items-center gap-1">
                                        <span class="material-symbols-outlined text-[14px]">add_road</span> ROAD DAMAGE
                                    </span>
                                    <span class="text-xs font-bold uppercase tracking-wider text-amber bg-amber-50 px-2.5 py-1 rounded border border-amber-200">Medium Priority</span>
                                </div>
                                <div class="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-full">
                                    <span class="relative flex h-2.5 w-2.5">
                                        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                        <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                                    </span>
                                    <span class="text-sm font-bold tracking-wide">In Progress</span>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 text-sm">
                                <div>
                                    <span class="block text-gray-500 mb-1 text-xs uppercase font-semibold">Date Reported</span>
                                    <span class="font-medium text-navy flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-gray-400">calendar_today</span> Oct 12, 2023</span>
                                </div>
                                <div>
                                    <span class="block text-gray-500 mb-1 text-xs uppercase font-semibold">Location</span>
                                    <span class="font-medium text-navy flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-gray-400">location_on</span> MG Road, Ward 4</span>
                                </div>
                                <div>
                                    <span class="block text-gray-500 mb-1 text-xs uppercase font-semibold">Assigned To</span>
                                    <span class="font-medium text-navy flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-gray-400">badge</span> Officer R. Sharma</span>
                                </div>
                                <div>
                                    <span class="block text-gray-500 mb-1 text-xs uppercase font-semibold">Last Updated</span>
                                    <span class="font-medium text-navy flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-gray-400">update</span> 2 hours ago</span>
                                </div>
                            </div>
                            <div class="relative py-4 mb-8">
                                <div class="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-gray-200"></div>
                                <div class="absolute left-0 top-1/2 -translate-y-1/2 w-[50%] h-[2px] bg-teal"></div>
                                <div class="relative flex justify-between">
                                    <div class="flex flex-col items-center">
                                        <div class="w-8 h-8 rounded-full bg-teal text-white flex items-center justify-center relative z-10 border-4 border-white shadow-sm">
                                            <span class="material-symbols-outlined text-[16px]">check</span>
                                        </div>
                                        <span class="text-xs font-bold text-navy mt-2">Submitted</span>
                                    </div>
                                    <div class="flex flex-col items-center">
                                        <div class="w-8 h-8 rounded-full bg-teal text-white flex items-center justify-center relative z-10 border-4 border-white shadow-sm">
                                            <span class="material-symbols-outlined text-[16px]">check</span>
                                        </div>
                                        <span class="text-xs font-bold text-navy mt-2">Assigned</span>
                                    </div>
                                    <div class="flex flex-col items-center">
                                        <div class="w-8 h-8 rounded-full bg-white border-2 border-teal text-teal flex items-center justify-center relative z-10 shadow-sm">
                                            <span class="relative flex h-3 w-3">
                                                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal opacity-75"></span>
                                                <span class="relative inline-flex rounded-full h-3 w-3 bg-teal"></span>
                                            </span>
                                        </div>
                                        <span class="text-xs font-bold text-teal mt-2">In Progress</span>
                                    </div>
                                    <div class="flex flex-col items-center">
                                        <div class="w-8 h-8 rounded-full bg-gray-100 border-2 border-gray-300 text-gray-400 flex items-center justify-center relative z-10">
                                            <span class="material-symbols-outlined text-[16px]">build</span>
                                        </div>
                                        <span class="text-xs font-medium text-gray-400 mt-2">Resolved</span>
                                    </div>
                                    <div class="flex flex-col items-center">
                                        <div class="w-8 h-8 rounded-full bg-gray-100 border-2 border-gray-300 text-gray-400 flex items-center justify-center relative z-10">
                                            <span class="material-symbols-outlined text-[16px]">verified</span>
                                        </div>
                                        <span class="text-xs font-medium text-gray-400 mt-2">Closed</span>
                                    </div>
                                </div>
                            </div>
                            <button class="w-full flex items-center justify-center gap-2 text-sm font-semibold text-teal py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                View Details
                                <span class="material-symbols-outlined text-[18px]">expand_more</span>
                            </button>
                        </div>
                        <div class="bg-gray-50 p-6 md:p-8 border-t border-gray">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <h4 class="text-sm font-bold text-navy uppercase tracking-wider mb-3">Incident Details</h4>
                                    <p class="text-gray-600 text-sm leading-relaxed mb-4">Large pothole formed after recent rains, causing traffic delays and minor accidents for two-wheelers. Approximately 3 feet wide and quite deep.</p>
                                    <h4 class="text-sm font-bold text-navy uppercase tracking-wider mb-3 mt-6">Admin Notes</h4>
                                    <div class="bg-white p-4 rounded-lg border border-gray-200 text-sm">
                                        <p class="text-gray-600"><span class="font-semibold text-navy">Oct 14, 09:30 AM:</span> Team dispatched to location. Material procurement requested. Expected resolution by tomorrow evening.</p>
                                    </div>
                                </div>
                                <div>
                                    <h4 class="text-sm font-bold text-navy uppercase tracking-wider mb-3">Evidence Files</h4>
                                    <div class="flex gap-3">
                                        <div class="w-24 h-24 bg-gray-200 rounded-lg border border-gray-300 flex items-center justify-center overflow-hidden">
                                            <span class="material-symbols-outlined text-gray-400 text-3xl">image</span>
                                        </div>
                                        <div class="w-24 h-24 bg-gray-200 rounded-lg border border-gray-300 flex items-center justify-center overflow-hidden">
                                            <span class="material-symbols-outlined text-gray-400 text-3xl">image</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="bg-white rounded-xl shadow-sm border border-gray overflow-hidden">
                        <div class="p-6 md:p-8">
                            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                                <div class="flex flex-wrap items-center gap-3">
                                    <span class="font-mono text-sm font-bold bg-gray-100 text-navy px-3 py-1 rounded-md border border-gray-200">GC-2023-7105</span>
                                    <span class="text-xs font-bold uppercase tracking-wider text-gray-500 bg-gray-50 px-2.5 py-1 rounded border border-gray-200 flex items-center gap-1">
                                        <span class="material-symbols-outlined text-[14px]">water_drop</span> WATER SUPPLY
                                    </span>
                                    <span class="text-xs font-bold uppercase tracking-wider text-green-700 bg-green-50 px-2.5 py-1 rounded border border-green-200">Low Priority</span>
                                </div>
                                <div class="flex items-center gap-1 bg-green-50 border border-green-200 text-green-700 px-3 py-1.5 rounded-full">
                                    <span class="material-symbols-outlined text-[16px]">check_circle</span>
                                    <span class="text-sm font-bold tracking-wide">Resolved</span>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                                <div>
                                    <span class="block text-gray-500 mb-1 text-xs uppercase font-semibold">Date Reported</span>
                                    <span class="font-medium text-navy flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-gray-400">calendar_today</span> Sep 28, 2023</span>
                                </div>
                                <div>
                                    <span class="block text-gray-500 mb-1 text-xs uppercase font-semibold">Location</span>
                                    <span class="font-medium text-navy flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-gray-400">location_on</span> Nehru Park Area</span>
                                </div>
                                <div>
                                    <span class="block text-gray-500 mb-1 text-xs uppercase font-semibold">Assigned To</span>
                                    <span class="font-medium text-navy flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-gray-400">badge</span> Water Dept T-3</span>
                                </div>
                                <div>
                                    <span class="block text-gray-500 mb-1 text-xs uppercase font-semibold">Last Updated</span>
                                    <span class="font-medium text-navy flex items-center gap-1"><span class="material-symbols-outlined text-[16px] text-gray-400">update</span> Oct 02, 2023</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <section class="bg-white border-t border-gray py-12">
                <div class="max-w-7xl mx-auto px-8 flex flex-col items-center text-center">
                    <div class="w-12 h-12 bg-teal/10 rounded-full flex items-center justify-center mb-4">
                        <span class="material-symbols-outlined text-teal text-[24px]">help</span>
                    </div>
                    <h3 class="text-lg font-bold text-navy mb-2">Can't find your claim?</h3>
                    <p class="text-gray-500 mb-6 text-sm">Ensure your Email or Claim ID is entered correctly, or reach out to our support team for assistance.</p>
                    <button class="px-6 py-2.5 rounded-lg border-2 border-gray-300 text-navy font-semibold text-sm hover:border-teal hover:text-teal transition-colors">Contact Support</button>
                </div>
            </section>
            <footer class="bg-navy-dark pt-16 pb-8 px-8 md:px-12 xl:px-24 border-t border-white/10 mt-auto">
                <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 mb-12">
                    <div class="flex flex-col items-center md:items-start gap-2">
                        <div class="flex items-center gap-1">
                            <span class="material-symbols-outlined text-teal text-[28px]">account_balance</span>
                            <span class="text-[20px] font-bold tracking-tight text-white">Gov<span class="text-teal">Clear</span></span>
                        </div>
                        <p class="text-gray-400 text-sm">A Government of India Initiative</p>
                    </div>
                    <nav class="flex flex-wrap justify-center gap-6 text-sm font-medium text-gray-300">
                        <a class="hover:text-white transition-colors" href="#">About Us</a>
                        <a class="hover:text-white transition-colors" href="#">Privacy Policy</a>
                        <a class="hover:text-white transition-colors" href="#">Terms of Service</a>
                        <a class="hover:text-white transition-colors" href="#">Accessibility Statement</a>
                    </nav>
                    <div>
                        <a class="flex items-center gap-2 text-teal hover:text-white transition-colors text-sm font-medium" href="#">
                            <span class="material-symbols-outlined text-[20px]">help</span>
                            Support Center
                        </a>
                    </div>
                </div>
                <div class="text-center text-gray-500 text-xs pt-8 border-t border-white/10">
                    <p>© 2024 GovClear Civic Services Portal. All rights reserved.</p>
                </div>
            </footer>

        </body></html>