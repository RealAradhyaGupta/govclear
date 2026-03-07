// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

function daysBetween(a, b) {
  if (!a || !b) return null;
  return Math.max(0, Math.round((new Date(b) - new Date(a)) / 86400000));
}

function statusColor(status) {
  const map = {
    Pending: '#D97706',
    'Under Review': '#2563EB',
    'In Progress': '#0D7377',
    Resolved: '#16A34A',
    Rejected: '#DC2626',
  };
  return map[status] || '#6B7280';
}

function lastNote(claim) {
  if (!claim.adminNotes || !claim.adminNotes.length) return null;
  return [...claim.adminNotes].sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt))[0];
}

// ─── Base wrapper ─────────────────────────────────────────────────────────────

function wrap(content) {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden">
      <div style="background:#1B2A4A;padding:24px 32px">
        <span style="font-size:22px;font-weight:700;color:#ffffff">Gov<span style="color:#0D7377">Clear</span></span>
        <span style="color:rgba(255,255,255,0.5);font-size:13px;margin-left:8px">Civic Services Portal</span>
      </div>
      <div style="padding:32px">
        ${content}
      </div>
      <div style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:20px 32px;text-align:center">
        <p style="color:#9CA3AF;font-size:12px;margin:0">© 2025 GovClear Civic Services Portal. All rights reserved.</p>
        <p style="color:#9CA3AF;font-size:12px;margin:4px 0 0">A Government of India Initiative</p>
      </div>
    </div>
  `;
}

function btn(href, label) {
  return `<a href="${href}" style="display:inline-block;margin-top:24px;padding:12px 28px;background:#0D7377;color:#ffffff;font-weight:600;font-size:15px;text-decoration:none;border-radius:8px">${label}</a>`;
}

function infoBox(rows) {
  const rowsHtml = rows.map(([label, value]) => `
    <tr>
      <td style="padding:8px 12px;color:#6B7280;font-size:13px;white-space:nowrap;vertical-align:top">${label}</td>
      <td style="padding:8px 12px;color:#1B2A4A;font-weight:600;font-size:13px">${value}</td>
    </tr>
  `).join('');
  return `
    <table style="width:100%;border-collapse:collapse;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;margin:16px 0;overflow:hidden">
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
}

// ─── Template 1 — claimSubmitted ─────────────────────────────────────────────

function claimSubmitted(claim) {
  const trackUrl = `${process.env.CLIENT_CITIZEN_URL}/track?email=${encodeURIComponent(claim.citizenEmail)}`;
  const content = `
    <h2 style="color:#1B2A4A;font-size:22px;font-weight:700;margin:0 0 8px">Claim Submitted Successfully</h2>
    <p style="color:#6B7280;font-size:14px;margin:0 0 24px">We've received your civic grievance report.</p>

    <p style="color:#374151;font-size:15px">Dear <strong>${claim.citizenName}</strong>,</p>
    <p style="color:#374151;font-size:15px;line-height:1.6">
      Your civic grievance has been successfully submitted. Here are your details:
    </p>

    ${infoBox([
    ['Claim ID', `<span style="font-family:monospace;color:#0D7377;font-size:14px">${claim.claimId}</span>`],
    ['Incident Type', claim.incidentType],
    ['Location', `${claim.location?.city || '—'}, ${claim.location?.state || '—'}`],
    ['Submitted', fmtDate(claim.createdAt)],
    ['Status', `<span style="background:#FEF3C7;color:#D97706;padding:2px 10px;border-radius:20px;font-size:12px;font-weight:600">Pending</span>`],
  ])}

    <p style="color:#374151;font-size:14px;line-height:1.6">
      You can track your claim status at any time using your registered email address.
    </p>
    ${btn(trackUrl, 'Track My Claim →')}
    <p style="color:#9CA3AF;font-size:13px;margin-top:20px">Expected first response within 24 hours.</p>
  `;
  return {
    subject: `Your claim has been submitted — ${claim.claimId}`,
    html: wrap(content),
  };
}

// ─── Template 2 — statusUpdated ──────────────────────────────────────────────

