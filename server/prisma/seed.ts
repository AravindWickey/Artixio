import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const authorities = [
  {
    id: crypto.randomUUID(),
    name: "U.S. Food and Drug Administration",
    abbreviation: "FDA",
    country: "United States",
    region: "North America",
    jurisdictionCode: "US-FDA-21CFR",
    contactEmail: "druginfo@fda.hhs.gov",
    websiteUrl: "https://www.fda.gov",
  },
  {
    id: crypto.randomUUID(),
    name: "European Medicines Agency",
    abbreviation: "EMA",
    country: "European Union",
    region: "Europe",
    jurisdictionCode: "EU-EMA-EC726",
    contactEmail: "info@ema.europa.eu",
    websiteUrl: "https://www.ema.europa.eu",
  },
  {
    id: crypto.randomUUID(),
    name: "Medicines and Healthcare products Regulatory Agency",
    abbreviation: "MHRA",
    country: "United Kingdom",
    region: "Europe",
    jurisdictionCode: "UK-MHRA-2012",
    contactEmail: "info@mhra.gov.uk",
    websiteUrl: "https://www.gov.uk/mhra",
  },
  {
    id: crypto.randomUUID(),
    name: "Therapeutic Goods Administration",
    abbreviation: "TGA",
    country: "Australia",
    region: "Asia-Pacific",
    jurisdictionCode: "AU-TGA-1989",
    contactEmail: "info@tga.gov.au",
    websiteUrl: "https://www.tga.gov.au",
  },
  {
    id: crypto.randomUUID(),
    name: "Central Drugs Standard Control Organisation",
    abbreviation: "CDSCO",
    country: "India",
    region: "Asia",
    jurisdictionCode: "IN-CDSCO-1940",
    contactEmail: null,
    websiteUrl: "https://cdsco.gov.in",
  },
  {
    id: crypto.randomUUID(),
    name: "Health Canada",
    abbreviation: "HC",
    country: "Canada",
    region: "North America",
    jurisdictionCode: "CA-HC-FDA",
    contactEmail: "hc.cpab-dgpsa.sc@canada.ca",
    websiteUrl: "https://www.canada.ca/en/health-canada.html",
  },
  {
    id: crypto.randomUUID(),
    name: "Pharmaceuticals and Medical Devices Agency",
    abbreviation: "PMDA",
    country: "Japan",
    region: "Asia-Pacific",
    jurisdictionCode: "JP-PMDA-2004",
    contactEmail: null,
    websiteUrl: "https://www.pmda.go.jp",
  },
  {
    id: crypto.randomUUID(),
    name: "Swissmedic",
    abbreviation: "SMC",
    country: "Switzerland",
    region: "Europe",
    jurisdictionCode: null,
    contactEmail: "info@swissmedic.ch",
    websiteUrl: "https://www.swissmedic.ch",
  },
];

