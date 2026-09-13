import {
  assemblePremiumEmail,
  assembleSaasEmail,
  escapeHtml,
} from "./emailHtmlShared.js";
import {
  QUIZ_QUESTIONS,
  NIST_FUNCTION_LABEL,
  type NistFunction,
  type QuizQuestion,
} from "../src/data/securityQuizQuestions.js";
export interface PostureProfile {
  label: string;
  description: string;
  color: "red" | "amber" | "blue" | "emerald" | "green";
}

export function getPostureProfile(avg: number): PostureProfile {
  if (avg < 1.75) {
    return {
      label: "Reactive",
      description: "Security practices are largely ad hoc. Significant gaps exist across core controls.",
      color: "red",
    };
  }
  if (avg < 2.5) {
    return {
      label: "Developing",
      description: "Some controls exist but implementation is inconsistent. Priority remediation needed.",
      color: "amber",
    };
  }
  if (avg < 3.25) {
    return {
      label: "Defined",
      description: "Foundational controls are in place. Focus on consistency, evidence, and audit readiness.",
      color: "blue",
    };
  }
  if (avg < 4.0) {
    return {
      label: "Managed",
      description: "Strong program with measurable controls. Optimize gaps in weaker functions.",
      color: "emerald",
    };
  }
  return {
    label: "Optimizing",
    description: "Mature security posture. Continuous improvement and auditor-ready documentation.",
    color: "green",
  };
}

const FONT = "Roboto, 'Google Sans', Helvetica, Arial, sans-serif";
const TEXT = "#334155";
const MUTED = "#64748b";
const BORDER = "#e2e8f0";
const BRAND = "#305CDE";

const QUESTION_MAP = new Map<string, QuizQuestion>(QUIZ_QUESTIONS.map((q) => [q.nistId, q]));

export interface AssessmentLeadResultsForEmail {
  overallMaturity?: number;
  postureProfile?: string;
  totalGaps?: number;
  gapRate?: number;
  estimatedReadiness?: number;
  functionBreakdown?: Record<string, number>;
  topGaps?: {
    nistId?: string;
    question?: string;
    answer?: string;
    function?: string;
    category?: string;
    remediation?: string;
  }[];
  answers?: {
    nistId?: string;
    answer?: string;
    question?: string;
    function?: string;
    category?: string;
    remediation?: string;
  }[];
}

export interface AssessmentLeadForEmail {
  fullName: string;
  email: string;
  companyName?: string;
  jobTitle?: string;
  submittedAtUtc: string;
  results: AssessmentLeadResultsForEmail;
}

function formatScoreDisplay(val: number | undefined): string {
  const num = typeof val === "number" && !isNaN(val) ? val : 0;
  return num % 1 === 0 ? `${num}.0` : num.toFixed(1);
}

function scoreHero(score: number, postureProfile?: string, profileDesc?: string): string {
  const num = Math.max(0, Math.min(5, typeof score === "number" && !isNaN(score) ? score : 0));
  const scoreDisplay = formatScoreDisplay(num);
  const pct = Math.round((num / 5) * 100);
  const profileLabel = postureProfile ? escapeHtml(postureProfile) : "Emerging";
  const descHtml = profileDesc
    ? `<p style="margin:8px 0 0;font-size:13px;line-height:1.5;color:${MUTED};font-family:${FONT};max-width:460px;margin-left:auto;margin-right:auto;">${escapeHtml(profileDesc)}</p>`
    : "";

  return `
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:linear-gradient(135deg,#f8fafc 0%,#eef2ff 100%);border:1px solid ${BORDER};border-radius:14px;overflow:hidden;margin-bottom:20px;">
  <tr>
    <td style="padding:26px 22px;text-align:center;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${MUTED};font-family:${FONT};">Overall Maturity Score</p>
      <p style="margin:0 0 14px;font-size:52px;line-height:1;font-weight:800;color:#0f172a;font-family:${FONT};">${scoreDisplay}<span style="font-size:22px;font-weight:600;color:${MUTED};">/5.0</span></p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:320px;margin:0 auto 14px;">
        <tr>
          <td style="background:#e2e8f0;border-radius:999px;height:8px;padding:0;">
            <div style="width:${pct}%;max-width:100%;background:linear-gradient(90deg,${BRAND},#5B7FE8);border-radius:999px;height:8px;line-height:8px;font-size:0;">&nbsp;</div>
          </td>
        </tr>
      </table>
      <div style="display:inline-block;padding:5px 14px;border-radius:999px;background:#e0e7ff;border:1px solid #c7d2fe;color:#3730a3;font-size:12px;font-weight:700;letter-spacing:0.04em;font-family:${FONT};">
        Posture Profile: ${profileLabel}
      </div>
      ${descHtml}
    </td>
  </tr>
</table>`;
}