function statusUpdated(claim, previousStatus) {
  const trackUrl = `${process.env.CLIENT_CITIZEN_URL}/track?email=${encodeURIComponent(claim.citizenEmail)}`;
  const note = lastNote(claim);
  const noteBox = note
    ? `<div style="background:#EFF6FF;border-left:4px solid #2563EB;padding:16px;border-radius:4px;margin:16px 0">
        <p style="color:#1E40AF;font-size:13px;font-weight:600;margin:0 0 4px">Note from official:</p>
        <p style="color:#1E3A8A;font-size:14px;margin:0;font-style:italic">"${note.note}"</p>
       </div>`
    : '';
  const officerLine = claim.assignedTo?.name
    ? `<p style="color:#374151;font-size:14px;margin:8px 0">
        <strong>Assigned Officer:</strong> ${claim.assignedTo.name}${claim.assignedTo.department ? `, ${claim.assignedTo.department}` : ''}
       </p>`
    : '';

  const content = `
    <h2 style="color:#1B2A4A;font-size:22px;font-weight:700;margin:0 0 8px">Claim Status Updated</h2>
    <p style="color:#374151;font-size:15px">Dear <strong>${claim.citizenName}</strong>,</p>
    <p style="color:#374151;font-size:15px;line-height:1.6">Your claim status has been updated:</p>

    <div style="display:flex;align-items:center;gap:12px;padding:16px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;margin:16px 0">
      <span style="background:#F3F4F6;color:#6B7280;padding:4px 14px;border-radius:20px;font-size:13px;font-weight:600">${previousStatus}</span>
      <span style="color:#9CA3AF;font-size:18px">→</span>
      <span style="background:${statusColor(claim.status)}22;color:${statusColor(claim.status)};padding:4px 14px;border-radius:20px;font-size:13px;font-weight:700;border:1px solid ${statusColor(claim.status)}44">${claim.status}</span>
    </div>

    ${infoBox([['Claim ID', `<span style="font-family:monospace;color:#0D7377">${claim.claimId}</span>`]])}

    ${noteBox}
    ${officerLine}
    ${btn(trackUrl, 'Track My Claim →')}
  `;
  return {
    subject: `Claim ${claim.claimId} status updated — ${claim.status}`,
    html: wrap(content),
  };
}

// ─── Template 3 — claimResolved ──────────────────────────────────────────────

function claimResolved(claim) {
  const trackUrl = `${process.env.CLIENT_CITIZEN_URL}/track?email=${encodeURIComponent(claim.citizenEmail)}`;
  const note = lastNote(claim);
  const days = daysBetween(claim.createdAt, claim.resolvedAt);
  const noteBox = note
    ? `<div style="background:#F0FDF4;border-left:4px solid #16A34A;padding:16px;border-radius:4px;margin:16px 0">
        <p style="color:#15803D;font-size:13px;font-weight:600;margin:0 0 4px">Resolution note:</p>
        <p style="color:#14532D;font-size:14px;margin:0;font-style:italic">"${note.note}"</p>
       </div>`
    : '';

  const content = `
    <div style="background:#16A34A;border-radius:8px;padding:20px;text-align:center;margin-bottom:24px">
      <p style="color:#ffffff;font-size:28px;margin:0">✓</p>
      <p style="color:#ffffff;font-size:18px;font-weight:700;margin:4px 0 0">Issue Resolved</p>
    </div>

    <p style="color:#374151;font-size:15px">Dear <strong>${claim.citizenName}</strong>,</p>
    <p style="color:#374151;font-size:15px;line-height:1.6">
      Your civic grievance has been successfully resolved. Thank you for bringing this to our attention.
    </p>

    ${infoBox([
    ['Claim ID', `<span style="font-family:monospace;color:#0D7377">${claim.claimId}</span>`],
    ['Incident Type', claim.incidentType],
    ['Resolved On', fmtDate(claim.resolvedAt)],
    ['Time Taken', days !== null ? `${days} day${days !== 1 ? 's' : ''}` : '—'],
  ])}

    ${noteBox}

    <p style="color:#374151;font-size:15px;line-height:1.6;margin-top:16px">
      Thank you for helping improve your community. Your feedback makes a difference.
    </p>
    <a href="${process.env.CLIENT_CITIZEN_URL}/report"
       style="display:inline-block;margin-top:20px;padding:12px 28px;background:#1B2A4A;color:#ffffff;font-weight:600;font-size:14px;text-decoration:none;border-radius:8px">
      File Another Report
    </a>
  `;
  return {
    subject: `Your claim ${claim.claimId} has been resolved ✓`,
    html: wrap(content),
  };
}

