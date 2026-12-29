import { Document } from "mongodb";
import donationService from "../donationRequest/donation.service.js";
import { IDonationStatus } from "../donationRequest/donation.model.js";
import fundingService from "../funding/funding.service.js";
import userService from "../user/user.service.js";
import { BloodGroup } from "../user/user.model.js";

export interface ChatbotToolDeclaration {
  type: "function";
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, { type: string; description: string; enum?: string[] }>;
    required?: string[];
  };
}

const SAFE_FILTER_PROPERTIES = {
  bloodGroup: {
    type: "string",
    description: "Filter by blood group, e.g. O+, A-.",
    enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
  },
  district: { type: "string", description: "Recipient or donor district name." },
  upazila: { type: "string", description: "Recipient or donor upazila name." },
  limit: { type: "integer", description: "Maximum number of records to return (1-10)." },
};

export const CHATBOT_TOOLS: ChatbotToolDeclaration[] = [
  {
    type: "function",
    name: "get_app_overview",
    description:
      "Get Blood Bond platform totals: total donors, total donation requests, pending request count, total funding in USD, and 3 most recent requests.",
    parameters: { type: "object", properties: {} },
  },
  {
    type: "function",
    name: "find_pending_requests",
    description:
      "Find pending blood donation requests, optionally filtered by blood group, district, or upazila. Never returns personal contact details.",
    parameters: { type: "object", properties: SAFE_FILTER_PROPERTIES },
  },
  {
    type: "function",
    name: "find_matching_donors",
    description:
      "Count and list active blood donors matching optional blood group, district, or upazila filters. Returns only non-identifying location and blood group data.",
    parameters: { type: "object", properties: SAFE_FILTER_PROPERTIES },
  },
  {
    type: "function",
    name: "get_funding_summary",
    description: "Get total funding amount in USD and number of contributions.",
    parameters: { type: "object", properties: {} },
  },
  {
    type: "function",
    name: "get_app_guide",
    description:
      "Get facts about how Blood Bond works: user roles, creating and tracking donation requests, finding donors/requests, and platform funding.",
    parameters: { type: "object", properties: {} },
  },
];

interface PublicDonation {
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  hospitalName: string;
  donationDate: string;
  donationTime: string;
  status: IDonationStatus;
}

/** Field allowlist: personal/contact fields are never passed to the model. */
const sanitizeDonation = (donation: Document): PublicDonation => ({
  bloodGroup: donation.bloodGroup as BloodGroup,
  district: donation.recipientDistrict as string,
  upazila: donation.recipientUpazila as string,
  hospitalName: donation.hospitalName as string,
  donationDate: donation.donationDate as string,
  donationTime: donation.donationTime as string,
  status: donation.status as IDonationStatus,
});

const cleanText = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, 60);
  return trimmed.length > 0 ? trimmed : undefined;
};

const cleanLimit = (value: unknown): number => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? Math.min(10, Math.max(1, Math.floor(parsed))) : 5;
};

type ToolArgs = Record<string, unknown>;

const APP_GUIDE = [
  "Blood Bond is a blood donation platform connecting blood donors with people who need blood, plus community funding.",
  "User roles: donor, volunteer, admin. Accounts are active or blocked.",
  "A donation request records requester/recipient details, recipient district and upazila, hospital name, full address, blood group, donation date and time, a message, and status (pending, inprogress, done, canceled).",
  "API features (base path /api/v1):",
  "- POST /donation/request creates a donation request; GET /donation/request/pending?bloodGroup=&district=&upazila= lists public pending requests.",
  "- GET /donation/recent shows the 3 latest requests; GET /donation/count shows the total request count.",
  "- PATCH /donation/update/status/:id updates a request status; PATCH /donation/update/:id edits it; DELETE /donation/delete/:id removes it.",
  "- GET /donation/all/request (paginated) and GET /donation/user/:id are for request history.",
  "- GET /user lists users (paginated); GET /user/donor/count returns the donor count; PATCH /user/role/status/:id updates a user role or status.",
  "- POST /funding/new records a completed Stripe checkout payment; GET /funding/total returns total USD funding.",
  "- POST /chatbot/start starts a guided chat; POST /chatbot continues it in English or Bangla.",
].join("\n");

export const executeChatbotTool = async (
  name: string,
  rawArgs: ToolArgs = {},
): Promise<string> => {
  const args: ToolArgs = rawArgs && typeof rawArgs === "object" ? rawArgs : {};

  try {
    switch (name) {
      case "get_app_overview": {
        const [donors, requests, funding, pending, recent] = await Promise.all([
          userService.countDonor(),
          donationService.getDonationTotalCount(),
          fundingService.totalFund(),
          donationService.getPendingRequest({ status: "pending" }),
          donationService.getRecentDonationRequest(),
        ]);
        return JSON.stringify({
          totalDonors: donors.count,
          totalRequests: requests.count,
          pendingRequests: pending.length,
          totalFundingUsd: funding.totalFunding,
          recentRequests: recent.map(sanitizeDonation),
        });
      }

      case "find_pending_requests": {
        const limit = cleanLimit(args.limit);
        const query: Record<string, string> = { status: "pending" };
        const bloodGroup = cleanText(args.bloodGroup);
        const district = cleanText(args.district);
        const upazila = cleanText(args.upazila);
        if (bloodGroup) query.bloodGroup = bloodGroup;
        if (district) query.recipientDistrict = district;
        if (upazila) query.recipientUpazila = upazila;

        const requests = await donationService.getPendingRequest(query);
        return JSON.stringify({
          totalMatches: requests.length,
          requests: requests.slice(0, limit).map(sanitizeDonation),
        });
      }

      case "find_matching_donors": {
        const limit = cleanLimit(args.limit);
        const query: Record<string, string> = {};
        const bloodGroup = cleanText(args.bloodGroup);
        const district = cleanText(args.district);
        const upazila = cleanText(args.upazila);
        if (bloodGroup) query.bloodGroup = bloodGroup;
        if (district) query.district = district;
        if (upazila) query.upazila = upazila;

        const { count, donors } = await userService.findMatchingDonors(query, limit);
        return JSON.stringify({
          totalMatchingDonors: count,
          donors: donors.map(({ bloodGroup: group, district: d, upazila: u }) => ({
            bloodGroup: group,
            district: d,
            upazila: u,
          })),
        });
      }

      case "get_funding_summary": {
        const summary = await fundingService.getFundingSummary();
        return JSON.stringify(summary);
      }

      case "get_app_guide":
        return APP_GUIDE;

      default:
        return JSON.stringify({ error: "Unknown tool requested" });
    }
  } catch (error) {
    console.error(`[chatbot:tool:${name}]`, error);
    return JSON.stringify({ error: "Tool data is temporarily unavailable" });
  }
};
