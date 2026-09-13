import { describe, it, expect } from "vitest";
import {
  buildAssessmentInternalHtml,
  buildAssessmentInternalText,
  buildAssessmentConfirmationHtml,
  buildAssessmentConfirmationText,
  type AssessmentLeadForEmail,
} from "../../server/assessmentEmailHtml.js";

const mockLead: AssessmentLeadForEmail = {
  fullName: "Mercy Marketer",
  email: "mercy@example.com",
  companyName: "Acme Cyber Corp",
  jobTitle: "CISO",
  submittedAtUtc: "2026-09-13T19:00:00.000Z",
  results: {
    overallMaturity: 3.8,
    postureProfile: "Managed",
    totalGaps: 5,
    gapRate: 31,
    estimatedReadiness: 69,
    functionBreakdown: {
      Govern: 3.5,
      Identify: 4.0,
      Protect: 3.0,
      Detect: 4.0,
      Respond: 4.5,
      Recover: 4.0,
    },
    topGaps: [
      {
        nistId: "PR.AA-01",
        question: "Are all users uniquely identified and authenticated before accessing systems?",
        answer: "No",
        function: "PROTECT",
        category: "Identity Management",
        remediation: "Eliminate shared accounts and turn on multi-factor authentication for anything sensitive.",
      },
      {
        nistId: "GV.RM-01",
        question: "Do you have a formal strategy for managing cybersecurity risks?",
        answer: "Partial",
        function: "GOVERN",
        category: "Risk Management Strategy",
        remediation: "Put a lightweight risk management strategy in writing, even a one-page version, and revisit it quarterly.",
      },
    ],
    answers: [
      {
        nistId: "GV.OC-01",
        answer: "Yes",
        question: "Do you clearly understand what information and systems are critical to your organization's mission?",
        function: "GOVERN",
        category: "Organizational Context",
      },
      {
        nistId: "PR.AA-01",
        answer: "No",
        question: "Are all users uniquely identified and authenticated before accessing systems?",
        function: "PROTECT",
        category: "Identity Management, Authentication & Access Control",
        remediation: "Eliminate shared accounts and turn on multi-factor authentication for anything sensitive.",
      },
    ],
  },
};

describe("assessmentEmailHtml", () => {
  describe("buildAssessmentInternalHtml", () => {
    it("renders visitor lead details prominently", () => {
      const html = buildAssessmentInternalHtml(mockLead);
      expect(html).toContain("Mercy Marketer");
      expect(html).toContain("CISO");
      expect(html).toContain("mercy@example.com");
      expect(html).toContain("Acme Cyber Corp");
      expect(html).toContain("Lead Contact Details");
    });

    it("renders executive scorecard hero with decimal maturity score and posture profile", () => {
      const html = buildAssessmentInternalHtml(mockLead);
      expect(html).toContain("3.8");
      expect(html).toContain("/5.0");
      expect(html).toContain("Overall Maturity Score");
      expect(html).toContain("Posture Profile: Managed");
    });

    it("renders highlight metric tiles for gaps, gap rate, and audit readiness", () => {
      const html = buildAssessmentInternalHtml(mockLead);
      expect(html).toContain("Gaps found");
      expect(html).toContain("5 / 16");
      expect(html).toContain("Gap rate");
      expect(html).toContain("31%");
      expect(html).toContain("Audit readiness");
      expect(html).toContain("69%");
    });

    it("renders NIST CSF 2.0 function breakdown with scores", () => {
      const html = buildAssessmentInternalHtml(mockLead);
      expect(html).toContain("NIST CSF 2.0 Function Breakdown");
      expect(html).toContain("Govern");
      expect(html).toContain("3.5 / 5.0");
      expect(html).toContain("Protect");
      expect(html).toContain("3.0 / 5.0");
    });

    it("renders top priority gaps with remediation advice", () => {
      const html = buildAssessmentInternalHtml(mockLead);
      expect(html).toContain("Top Priority Gaps &amp; Remediation");
      expect(html).toContain("PR.AA-01");
      expect(html).toContain("Are all users uniquely identified and authenticated before accessing systems?");
      expect(html).toContain("Remediation:");
      expect(html).toContain("Eliminate shared accounts and turn on multi-factor authentication");
    });

    it("renders question-by-question responses audit table with full question text and badges", () => {
      const html = buildAssessmentInternalHtml(mockLead);
      expect(html).toContain("All Question Responses");
      expect(html).toContain("GV.OC-01");
      expect(html).toContain("Do you clearly understand what information and systems are critical to your organization's mission?");
      expect(html).toContain("Yes (5/5)");
      expect(html).toContain("No (1/5)");
    });

    it("falls back to question bank metadata when answers do not contain inline question text", () => {
      const minimalLead: AssessmentLeadForEmail = {
        ...mockLead,
        results: {
          ...mockLead.results,
          answers: [
            { nistId: "DE.CM-01", answer: "No" },
          ],
        },
      };
      const html = buildAssessmentInternalHtml(minimalLead);
      // Even without inline question string in payload, server resolves from QUESTION_MAP
      expect(html).toContain("DE.CM-01");
      expect(html).toContain("Is your network and systems monitored for suspicious activity?");
      expect(html).toContain("Turn on centralized logging and alerting");
    });
  });

  describe("buildAssessmentInternalText", () => {
    it("renders complete plain-text fallback with all sections", () => {
      const text = buildAssessmentInternalText(mockLead);
      expect(text).toContain("CERTIFYGRC FREE ASSESSMENT SCORE REPORT");
      expect(text).toContain("Full Name:    Mercy Marketer");
      expect(text).toContain("Overall Maturity Score: 3.8 / 5.0");
      expect(text).toContain("Posture Profile:        Managed");
      expect(text).toContain("Gaps Found:             5 of 16 controls");
      expect(text).toContain("Audit Readiness:   69%");
      expect(text).toContain("Govern: 3.5 / 5.0");
      expect(text).toContain("[PR.AA-01]");
      expect(text).toContain("Remediation: Eliminate shared accounts");
      expect(text).toContain("ALL QUESTION RESPONSES");
    });
  });

  describe("buildAssessmentConfirmationHtml & Text", () => {
    it("renders visitor confirmation report with score and software link", () => {
      const html = buildAssessmentConfirmationHtml({
        fullName: "Mercy Marketer",
        results: mockLead.results,
        softwareUrl: "https://certifygrc.com/software",
      });
      expect(html).toContain("3.8");
      expect(html).toContain("Your NIST CSF maturity report");
      expect(html).toContain("https://certifygrc.com/software");
    });

    it("renders visitor confirmation plain text", () => {
      const text = buildAssessmentConfirmationText({
        fullName: "Mercy Marketer",
        results: mockLead.results,
        softwareUrl: "https://certifygrc.com/software",
      });
      expect(text).toContain("OVERALL MATURITY SCORE: 3.8 / 5.0");
      expect(text).toContain("https://certifygrc.com/software");
    });
  });
});
