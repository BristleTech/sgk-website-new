/**
 * The staff "Reply on WhatsApp" link for a lead: the number the person
 * submitted, with the message for that kind of lead from Admin > Settings >
 * Enquiry follow-up.
 */
import { fillTemplate, firstName, leadWhatsAppLink, projectText } from "@/lib/follow-up";
import type { LeadFollowUp } from "@/types/content";
import { isLeadSource, leadRef, sourceLabel } from "./constants";

type LeadLike = { id: number; name: string; mobile: string; source: string; projectName: string | null; plotNo: number | null };

export function replyLink(lead: LeadLike, staffName: string, followUp: LeadFollowUp): string | null {
  const replies: Partial<Record<string, string>> = followUp.replies ?? {};
  const template = (isLeadSource(lead.source) ? replies[lead.source] : undefined) ?? "Hi {name}, this is {staff} from Shri Gurukeshav Projects (ref {ref}).";
  const text = fillTemplate(template, {
    name: firstName(lead.name),
    ref: leadRef(lead.id),
    enquiry: sourceLabel(lead.source),
    project: projectText(lead.projectName, lead.plotNo),
    staff: firstName(staffName) || "the sales team",
  });
  return leadWhatsAppLink(lead.mobile, text);
}
