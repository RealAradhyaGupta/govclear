import React, { useState, useRef } from 'react';
import Navbar from './ui/Navbar';
import { submitClaim } from '../services/claimService';
import { useToast } from '../store/ToastContext';

// ─── Field helpers ────────────────────────────────────────────────────────────

const INCIDENT_TYPES = [
    'Road Damage',
    'Water Supply',
    'Electricity',
    'Sanitation',
    'Other',
];

const INITIAL_FORM = {
    citizenName: '',
    citizenEmail: '',
    citizenPhone: '',
    incidentType: '',
    date: '',
    description: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
};

// ─── Success Modal ────────────────────────────────────────────────────────────

function SuccessModal({ claimId, onClose }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-card-light dark:bg-card-dark rounded-2xl shadow-xl border border-border-light dark:border-border-dark w-full max-w-md p-8 text-center animate-fade-in">
                <span className="material-icons text-secondary text-6xl mb-4 block">check_circle</span>
                <h2 className="text-2xl font-bold text-text-light dark:text-text-dark mb-2">
                    Grievance Submitted!
                </h2>
                <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
                    Your complaint has been received. Use the Claim ID below to track its status.
                </p>
                <div className="bg-background-light dark:bg-background-dark rounded-xl px-6 py-4 mb-6 border border-border-light dark:border-border-dark">
                    <p className="text-xs font-medium text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider mb-1">
                        Claim ID
                    </p>
                    <p className="text-2xl font-bold text-primary tracking-widest">{claimId}</p>
                </div>
                <p className="text-sm text-text-muted-light dark:text-text-muted-dark mb-6">
                    Save this ID — you'll need it to check updates on your complaint.
                </p>
                <button
                    onClick={onClose}
                    className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-blue-900 transition-colors"
                >
                    Done
                </button>
            </div>
        </div>
    );
}

// ─── Input helpers ────────────────────────────────────────────────────────────

const inputClass =
    'w-full rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-background-dark px-4 py-2.5 text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors placeholder:text-text-muted-light dark:placeholder:text-text-muted-dark';

const labelClass = 'block text-sm font-medium text-text-light dark:text-text-dark mb-1';