function metricTiles(gaps: number, gapRate: number, readiness: number): string {
  const tile = (label: string, value: string, accent: string) => `
<td width="33%" style="padding:0 4px;vertical-align:top;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff;border:1px solid ${BORDER};border-radius:12px;">
    <tr>
      <td style="padding:14px 10px;text-align:center;">
        <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${MUTED};font-family:${FONT};">${label}</p>
        <p style="margin:0;font-size:22px;line-height:1.2;font-weight:800;color:${accent};font-family:${FONT};">${value}</p>
      </td>
    </tr>
  </table>
</td>`;

  return `
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px;">
  <tr>
    ${tile("Gaps found", `${gaps} / 16`, "#dc2626")}
    ${tile("Gap rate", `${gapRate}%`, "#d97706")}
    ${tile("Audit readiness", `${readiness}%`, BRAND)}
  </tr>
</table>`;
}

function functionBreakdownBars(breakdown: Record<string, number>): string {
  const entries = Object.entries(breakdown);
  if (entries.length === 0) {
    return `<p style="margin:0;font-size:13px;color:${MUTED};font-family:${FONT};">No function breakdown available.</p>`;
  }

  const rows = entries
    .map(([fn, score]) => {
      const num = typeof score === "number" && !isNaN(score) ? score : 0;
      const scoreDisplay = num % 1 === 0 ? `${num}.0 / 5.0` : `${num.toFixed(1)} / 5.0`;
      const pct = Math.max(0, Math.min(100, Math.round((num / 5) * 100)));
      return `
<tr>
  <td colspan="2" style="padding:0 0 12px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td style="padding:0 0 4px;font-size:13px;font-weight:600;color:#0f172a;font-family:${FONT};">${escapeHtml(fn)}</td>
        <td align="right" style="padding:0 0 4px;font-size:13px;font-weight:700;color:${MUTED};font-family:${FONT};">${scoreDisplay}</td>
      </tr>
      <tr>
        <td colspan="2" style="background:#e2e8f0;border-radius:999px;height:7px;padding:0;">
          <div style="width:${pct}%;max-width:100%;background:${BRAND};border-radius:999px;height:7px;line-height:7px;font-size:0;">&nbsp;</div>
        </td>
      </tr>
    </table>
  </td>
</tr>`;
    })
    .join("");

  return `
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0;background:#ffffff;border:1px solid ${BORDER};border-radius:12px;padding:16px 18px 4px;">
  <tr>
    <td>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        ${rows}
      </table>
    </td>
  </tr>
</table>`;
}