const directiveTemplates = [
  {
    title: "Updated Labeling Requirements for Biosimilar Products",
    description: "Revised guidance on biosimilar labeling to include interchangeability statements and comparative efficacy data in prescribing information.",
    category: "LABELING" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Good Manufacturing Practice (GMP) Annex Revision",
    description: "Comprehensive update to manufacturing standards for sterile medicinal products, incorporating new contamination control strategies.",
    category: "MANUFACTURING" as const,
    severity: "CRITICAL" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Clinical Trial Protocol Amendment Requirements",
    description: "New framework for substantial and non-substantial protocol amendments with expedited review pathways for adaptive trial designs.",
    category: "CLINICAL_TRIALS" as const,
    severity: "MEDIUM" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Post-Market Surveillance Reporting Deadlines Extension",
    description: "Extension of periodic safety update report submission timelines for approved medicines during regulatory transition period.",
    category: "POST_MARKET" as const,
    severity: "LOW" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Safety Signal Assessment Framework",
    description: "Guidance on detecting and evaluating potential safety signals from spontaneous adverse event reports and real-world evidence data.",
    category: "SAFETY_ALERT" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Electronic Common Technical Document (eCTD) v4.0 Migration",
    description: "Mandatory migration to eCTD version 4.0 format for all new regulatory submissions and variations.",
    category: "REGISTRATION" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Pharmacovigilance System Master File Updates",
    description: "Requirements for maintaining and updating the Pharmacovigilance System Master File to reflect current organizational structures.",
    category: "PHARMACOVIGILANCE" as const,
    severity: "MEDIUM" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Guidance on Real-World Evidence in Regulatory Decision-Making",
    description: "Framework for the use of real-world data and real-world evidence to support regulatory decisions for approved medicines.",
    category: "GUIDANCE" as const,
    severity: "MEDIUM" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Accelerated Approval Pathway for Rare Diseases",
    description: "Revised criteria and documentation requirements for accelerated marketing authorization of orphan medicinal products.",
    category: "REGISTRATION" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Cold Chain Compliance for mRNA Therapeutics",
    description: "Specific manufacturing and distribution requirements for temperature-sensitive mRNA-based medicinal products.",
    category: "MANUFACTURING" as const,
    severity: "CRITICAL" as const,
    status: "ACTIVE" as const,
  },

  {
    title: "Draft Guidance on AI/ML-Based Software as Medical Device",
    description: "Preliminary framework for the regulatory classification and approval of artificial intelligence and machine learning-based medical software.",
    category: "GUIDANCE" as const,
    severity: "MEDIUM" as const,
    status: "DRAFT" as const,
    _edgeCase: "MISSING_DATES",
  },
  {
    title: "Proposed Changes to Excipient Safety Database Requirements",
    description: null,
    category: "SAFETY_ALERT" as const,
    severity: "LOW" as const,
    status: "DRAFT" as const,
    _edgeCase: "MISSING_DATES",
  },

  {
    title: "Temporary Emergency Use Authorization Guidance",
    description: "Emergency framework for expedited authorization of therapeutics during declared public health emergencies.",
    category: "REGISTRATION" as const,
    severity: "CRITICAL" as const,
    status: "ACTIVE" as const,
    _edgeCase: "DATE_CONFLICT",
  },
  {
    title: "Interim Labeling Standards for Combination Products",
    description: "Temporary guidance on labeling standards for drug-device combination products pending final rule publication.",
    category: "LABELING" as const,
    severity: "HIGH" as const,
    status: "UNDER_REVIEW" as const,
    _edgeCase: "DATE_CONFLICT",
  },

  {
    title: "Withdrawn: Previous GMP Inspection Checklist v2.1",
    description: "This directive has been formally withdrawn and superseded by GMP Annex Revision v3.0.",
    category: "MANUFACTURING" as const,
    severity: "MEDIUM" as const,
    status: "WITHDRAWN" as const,
    _edgeCase: "STATUS_MISMATCH",
  },
  {
    title: "Expired Clinical Trial Data Submission Format",
    description: "Previous requirements for clinical trial data submission formats — expired and replaced.",
    category: "CLINICAL_TRIALS" as const,
    severity: "LOW" as const,
    status: "EXPIRED" as const,
    _edgeCase: "STATUS_MISMATCH",
  },

  {
    title: "<b>URGENT:</b>  Revised   Adverse Event  Reporting   \u200BTimelines\u200B",
    description: '<p>All marketing authorization holders must comply with <em>revised</em> timelines for\u00A0expedited\u00A0and\u00A0periodic adverse\u00A0event reporting.</p><br/><script>alert("xss")</script>',
    category: "PHARMACOVIGILANCE" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
    _edgeCase: "MALFORMED_TEXT",
  },
  {
    title: "\u201CNew\u201D  Guidance\u2014Patient   Information    Leaflet\u2013Requirements  ",
    description: "Updated requirements for patient information leaflets including readability testing  and  \t accessibility  standards\t\tfor   all  marketed  products.",
    category: "LABELING" as const,
    severity: "MEDIUM" as const,
    status: "ACTIVE" as const,
    _edgeCase: "MALFORMED_TEXT",
  },

  {
    title: "Updated Labeling Requirements for Biosimilar Products",
    description: "Duplicate entry — revised guidance on biosimilar labeling with minor formatting differences.",
    category: "LABELING" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
    _edgeCase: "DUPLICATE",
  },

  {
    title: "Pediatric Investigation Plan Obligations",
    description: "Updated requirements for companies to submit pediatric investigation plans as part of the marketing authorization application process.",
    category: "CLINICAL_TRIALS" as const,
    severity: "MEDIUM" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Data Integrity in GMP-Regulated Environments",
    description: "Guidance on ensuring data integrity throughout the pharmaceutical manufacturing lifecycle, including computerized systems.",
    category: "MANUFACTURING" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Risk Management Plan Template Revision",
    description: "Updated template and requirements for risk management plans to be submitted with marketing authorization applications.",
    category: "PHARMACOVIGILANCE" as const,
    severity: "MEDIUM" as const,
    status: "UNDER_REVIEW" as const,
  },
  {
    title: "Environmental Risk Assessment for Pharmaceutical Products",
    description: "New requirements for environmental risk assessments during the marketing authorization application for human medicinal products.",
    category: "REGISTRATION" as const,
    severity: "LOW" as const,
    status: "DRAFT" as const,
  },
  {
    title: "Nitrosamine Impurity Control Strategy Update",
    description: "Revised acceptable intake limits and testing requirements for nitrosamine impurities in finished pharmaceutical products.",
    category: "SAFETY_ALERT" as const,
    severity: "CRITICAL" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Medical Device Regulation Transition Timeline Extension",
    description: "Extension of the transition period for compliance with the new Medical Device Regulation framework.",
    category: "REGISTRATION" as const,
    severity: "MEDIUM" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Supply Chain Transparency Requirements",
    description: "New obligations for pharmaceutical companies to maintain and disclose supply chain information for critical APIs and finished products.",
    category: "MANUFACTURING" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Compassionate Use Program Harmonization",
    description: "Framework for harmonizing compassionate use and expanded access programs across participating regulatory jurisdictions.",
    category: "CLINICAL_TRIALS" as const,
    severity: "MEDIUM" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Post-Authorization Safety Studies (PASS) Revised Guidelines",
    description: "Updated protocols and reporting standards for non-interventional post-authorization safety studies.",
    category: "POST_MARKET" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
  },
  {
    title: "Serialization and Track-and-Trace Implementation",
    description: "Mandatory serialization requirements for prescription pharmaceutical products to prevent counterfeiting.",
    category: "MANUFACTURING" as const,
    severity: "HIGH" as const,
    status: "ACTIVE" as const,
  },
];