function Field({ label, error, children }) {
    return (
        <div>
            <label className={labelClass}>{label}</label>
            {children}
            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ReportIncident() {
    const [form, setForm] = useState(INITIAL_FORM);
    const [files, setFiles] = useState([]);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState('');
    const [successClaimId, setSuccessClaimId] = useState(null);
    const fileInputRef = useRef(null);
    const { addToast } = useToast();

    // ── Change handlers ─────────────────────────────────────────────────────────

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    };

    const handleFiles = (incoming) => {
        const selected = Array.from(incoming);
        const accepted = [];
        for (const file of selected) {
            if (files.length + accepted.length >= 5) {
                addToast('Maximum 5 files allowed.', 'error');
                break;
            }
            if (file.size > 10 * 1024 * 1024) {
                addToast(`${file.name} exceeds the 10 MB limit.`, 'error');
                continue;
            }
            const ok = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type);
            if (!ok) {
                addToast(`${file.name} is not an accepted file type (JPEG, PNG, WEBP, PDF only).`, 'error');
                continue;
            }
            accepted.push(file);
        }
        setFiles(prev => [...prev, ...accepted].slice(0, 5));
    };

    const handleFileInput = (e) => handleFiles(e.target.files);

    const handleDrop = (e) => {
        e.preventDefault();
        handleFiles(e.dataTransfer.files);
    };

    // ── Validation ──────────────────────────────────────────────────────────────

    const validate = () => {
        const errs = {};
        if (!form.citizenName.trim()) errs.citizenName = 'Full name is required.';
        if (!form.citizenEmail.trim()) errs.citizenEmail = 'Email is required.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.citizenEmail))
            errs.citizenEmail = 'Enter a valid email address.';
        if (form.citizenPhone && !/^[6-9]\d{9}$/.test(form.citizenPhone))
            errs.citizenPhone = 'Enter a valid 10-digit Indian mobile number.';
        if (!form.incidentType) errs.incidentType = 'Please select an incident type.';
        if (!form.date) errs.date = 'Incident date is required.';
        else if (new Date(form.date) > new Date()) errs.date = 'Date cannot be in the future.';
        if (!form.description.trim()) errs.description = 'Description is required.';
        else if (form.description.trim().length < 20)
            errs.description = 'Description must be at least 20 characters.';
        return errs;
    };

    // ── Submit ──────────────────────────────────────────────────────────────────

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError('');

        const errs = validate();
        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }

        const fd = new FormData();
        fd.append('citizenName', form.citizenName.trim());
        fd.append('citizenEmail', form.citizenEmail.trim().toLowerCase());
        fd.append('citizenPhone', form.citizenPhone.trim());
        fd.append('incidentType', form.incidentType);
        fd.append('date', form.date);
        fd.append('description', form.description.trim());

        // Location as nested fields (multer-friendly; server reads req.body)
        fd.append('location[address]', form.address.trim());
        fd.append('location[city]', form.city.trim());
        fd.append('location[state]', form.state.trim());
        fd.append('location[pincode]', form.pincode.trim());

        files.forEach((file) => fd.append('evidenceFiles', file));

        try {
            setSubmitting(true);
            const response = await submitClaim(fd);
            // Server returns { success: true, claim: { claimId, ... } }
            const claimId = response?.claim?.claimId ?? 'N/A';
            setSuccessClaimId(claimId);
            setForm(INITIAL_FORM);
            setFiles([]);
            addToast('Your claim has been submitted successfully!', 'success');
        } catch (err) {
            const msg =
                err?.response?.data?.message ||
                err?.response?.data?.errors?.join(', ') ||
                'Something went wrong. Please try again.';
            setServerError(msg);
            addToast(msg, 'error');
        } finally {
            setSubmitting(false);
        }
    };

    // ── Render ──────────────────────────────────────────────────────────────────

    return (
        <>
            {successClaimId && (
                <SuccessModal
                    claimId={successClaimId}
                    onClose={() => setSuccessClaimId(null)}
                />
            )}

            <div className="min-h-screen bg-background-light dark:bg-background-dark font-display text-text-light dark:text-text-dark flex flex-col antialiased">

                {/* Shared Navbar */}
                <Navbar />

                {/* Main */}
                <main className="flex-grow flex items-start justify-center p-6 md:p-12">
                    <div className="w-full max-w-4xl bg-card-light dark:bg-card-dark rounded-2xl shadow-sm border border-border-light dark:border-border-dark p-8 md:p-12">

                        {/* Heading */}
                        <div className="mb-10 text-center">
                            <h1 className="text-3xl md:text-4xl font-bold text-primary mb-3">
                                Submit a Civic Grievance
                            </h1>
                            <p className="text-text-muted-light dark:text-text-muted-dark text-lg max-w-2xl mx-auto">
                                Provide detailed information about the incident to help us address it promptly.
                            </p>
                        </div>

                        {/* Server error banner */}
                        {serverError && (
                            <div className="mb-6 flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl px-5 py-4 text-sm">
                                <span className="material-icons text-base">error_outline</span>
                                <span>{serverError}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="space-y-10">

                            {/* ── Section 1: Contact Details ──────────────────────────────── */}
                            <section>
                                <h2 className="text-xl font-semibold mb-5 border-b border-border-light dark:border-border-dark pb-2 flex items-center gap-2">
                                    <span className="material-icons text-text-muted-light dark:text-text-muted-dark text-xl">person</span>
                                    Contact Details
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Field label="Full Name *" error={errors.citizenName}>
                                        <input
                                            type="text"
                                            id="citizenName"
                                            name="citizenName"
                                            value={form.citizenName}
                                            onChange={handleChange}
                                            placeholder="Jane Doe"
                                            className={`${inputClass} ${errors.citizenName ? 'border-red-400' : ''}`}
                                        />
                                    </Field>

                                    <Field label="Email Address *" error={errors.citizenEmail}>
                                        <input
                                            type="email"
                                            id="citizenEmail"
                                            name="citizenEmail"
                                            value={form.citizenEmail}
                                            onChange={handleChange}
                                            placeholder="jane.doe@example.com"
                                            className={`${inputClass} ${errors.citizenEmail ? 'border-red-400' : ''}`}
                                        />
                                    </Field>

                                    <Field label="Phone Number (Optional)" error={errors.citizenPhone}>
                                        <input
                                            type="tel"
                                            id="citizenPhone"
                                            name="citizenPhone"
                                            value={form.citizenPhone}
                                            onChange={handleChange}
                                            placeholder="9876543210"
                                            className={`${inputClass} ${errors.citizenPhone ? 'border-red-400' : ''}`}
                                        />
                                    </Field>
                                </div>
                            </section>

                            {/* ── Section 2: Incident Specs ───────────────────────────────── */}
                            <section>
                                <h2 className="text-xl font-semibold mb-5 border-b border-border-light dark:border-border-dark pb-2 flex items-center gap-2">
                                    <span className="material-icons text-text-muted-light dark:text-text-muted-dark text-xl">report_problem</span>
                                    Incident Details
                                </h2>
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <Field label="Incident Type *" error={errors.incidentType}>
                                            <select
                                                id="incidentType"
                                                name="incidentType"
                                                value={form.incidentType}
                                                onChange={handleChange}
                                                className={`${inputClass} ${errors.incidentType ? 'border-red-400' : ''}`}
                                            >
                                                <option value="">Select a type...</option>
                                                {INCIDENT_TYPES.map((t) => (
                                                    <option key={t} value={t}>{t}</option>
                                                ))}
                                            </select>
                                        </Field>

                                        <Field label="Incident Date *" error={errors.date}>
                                            <input
                                                type="date"
                                                id="date"
                                                name="date"
                                                value={form.date}
                                                onChange={handleChange}
                                                max={new Date().toISOString().split('T')[0]}
                                                className={`${inputClass} ${errors.date ? 'border-red-400' : ''}`}
                                            />
                                        </Field>
                                    </div>

                                    <Field label="Detailed Description *" error={errors.description}>
                                        <textarea
                                            id="description"
                                            name="description"
                                            value={form.description}
                                            onChange={handleChange}
                                            rows={5}
                                            placeholder="Describe the issue in detail (min. 20 characters)…"
                                            className={`${inputClass} resize-y ${errors.description ? 'border-red-400' : ''}`}
                                        />
                                        <p className="mt-1 text-xs text-text-muted-light dark:text-text-muted-dark text-right">
                                            {form.description.length} / 2000
                                        </p>
                                    </Field>

                                    {/* File upload */}
                                    <div>
                                        <label className={labelClass}>
                                            Evidence / Attachments{' '}
                                            <span className="text-text-muted-light dark:text-text-muted-dark font-normal">
                                                (up to 5 files, 5 MB each)
                                            </span>
                                        </label>
                                        <div
                                            className="mt-1 flex flex-col items-center justify-center px-6 pt-6 pb-6 border-2 border-dashed border-border-light dark:border-border-dark rounded-xl bg-background-light dark:bg-background-dark hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                                            onClick={() => fileInputRef.current?.click()}
                                            onDrop={handleDrop}
                                            onDragOver={(e) => e.preventDefault()}
                                        >
                                            <span className="material-icons text-text-muted-light dark:text-text-muted-dark text-4xl mb-2">cloud_upload</span>
                                            <p className="text-sm text-text-muted-light dark:text-text-muted-dark">
                                                <span className="text-primary font-medium">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="text-xs text-text-muted-light dark:text-text-muted-dark mt-1">
                                                PNG, JPG, WEBP, PDF — max 5 MB each
                                            </p>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                id="evidenceFiles"
                                                name="evidenceFiles"
                                                className="sr-only"
                                                multiple
                                                accept="image/jpeg,image/png,image/webp,application/pdf"
                                                onChange={handleFileInput}
                                            />
                                        </div>

                                        {/* File list */}
                                        {files.length > 0 && (
                                            <ul className="mt-3 space-y-1">
                                                {files.map((f, i) => (
                                                    <li
                                                        key={i}
                                                        className="flex items-center gap-2 text-sm text-text-muted-light dark:text-text-muted-dark"
                                                    >
                                                        <span className="material-icons text-base text-secondary">attach_file</span>
                                                        <span className="truncate">{f.name}</span>
                                                        <span className="ml-auto shrink-0">
                                                            {(f.size / 1024).toFixed(0)} KB
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            </section>

                            {/* ── Section 3: Location ─────────────────────────────────────── */}
                            <section>
                                <h2 className="text-xl font-semibold mb-5 border-b border-border-light dark:border-border-dark pb-2 flex items-center gap-2">
                                    <span className="material-icons text-text-muted-light dark:text-text-muted-dark text-xl">place</span>
                                    Location Details
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <Field label="Street Address / Landmark">
                                            <input
                                                type="text"
                                                id="address"
                                                name="address"
                                                value={form.address}
                                                onChange={handleChange}
                                                placeholder="12, MG Road, Near Bus Stop"
                                                className={inputClass}
                                            />
                                        </Field>
                                    </div>

                                    <Field label="City">
                                        <input
                                            type="text"
                                            id="city"
                                            name="city"
                                            value={form.city}
                                            onChange={handleChange}
                                            placeholder="Bengaluru"
                                            className={inputClass}
                                        />
                                    </Field>

                                    <Field label="State">
                                        <input
                                            type="text"
                                            id="state"
                                            name="state"
                                            value={form.state}
                                            onChange={handleChange}
                                            placeholder="Karnataka"
                                            className={inputClass}
                                        />
                                    </Field>

                                    <Field label="Pincode">
                                        <input
                                            type="text"
                                            id="pincode"
                                            name="pincode"
                                            value={form.pincode}
                                            onChange={handleChange}
                                            placeholder="560001"
                                            className={inputClass}
                                        />
                                    </Field>
                                </div>
                            </section>

                            {/* ── Actions ─────────────────────────────────────────────────── */}
                            <div className="pt-6 border-t border-border-light dark:border-border-dark flex flex-col sm:flex-row items-center justify-end gap-4">
                                <button
                                    type="button"
                                    onClick={() => { setForm(INITIAL_FORM); setFiles([]); setErrors({}); setServerError(''); }}
                                    className="w-full sm:w-auto px-8 py-3 rounded-xl font-medium text-text-muted-light dark:text-text-muted-dark border border-border-light dark:border-border-dark hover:bg-background-light dark:hover:bg-background-dark transition-colors"
                                >
                                    Clear
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full sm:w-auto bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-900 transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {submitting ? (
                                        <>
                                            <span className="material-icons text-lg animate-spin">refresh</span>
                                            Submitting…
                                        </>
                                    ) : (
                                        <>
                                            Submit Grievance
                                            <span className="material-icons text-lg">send</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </main>

                {/* Footer */}
                <footer className="bg-card-light dark:bg-card-dark border-t border-border-light dark:border-border-dark py-8 px-6 md:px-12 text-center text-sm text-text-muted-light dark:text-text-muted-dark">
                    <div className="flex flex-col md:flex-row justify-center items-center gap-4 mb-3">
                        <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
                        <span className="hidden md:inline">•</span>
                        <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
                        <span className="hidden md:inline">•</span>
                        <a href="#" className="hover:text-primary transition-colors">Accessibility</a>
                    </div>
                    <p>© 2025 GovClear Platform. All rights reserved.</p>
                </footer>

            </div>
        </>
    );
}