function topGapsCards(
  gaps?: { nistId?: string; question?: string; answer?: string; function?: string; category?: string; remediation?: string }[],
): string {
  if (!gaps || gaps.length === 0) {
    return `<p style="margin:0;font-size:14px;line-height:1.6;color:${MUTED};font-family:${FONT};">No significant gaps were flagged in this sample. (All answered controls were in place.)</p>`;
  }

  return gaps
    .map((g, i) => {
      const qMeta = g.nistId ? QUESTION_MAP.get(g.nistId) : undefined;
      const questionText = g.question || qMeta?.question || g.nistId || "Security Control";
      const remediationText = g.remediation || qMeta?.remediation || "";
      const fnLabel = qMeta ? NIST_FUNCTION_LABEL[qMeta.function] : (g.function || "");
      const categoryLabel = qMeta?.category ? ` · ${qMeta.category}` : (g.category ? ` · ${g.category}` : "");
      const isNo = g.answer === "No";

      return `
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:${i === 0 ? "0" : "12px 0 0"};background:#fef2f2;border:1px solid #fecaca;border-radius:12px;">
  <tr>
    <td style="padding:14px 16px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td style="vertical-align:top;">
            <span style="display:inline-block;padding:2px 7px;border-radius:4px;background:#fee2e2;color:#991b1b;font-size:11px;font-weight:700;font-family:${FONT};margin-bottom:6px;">
              ${escapeHtml(g.nistId ?? "")}${fnLabel ? ` · ${escapeHtml(fnLabel)}` : ""}${escapeHtml(categoryLabel)}
            </span>
          </td>
          <td align="right" style="vertical-align:top;white-space:nowrap;">
            <span style="display:inline-block;padding:2px 8px;border-radius:999px;background:${isNo ? "#dc2626" : "#d97706"};color:#ffffff;font-size:11px;font-weight:700;font-family:${FONT};">
              ${escapeHtml(g.answer ?? "Gap")}
            </span>
          </td>
        </tr>
      </table>
      <p style="margin:4px 0 6px;font-size:14px;line-height:1.45;font-weight:600;color:#0f172a;font-family:${FONT};">
        ${escapeHtml(questionText)}
      </p>
      ${
        remediationText
          ? `<div style="margin-top:8px;padding:8px 12px;background:#ffffff;border-left:3px solid ${isNo ? "#dc2626" : "#d97706"};border-radius:4px;font-size:12px;line-height:1.5;color:#475569;font-family:${FONT};">
              <strong style="color:${isNo ? "#991b1b" : "#92400e"};">Remediation:</strong> ${escapeHtml(remediationText)}
            </div>`
          : ""
      }
    </td>
  </tr>
</table>`;
    })
    .join("");
}