// ─── Template 4 — claimRejected ──────────────────────────────────────────────

function claimRejected(claim) {
  const note = lastNote(claim);
  const reasonBox = note
    ? `<div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:16px;margin:16px 0">
        <p style="color:#991B1B;font-size:13px;font-weight:600;margin:0 0 4px">Reason provided:</p>
        <p style="color:#7F1D1D;font-size:14px;margin:0">"${note.note}"</p>
       </div>`
    : `<div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:16px;margin:16px 0">
        <p style="color:#7F1D1D;font-size:14px;margin:0">No specific reason was provided. Please contact support for more information.</p>
       </div>`;

  const content = `
    <h2 style="color:#1B2A4A;font-size:22px;font-weight:700;margin:0 0 8px">Update on Your Claim</h2>
    <p style="color:#374151;font-size:15px">Dear <strong>${claim.citizenName}</strong>,</p>
    <p style="color:#374151;font-size:15px;line-height:1.6">
      After careful review, your claim could not be processed at this time.
    </p>

    ${infoBox([
    ['Claim ID', `<span style="font-family:monospace;color:#0D7377">${claim.claimId}</span>`],
    ['Incident Type', claim.incidentType],
    ['Status', `<span style="background:#FEE2E2;color:#DC2626;padding:2px 10px;border-radius:20px;font-size:12px;font-weight:600">Rejected</span>`],
  ])}

    ${reasonBox}

    <p style="color:#374151;font-size:14px;line-height:1.6">
      If you believe this decision is incorrect, you may file a new report with additional supporting details.
    </p>
    <a href="${process.env.CLIENT_CITIZEN_URL}/report"
       style="display:inline-block;margin-top:20px;padding:12px 28px;background:#0D7377;color:#ffffff;font-weight:600;font-size:14px;text-decoration:none;border-radius:8px">
      File a New Report →
    </a>
  `;
  return {
    subject: `Update on your claim ${claim.claimId}`,
    html: wrap(content),
  };
}

// ─── Template 5 — officerAssigned ────────────────────────────────────────────

function officerAssigned(claim, officer) {
  const dashboardUrl = `${process.env.CLIENT_ADMIN_URL}/#!/claim/${claim.claimId}`;
  const priorityColor = { Low: '#16A34A', Medium: '#D97706', High: '#EA580C', Critical: '#DC2626' };
  const pColor = priorityColor[claim.priority] || '#6B7280';
  const desc = claim.description
    ? (claim.description.length > 200 ? claim.description.slice(0, 200) + '…' : claim.description)
    : '—';

  const content = `
    <h2 style="color:#1B2A4A;font-size:22px;font-weight:700;margin:0 0 8px">New Claim Assigned to You</h2>
    <p style="color:#374151;font-size:15px">Dear <strong>${officer.name}</strong>,</p>
    <p style="color:#374151;font-size:15px;line-height:1.6">
      A new civic claim has been assigned to you. Please review and take appropriate action.
    </p>

    ${infoBox([
    ['Claim ID', `<span style="font-family:monospace;color:#0D7377;font-size:14px">${claim.claimId}</span>`],
    ['Type', claim.incidentType],
    ['Location', `${claim.location?.city || '—'}, ${claim.location?.state || '—'}`],
    ['Citizen', claim.citizenName],
    ['Priority', `<span style="background:${pColor}22;color:${pColor};padding:2px 10px;border-radius:20px;font-size:12px;font-weight:600;border:1px solid ${pColor}44">${claim.priority}</span>`],
    ['Submitted', fmtDate(claim.createdAt)],
  ])}

    <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:16px;margin:16px 0">
      <p style="color:#6B7280;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 8px">Description</p>
      <p style="color:#374151;font-size:14px;line-height:1.6;margin:0">${desc}</p>
    </div>

    <p style="color:#374151;font-size:14px">
      Please log in to the admin dashboard to manage this claim.
    </p>
    ${btn(dashboardUrl, 'View Claim in Dashboard →')}
  `;
  return {
    subject: `New claim assigned to you — ${claim.claimId}`,
    html: wrap(content),
  };
}

// ─── Exports ──────────────────────────────────────────────────────────────────

module.exports = { claimSubmitted, statusUpdated, claimResolved, claimRejected, officerAssigned };