const assignees = [
  "Dr. Sarah Chen",
  "James Rodriguez",
  "Priya Patel",
  "Michael O'Brien",
  "Yuki Tanaka",
  "Anna Kowalski",
  "David Thompson",
  null,
  null,
];

const actionItemTemplates = [
  "Review and assess impact on current product portfolio",
  "Update internal SOPs to align with new requirements",
  "Prepare compliance gap analysis report",
  "Submit updated documentation to regulatory authority",
  "Conduct internal training on revised guidelines",
  "Update labeling artwork and prescribing information",
  "Validate manufacturing process changes",
  "Review clinical trial protocol amendments",
  "Update pharmacovigilance system master file",
  "Prepare risk management plan revision",
  "Assess supply chain impact and mitigation plan",
  "File variation/supplement with authority",
  "Update regulatory tracking database",
  "Coordinate cross-functional compliance review",
  "Prepare management summary and escalation report",
];

async function seed() {
  console.log("Seeding database...\n");

  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.actionItem.deleteMany(),
    prisma.complianceDirective.deleteMany(),
    prisma.regulatoryAuthority.deleteMany(),
  ]);

  await prisma.regulatoryAuthority.createMany({ data: authorities });
  console.log(`  ${authorities.length} authorities`);

  const directives = [];
  let refCounter = 1000;

  for (const template of directiveTemplates) {
    const authority = randomItem(authorities);
    const baseDate = randomDate(new Date("2024-01-01"), new Date("2025-12-31"));
    const edgeCase = (template as Record<string, unknown>)._edgeCase as string | undefined;

    let issuedDate: Date | null = new Date(baseDate);
    let effectiveDate: Date | null = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000);
    let expirationDate: Date | null = new Date(baseDate.getTime() + 365 * 24 * 60 * 60 * 1000);

    if (edgeCase === "MISSING_DATES") {
      effectiveDate = null;
      issuedDate = null;
    } else if (edgeCase === "DATE_CONFLICT") {
      expirationDate = new Date(baseDate.getTime() - 60 * 24 * 60 * 60 * 1000);
    }

    directives.push({
      id: crypto.randomUUID(),
      authorityId: authority.id,
      referenceNumber: `${authority.abbreviation}-${new Date().getFullYear()}-${refCounter++}`,
      title: template.title,
      description: template.description ?? null,
      category: template.category,
      severity: template.severity,
      issuedDate,
      effectiveDate,
      expirationDate,
      status: template.status,
      documentUrl:
        Math.random() > 0.3
          ? `https://docs.regulatory.example/${authority.abbreviation.toLowerCase()}/directive-${refCounter}`
          : null,
    });
  }

  for (const d of directives) {
    await prisma.complianceDirective.create({ data: d });
  }
  console.log(`  ${directives.length} directives`);

  const actionItems = [];
  let actionCount = 0;

  for (const directive of directives) {
    const template = directiveTemplates.find((t) => t.title === directive.title);
    const isStatusMismatch = (template as Record<string, unknown>)?._edgeCase === "STATUS_MISMATCH";
    const isDuplicate = (template as Record<string, unknown>)?._edgeCase === "DUPLICATE";

    const count = isDuplicate ? 1 : Math.floor(Math.random() * 4) + 2;

    for (let i = 0; i < count; i++) {
      const title = randomItem(actionItemTemplates);
      const assignee = randomItem(assignees);
      const priority = randomItem(["CRITICAL" as const, "HIGH" as const, "MEDIUM" as const, "LOW" as const]);
      const baseStatus = randomItem(["PENDING" as const, "IN_PROGRESS" as const, "RESOLVED" as const, "PENDING" as const, "PENDING" as const]);

      let status = baseStatus;
      let dueDate: Date | null = randomDate(new Date("2025-01-01"), new Date("2026-06-30"));
      let completedDate: Date | null = null;
      let flagged = false;
      let flagReason: string | null = null;

      if (isStatusMismatch) {
        status = randomItem(["PENDING" as const, "IN_PROGRESS" as const]);
        flagged = true;
        flagReason = "STATUS_MISMATCH";
      }

      if (priority === "CRITICAL" && assignee === null) {
        flagged = true;
        flagReason = "UNASSIGNED_CRITICAL";
      }

      if (actionCount % 15 === 7 && status === "RESOLVED") {
        completedDate = new Date("2027-03-15");
        flagged = true;
        flagReason = "FUTURE_COMPLETION";
      } else if (status === "RESOLVED") {
        completedDate = randomDate(new Date("2025-01-01"), new Date());
      }

      if (actionCount % 8 === 3 && status === "PENDING") {
        dueDate = randomDate(new Date("2024-06-01"), new Date("2025-06-01"));
        flagged = true;
        flagReason = "OVERDUE";
      }

      if (actionCount % 12 === 5) {
        dueDate = null;
      }

      let resolutionNotes: string | null = null;
      if (status === "RESOLVED") {
        resolutionNotes = randomItem([
          "Compliance verified. All documentation updated and submitted.",
          "  Reviewed  and\t\t confirmed   — no  further   action   needed.  ",
          '<div class="note">Resolved per <a href="#">internal review #4521</a></div>',
          "Completed \u2014 cross-functional\u00A0review\u00A0confirmed\u00A0alignment.",
          null,
        ]);
      }

      actionItems.push({
        id: crypto.randomUUID(),
        directiveId: directive.id,
        title,
        description: `Action required: ${title.toLowerCase()} in response to ${directive.title.substring(0, 60)}...`,
        priority,
        status,
        assignee,
        dueDate,
        completedDate,
        resolutionNotes,
        flagged,
        flagReason,
      });

      actionCount++;
    }
  }

  const criticalUnassigned = actionItems.find((a) => a.priority === "CRITICAL" && a.assignee !== null && !a.flagged);
  if (criticalUnassigned) {
    criticalUnassigned.assignee = null;
    criticalUnassigned.flagged = true;
    criticalUnassigned.flagReason = "UNASSIGNED_CRITICAL";
  }

  const anotherFuture = actionItems.find((a) => a.status === "RESOLVED" && !a.flagged && a.completedDate !== null);
  if (anotherFuture) {
    anotherFuture.completedDate = new Date("2027-08-20");
    anotherFuture.flagged = true;
    anotherFuture.flagReason = "FUTURE_COMPLETION";
  }

  for (const item of actionItems) {
    await prisma.actionItem.create({ data: item });
  }

  const flaggedCount = actionItems.filter((a) => a.flagged).length;
  console.log(`  ${actionItems.length} action items (${flaggedCount} flagged)\n`);
  console.log("Done.\n");
}

seed()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