function allAnswersAuditList(
  answers?: {
    nistId?: string;
    answer?: string;
    question?: string;
    function?: string;
    category?: string;
    remediation?: string;
  }[],
): string {
  if (!answers || answers.length === 0) return "";

  const answerBadge = (ans?: string) => {
    if (ans === "Yes") {
      return `<span style="display:inline-block;padding:3px 8px;border-radius:6px;background:#dcfce7;color:#15803d;font-size:11px;font-weight:700;font-family:${FONT};white-space:nowrap;">Yes (5/5)</span>`;
    }
    if (ans === "Partial") {
      return `<span style="display:inline-block;padding:3px 8px;border-radius:6px;background:#fef3c7;color:#b45309;font-size:11px;font-weight:700;font-family:${FONT};white-space:nowrap;">Partial (3/5)</span>`;
    }
    if (ans === "No") {
      return `<span style="display:inline-block;padding:3px 8px;border-radius:6px;background:#fee2e2;color:#b91c1c;font-size:11px;font-weight:700;font-family:${FONT};white-space:nowrap;">No (1/5)</span>`;
    }
    return `<span style="display:inline-block;padding:3px 8px;border-radius:6px;background:#f1f5f9;color:#64748b;font-size:11px;font-weight:700;font-family:${FONT};white-space:nowrap;">${escapeHtml(ans ?? "—")}</span>`;
  };

  const rows = answers
    .map((a, idx) => {
      const qMeta = a.nistId ? QUESTION_MAP.get(a.nistId) : undefined;
      const questionText = a.question || qMeta?.question || a.nistId || `Question ${idx + 1}`;
      const fnLabel = qMeta ? NIST_FUNCTION_LABEL[qMeta.function] : (a.function || "");
      const category = a.category || qMeta?.category || "";
      const remediation = a.remediation || qMeta?.remediation || "";
      const isGap = a.answer === "No" || a.answer === "Partial";

      return `
<tr style="border-bottom:1px solid ${BORDER};background:${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
  <td style="padding:12px 14px;vertical-align:top;">
    <div style="margin-bottom:4px;">
      <span style="font-size:11px;font-weight:700;color:${BRAND};font-family:${FONT};margin-right:6px;">
        #${idx + 1} · ${escapeHtml(a.nistId ?? "")}
      </span>
      ${
        fnLabel
          ? `<span style="font-size:10px;font-weight:700;text-transform:uppercase;padding:1px 6px;border-radius:3px;background:#eef2ff;color:#3730a3;font-family:${FONT};margin-right:4px;">${escapeHtml(fnLabel)}</span>`
          : ""
      }
      ${
        category
          ? `<span style="font-size:11px;color:${MUTED};font-family:${FONT};">${escapeHtml(category)}</span>`
          : ""
      }
    </div>
    <div style="font-size:13px;line-height:1.45;color:#0f172a;font-weight:500;font-family:${FONT};">
      ${escapeHtml(questionText)}
    </div>
    ${
      isGap && remediation
        ? `<div style="margin-top:6px;font-size:11px;line-height:1.4;color:${a.answer === "No" ? "#991b1b" : "#92400e"};font-family:${FONT};">
            <strong>Remediation:</strong> ${escapeHtml(remediation)}
          </div>`
        : ""
    }
  </td>
  <td align="right" style="padding:12px 14px;vertical-align:top;text-align:right;">
    ${answerBadge(a.answer)}
  </td>
</tr>`;
    })
    .join("");

  return `
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0;border:1px solid ${BORDER};border-radius:12px;overflow:hidden;border-collapse:collapse;">
  <thead>
    <tr style="background:#f1f5f9;border-bottom:1px solid ${BORDER};">
      <th align="left" style="padding:10px 14px;font-size:11px;font-weight:700;color:${MUTED};text-transform:uppercase;letter-spacing:0.06em;font-family:${FONT};">
        NIST CSF 2.0 Control &amp; Question
      </th>
      <th align="right" style="padding:10px 14px;font-size:11px;font-weight:700;color:${MUTED};text-transform:uppercase;letter-spacing:0.06em;font-family:${FONT};white-space:nowrap;">
        Response &amp; Score
      </th>
    </tr>
  </thead>
  <tbody>
    ${rows}
  </tbody>
</table>`;
}

