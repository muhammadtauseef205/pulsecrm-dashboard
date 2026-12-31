export type DealStage = "lead" | "qualified" | "proposal" | "won";
export type DealPriority = "High" | "Medium" | "Low";

export interface StageMeta {
  id: DealStage;
  label: string;
  probability: number;
  dotClass: string;
  barClass: string;
  badgeClass: string;
}

export interface Deal {
  id: string;
  title: string;
  company: string;
  contactName: string;
  contactEmail: string;
  value: number;
  stage: DealStage;
  priority: DealPriority;
  ownerId?: string;
  owner: string;
  expectedClose: string;
  source: string;
  notes: string;
}

export interface Contact {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  status: "Active Client" | "In Negotiation" | "Warm Lead";
  ownerId?: string;
  owner: string;
  lastTouch: string;
}

export interface ActivityEvent {
  id: string;
  text: string;
  actor: string;
  timeLabel: string;
  tone: "blue" | "emerald" | "violet" | "amber";
}

export const STAGES: StageMeta[] = [
  {
    id: "lead",
    label: "New Lead",
    probability: 20,
    dotClass: "bg-sky-500",
    barClass: "bg-sky-500",
    badgeClass:
      "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  {
    id: "qualified",
    label: "Qualified",
    probability: 45,
    dotClass: "bg-violet-500",
    barClass: "bg-violet-500",
    badgeClass:
      "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  {
    id: "proposal",
    label: "Proposal Sent",
    probability: 75,
    dotClass: "bg-amber-500",
    barClass: "bg-amber-500",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  {
    id: "won",
    label: "Closed Won",
    probability: 100,
    dotClass: "bg-emerald-500",
    barClass: "bg-emerald-500",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
];

export const OWNERS = ["All", "Ayesha Khan", "Daniel Park", "Omar Farooq"] as const;

export const INITIAL_DEALS: Deal[] = [
  {
    id: "deal-101",
    title: "Enterprise Analytics Rollout",
    company: "Northstar Logistics",
    contactName: "Claire Bennett",
    contactEmail: "claire@northstarlog.io",
    value: 48000,
    stage: "proposal",
    priority: "High",
    owner: "Ayesha Khan",
    expectedClose: "Jan 18",
    source: "Inbound Demo",
    notes: "Security questionnaire approved; waiting on final procurement sign-off for 120 seats.",
  },
  {
    id: "deal-102",
    title: "Multi-Clinic Patient Portal",
    company: "CareBridge Health",
    contactName: "Dr. Hassan Malik",
    contactEmail: "h.malik@carebridge.org",
    value: 64000,
    stage: "won",
    priority: "High",
    owner: "Ayesha Khan",
    expectedClose: "Closed",
    source: "Partner Referral",
    notes: "Annual contract signed. Kickoff scheduled with onboarding engineering team.",
  },
  {
    id: "deal-103",
    title: "Operations Readiness Suite",
    company: "ScaleOps Global",
    contactName: "Marcus Vance",
    contactEmail: "mvance@scaleops.co",
    value: 32500,
    stage: "qualified",
    priority: "High",
    owner: "Daniel Park",
    expectedClose: "Feb 04",
    source: "Outbound",
    notes: "Technical discovery call went smoothly. Preparing tailored ROI breakdown for COO.",
  },
  {
    id: "deal-104",
    title: "Sales Automation Add-on",
    company: "FinEdge Systems",
    contactName: "Priya Nair",
    contactEmail: "priya@finedge.com",
    value: 19500,
    stage: "lead",
    priority: "Medium",
    owner: "Omar Farooq",
    expectedClose: "Feb 15",
    source: "Website Form",
    notes: "Requested API webhook documentation and sandbox workspace access.",
  },
  {
    id: "deal-105",
    title: "Regional Franchise CRM",
    company: "Crescent Retail Group",
    contactName: "Tariq Mahmood",
    contactEmail: "tariq@crescentretail.pk",
    value: 28000,
    stage: "proposal",
    priority: "Medium",
    owner: "Omar Farooq",
    expectedClose: "Jan 26",
    source: "Inbound Demo",
    notes: "Sent revised 2-year tiered pricing proposal including SSO and role permissions.",
  },
  {
    id: "deal-106",
    title: "Cloud Compliance Dashboard",
    company: "Veritas Cyber",
    contactName: "Elena Rostova",
    contactEmail: "elena@veritascyber.dev",
    value: 41000,
    stage: "won",
    priority: "High",
    owner: "Daniel Park",
    expectedClose: "Closed",
    source: "Enterprise Event",
    notes: "Closed 2 weeks ahead of target quarter after live architecture walkthrough.",
  },
  {
    id: "deal-107",
    title: "Field Inspection Mobile Sync",
    company: "GridLine Energy",
    contactName: "Liam O'Connor",
    contactEmail: "liam@gridline.energy",
    value: 24000,
    stage: "qualified",
    priority: "Medium",
    owner: "Ayesha Khan",
    expectedClose: "Feb 10",
    source: "Referral",
    notes: "Evaluating offline sync behavior for 40 regional field technicians.",
  },
  {
    id: "deal-108",
    title: "Starter Team Workspace",
    company: "KiteStudio Labs",
    contactName: "Nora Al-Sayed",
    contactEmail: "nora@kitestudio.co",
    value: 11500,
    stage: "lead",
    priority: "Low",
    owner: "Daniel Park",
    expectedClose: "Feb 22",
    source: "Product Hunt",
    notes: "15-person product agency exploring CRM migration from spreadsheets.",
  },
  {
    id: "deal-109",
    title: "Global Support Desk Integration",
    company: "Atlas Freight",
    contactName: "Kevin Zhou",
    contactEmail: "k.zhou@atlasfreight.com",
    value: 36000,
    stage: "won",
    priority: "Medium",
    owner: "Omar Farooq",
    expectedClose: "Closed",
    source: "Inbound Demo",
    notes: "Multi-region license signed with Zendesk & Slack integration scope.",
  },
];

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: "c-1",
    name: "Claire Bennett",
    role: "VP of Operations",
    company: "Northstar Logistics",
    email: "claire@northstarlog.io",
    status: "In Negotiation",
    owner: "Ayesha Khan",
    lastTouch: "2h ago",
  },
  {
    id: "c-2",
    name: "Dr. Hassan Malik",
    role: "Chief Medical Officer",
    company: "CareBridge Health",
    email: "h.malik@carebridge.org",
    status: "Active Client",
    owner: "Ayesha Khan",
    lastTouch: "Yesterday",
  },
  {
    id: "c-3",
    name: "Marcus Vance",
    role: "Head of Scale",
    company: "ScaleOps Global",
    email: "mvance@scaleops.co",
    status: "In Negotiation",
    owner: "Daniel Park",
    lastTouch: "5h ago",
  },
  {
    id: "c-4",
    name: "Priya Nair",
    role: "Engineering Manager",
    company: "FinEdge Systems",
    email: "priya@finedge.com",
    status: "Warm Lead",
    owner: "Omar Farooq",
    lastTouch: "1d ago",
  },
  {
    id: "c-5",
    name: "Tariq Mahmood",
    role: "Director of IT",
    company: "Crescent Retail Group",
    email: "tariq@crescentretail.pk",
    status: "In Negotiation",
    owner: "Omar Farooq",
    lastTouch: "4h ago",
  },
  {
    id: "c-6",
    name: "Elena Rostova",
    role: "CISO",
    company: "Veritas Cyber",
    email: "elena@veritascyber.dev",
    status: "Active Client",
    owner: "Daniel Park",
    lastTouch: "3d ago",
  },
  {
    id: "c-7",
    name: "Liam O'Connor",
    role: "Field Ops Lead",
    company: "GridLine Energy",
    email: "liam@gridline.energy",
    status: "Warm Lead",
    owner: "Ayesha Khan",
    lastTouch: "6h ago",
  },
  {
    id: "c-8",
    name: "Kevin Zhou",
    role: "Customer Experience Lead",
    company: "Atlas Freight",
    email: "k.zhou@atlasfreight.com",
    status: "Active Client",
    owner: "Omar Farooq",
    lastTouch: "2d ago",
  },
];

export const INITIAL_ACTIVITIES: ActivityEvent[] = [
  {
    id: "act-1",
    text: "Moved Enterprise Analytics Rollout ($48,000) to Proposal Sent",
    actor: "Ayesha Khan",
    timeLabel: "2h ago",
    tone: "amber",
  },
  {
    id: "act-2",
    text: "Closed Won Cloud Compliance Dashboard ($41,000)",
    actor: "Daniel Park",
    timeLabel: "Yesterday",
    tone: "emerald",
  },
  {
    id: "act-3",
    text: "Qualified Operations Readiness Suite ($32,500) after discovery call",
    actor: "Daniel Park",
    timeLabel: "Yesterday",
    tone: "violet",
  },
  {
    id: "act-4",
    text: "Added new inbound lead Sales Automation Add-on ($19,500)",
    actor: "Omar Farooq",
    timeLabel: "2d ago",
    tone: "blue",
  },
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