function leadDetailsCard(input: AssessmentLeadForEmail, headerWhen: string): string {
  return `
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff;border:1px solid ${BORDER};border-radius:12px;margin:0 0 20px;overflow:hidden;">
  <tr style="background:#f8fafc;border-bottom:1px solid ${BORDER};">
    <td style="padding:12px 18px;">
      <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#475569;font-family:${FONT};">
        Lead Contact Details
      </p>
    </td>
  </tr>
  <tr>
    <td style="padding:16px 18px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        <tr>
          <td width="50%" style="padding:0 8px 12px 0;vertical-align:top;">
            <p style="margin:0 0 2px;font-size:11px;font-weight:700;text-transform:uppercase;color:${MUTED};font-family:${FONT};">Full Name</p>
            <p style="margin:0;font-size:15px;font-weight:700;color:#0f172a;font-family:${FONT};">${escapeHtml(input.fullName)}</p>
          </td>
          <td width="50%" style="padding:0 0 12px 8px;vertical-align:top;">
            <p style="margin:0 0 2px;font-size:11px;font-weight:700;text-transform:uppercase;color:${MUTED};font-family:${FONT};">Job Title</p>
            <p style="margin:0;font-size:15px;font-weight:600;color:#0f172a;font-family:${FONT};">${escapeHtml(input.jobTitle ?? "—")}</p>
          </td>
        </tr>
        <tr>
          <td width="50%" style="padding:0 8px 12px 0;vertical-align:top;">
            <p style="margin:0 0 2px;font-size:11px;font-weight:700;text-transform:uppercase;color:${MUTED};font-family:${FONT};">Work Email</p>
            <p style="margin:0;font-size:14px;font-weight:600;font-family:${FONT};"><a href="mailto:${escapeHtml(input.email)}" style="color:${BRAND};text-decoration:none;">${escapeHtml(input.email)}</a></p>
          </td>
          <td width="50%" style="padding:0 0 12px 8px;vertical-align:top;">
            <p style="margin:0 0 2px;font-size:11px;font-weight:700;text-transform:uppercase;color:${MUTED};font-family:${FONT};">Company</p>
            <p style="margin:0;font-size:14px;font-weight:600;color:#0f172a;font-family:${FONT};">${escapeHtml(input.companyName ?? "—")}</p>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding:10px 0 0 0;border-top:1px solid #f1f5f9;">
            <p style="margin:0;font-size:12px;color:${MUTED};font-family:${FONT};">
              <strong style="color:#475569;">Assessment Completed:</strong> ${escapeHtml(headerWhen)}
            </p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;
}

function sectionHeading(title: string): string {
  return `<p style="margin:26px 0 12px;font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#0f172a;font-family:${FONT};">${escapeHtml(title)}</p>`;
}

/** Internal notification — sent to the CertifyGRC team (Mercy) when a visitor completes the quiz. */
export function buildAssessmentInternalHtml(input: AssessmentLeadForEmail): string {
  const r = input.results;
  const maturityScore = typeof r.overallMaturity === "number" ? r.overallMaturity : 0;
  const scoreDisplay = formatScoreDisplay(maturityScore);
  const posture = getPostureProfile(maturityScore);

  let headerWhen = input.submittedAtUtc;
  try {
    headerWhen = new Date(input.submittedAtUtc).toUTCString();
  } catch {
    /* keep ISO */
  }

  const answers = r.answers && r.answers.length > 0 ? r.answers : [];

  const body = [
    leadDetailsCard(input, headerWhen),
    sectionHeading("Executive Scorecard"),
    scoreHero(maturityScore, r.postureProfile ?? posture.label, posture.description),
    metricTiles(r.totalGaps ?? 0, r.gapRate ?? 0, r.estimatedReadiness ?? 0),
    sectionHeading("NIST CSF 2.0 Function Breakdown"),
    functionBreakdownBars(r.functionBreakdown ?? {}),
    sectionHeading("Top Priority Gaps & Remediation"),
    topGapsCards(r.topGaps ?? []),
    ...(answers.length > 0
      ? [sectionHeading(`All Question Responses (${answers.length} Controls)`), allAnswersAuditList(answers)]
      : []),
  ].join("");

  return assemblePremiumEmail({
    preheader: `Score: ${scoreDisplay}/5.0 (${r.postureProfile ?? posture.label}) · ${r.totalGaps ?? 0} Gaps · ${input.fullName} (${input.jobTitle ?? "Lead"}, ${input.companyName ?? "Company"})`,
    heroTitle: "Free Assessment Score Report",
    heroSubtitle: `${escapeHtml(input.fullName)} · ${escapeHtml(input.jobTitle ?? "Lead")} · Score: ${scoreDisplay}/5.0 · ${escapeHtml(headerWhen)}`,
    heroCentered: false,
    bodyHtml: body,
    footerExtraHtml: `<p style="margin:14px 0 0;font-size:11px;line-height:1.5;color:#94a3b8;text-align:center;">Internal Lead Notification · certifygrc.com</p>`,
  });
}

/** Plain-text internal notification fallback for preview panes and text clients. */
export function buildAssessmentInternalText(input: AssessmentLeadForEmail): string {
  const r = input.results;
  const maturityScore = typeof r.overallMaturity === "number" ? r.overallMaturity : 0;
  const scoreDisplay = formatScoreDisplay(maturityScore);
  const posture = getPostureProfile(maturityScore);

  let headerWhen = input.submittedAtUtc;
  try {
    headerWhen = new Date(input.submittedAtUtc).toUTCString();
  } catch {
    /* keep ISO */
  }

  const lines: string[] = [
    "======================================================================",
    "CERTIFYGRC FREE ASSESSMENT SCORE REPORT (NEW LEAD)",
    "======================================================================",
    "",
    "LEAD / CONTACT DETAILS:",
    `• Full Name:    ${input.fullName}`,
    `• Job Title:    ${input.jobTitle ?? "—"}`,
    `• Work Email:   ${input.email}`,
    `• Company:      ${input.companyName ?? "—"}`,
    `• Submitted:    ${headerWhen}`,
    "",
    "EXECUTIVE SCORECARD:",
    `• Overall Maturity Score: ${scoreDisplay} / 5.0 (${Math.round((maturityScore / 5) * 100)}%)`,
    `• Posture Profile:        ${r.postureProfile ?? posture.label}`,
    `  ${posture.description}`,
    `• Gaps Found:             ${r.totalGaps ?? 0} of 16 controls`,
    `• Gap Rate:               ${r.gapRate ?? 0}%`,
    `• Est. Audit Readiness:   ${r.estimatedReadiness ?? 0}%`,
    "",
    "NIST CSF 2.0 FUNCTION BREAKDOWN:",
  ];

  if (r.functionBreakdown && Object.keys(r.functionBreakdown).length > 0) {
    for (const [fn, score] of Object.entries(r.functionBreakdown)) {
      const s = typeof score === "number" && !isNaN(score) ? score : 0;
      const sDisp = formatScoreDisplay(s);
      lines.push(`• ${fn}: ${sDisp} / 5.0`);
    }
  } else {
    lines.push("• (No function breakdown recorded)");
  }

  lines.push("", "TOP PRIORITY GAPS:");
  if (r.topGaps && r.topGaps.length > 0) {
    r.topGaps.forEach((g, i) => {
      const qMeta = g.nistId ? QUESTION_MAP.get(g.nistId) : undefined;
      const qText = g.question || qMeta?.question || g.nistId;
      const rem = g.remediation || qMeta?.remediation || "";
      const fn = qMeta ? NIST_FUNCTION_LABEL[qMeta.function] : (g.function || "");
      lines.push(`${i + 1}. [${g.nistId ?? "Gap"}] ${fn ? `${fn} · ` : ""}${qText}`);
      lines.push(`   Response:    ${g.answer ?? "Gap"}`);
      if (rem) {
        lines.push(`   Remediation: ${rem}`);
      }
    });
  } else {
    lines.push("• No critical gaps flagged (all controls reported in place).");
  }

  if (r.answers && r.answers.length > 0) {
    lines.push("", `ALL QUESTION RESPONSES (${r.answers.length} CONTROLS):`);
    r.answers.forEach((a, i) => {
      const qMeta = a.nistId ? QUESTION_MAP.get(a.nistId) : undefined;
      const qText = a.question || qMeta?.question || a.nistId;
      const fn = qMeta ? NIST_FUNCTION_LABEL[qMeta.function] : (a.function || "");
      const cat = a.category || qMeta?.category || "";
      const rem = a.remediation || qMeta?.remediation || "";
      lines.push(`${i + 1}. [${a.nistId ?? "Control"}] ${fn ? `${fn}` : ""}${cat ? ` (${cat})` : ""}`);
      lines.push(`   Question: ${qText}`);
      lines.push(`   Response: ${a.answer ?? "—"}`);
      if ((a.answer === "No" || a.answer === "Partial") && rem) {
        lines.push(`   Fix Hint: ${rem}`);
      }
      lines.push("");
    });
  }

  lines.push(
    "======================================================================",
    "Internal lead notification sent to CertifyGRC team · certifygrc.com",
    "======================================================================",
  );

  return lines.join("\n");
}

/** Confirmation / results email — sent to the person who completed the quiz. */
export function buildAssessmentConfirmationHtml(input: {
  fullName?: string;
  results: AssessmentLeadResultsForEmail;
  softwareUrl: string;
}): string {
  const r = input.results;
  const softwareUrl = escapeHtml(input.softwareUrl);
  const maturityScore = typeof r.overallMaturity === "number" ? r.overallMaturity : 0;
  const scoreDisplay = formatScoreDisplay(maturityScore);
  const posture = getPostureProfile(maturityScore);
  const greetingName = input.fullName ? escapeHtml(input.fullName) : "there";

  const body = [
    `<p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:${TEXT};font-family:${FONT};">Hi <strong>${greetingName}</strong>,</p>`,
    metricTiles(r.totalGaps ?? 0, r.gapRate ?? 0, r.estimatedReadiness ?? 0),
    sectionHeading("Function Breakdown"),
    functionBreakdownBars(r.functionBreakdown ?? {}),
    sectionHeading("Top Gaps to Address"),
    topGapsCards(r.topGaps ?? []),
    `<p style="margin:28px 0 0;font-size:12px;line-height:1.65;color:${MUTED};font-family:${FONT};">This is an indicative self-assessment based on 16 sample controls aligned to NIST CSF 2.0. It is not a formal audit or certification. CertifyGRC&apos;s platform covers all 106 subcategory controls with evidence, remediation, and auditor review.</p>`,
  ].join("");

  return assembleSaasEmail({
    preheader: `Your NIST CSF maturity score is ${scoreDisplay} out of 5.0 (${r.postureProfile ?? posture.label})`,
    title: "Your NIST CSF maturity report",
    subtitle: "Thanks for completing the Security Posture Quiz. Here is where your organization stands based on your responses.",
    heroHtml: scoreHero(maturityScore, r.postureProfile ?? posture.label, posture.description),
    bodyHtml: body,
    primaryCta: { href: softwareUrl, label: "Start your full NIST CSF assessment" },
    footerNote: "You received this email because you completed the Security Posture Quiz on certifygrc.com.",
  });
}

/** Plain-text confirmation fallback for visitor. */
export function buildAssessmentConfirmationText(input: {
  fullName?: string;
  results: AssessmentLeadResultsForEmail;
  softwareUrl: string;
}): string {
  const r = input.results;
  const score = typeof r.overallMaturity === "number" ? r.overallMaturity : 0;
  const scoreDisplay = formatScoreDisplay(score);
  const greetingName = input.fullName || "there";
  const posture = getPostureProfile(score);

  const lines = [
    `Hi ${greetingName},`,
    "",
    "Thank you for taking the CertifyGRC Security Posture Quiz.",
    "Here is your indicative NIST CSF 2.0 maturity report.",
    "",
    `OVERALL MATURITY SCORE: ${scoreDisplay} / 5.0 (${Math.round((score / 5) * 100)}%)`,
    `Posture Profile: ${r.postureProfile ?? posture.label}`,
    `${posture.description}`,
    "",
    `• Gaps Found:           ${r.totalGaps ?? 0} of 16 controls`,
    `• Gap Rate:             ${r.gapRate ?? 0}%`,
    `• Est. Audit Readiness: ${r.estimatedReadiness ?? 0}%`,
    "",
    "NIST CSF FUNCTION BREAKDOWN:",
  ];

  if (r.functionBreakdown && Object.keys(r.functionBreakdown).length > 0) {
    for (const [fn, s] of Object.entries(r.functionBreakdown)) {
      const num = typeof s === "number" && !isNaN(s) ? s : 0;
      const disp = formatScoreDisplay(num);
      lines.push(`• ${fn}: ${disp} / 5.0`);
    }
  }

  if (r.topGaps && r.topGaps.length > 0) {
    lines.push("", "TOP GAPS TO ADDRESS:");
    r.topGaps.forEach((g, i) => {
      const qMeta = g.nistId ? QUESTION_MAP.get(g.nistId) : undefined;
      const qText = g.question || qMeta?.question || g.nistId;
      const rem = g.remediation || qMeta?.remediation || "";
      lines.push(`${i + 1}. [${g.nistId}] ${qText}`);
      lines.push(`   Response: ${g.answer}`);
      if (rem) lines.push(`   Remediation: ${rem}`);
    });
  }

  lines.push(
    "",
    `Start your full NIST CSF assessment (all 106 subcategory controls): ${input.softwareUrl}`,
    "",
    "This is an indicative self-assessment based on 16 sample controls aligned to NIST CSF 2.0.",
    "CertifyGRC · certifygrc.com",
  );

  return lines.join("\n");
}
