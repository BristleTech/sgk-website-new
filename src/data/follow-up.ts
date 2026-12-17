import type { LeadFollowUp } from "@/types/content";

// Enquiry follow-up messages (Admin > Settings > Enquiry follow-up).
// {name}, {ref}, {enquiry}, {project} and {staff} are filled in; a line whose
// placeholder comes out empty is left out.
export const leadFollowUp: LeadFollowUp = {
  afterEnquiry: {
    enabled: true,
    delaySecs: 2,
    message: "Hi SGK, I just sent an enquiry on your website.\nReference: {ref}\nName: {name}\nAbout: {enquiry}\nProject: {project}",
  },
  partnerEmail: "",
  replies: {
    callback: "Hi {name}, this is {staff} from Shri Gurukeshav Projects. You asked us to call you back (ref {ref}). When is a good time to talk?",
    visit: "Hi {name}, this is {staff} from Shri Gurukeshav Projects. Thank you for booking a site visit to {project} (ref {ref}). I'm confirming the details with you here.",
    partner:
      "Hi {name}, this is {staff} from Shri Gurukeshav Projects. Thank you for applying to our Channel Partner programme (ref {ref}). I'll share the next steps with you here.",
    "jd-jv": "Hi {name}, this is {staff} from Shri Gurukeshav Projects. Thank you for telling us about your land (ref {ref}). Could you share its location and survey details?",
    investment: "Hi {name}, this is {staff} from Shri Gurukeshav Projects. Thank you for your investment enquiry (ref {ref}). When can we talk you through the options?",
    contact: "Hi {name}, this is {staff} from Shri Gurukeshav Projects. Thank you for your message (ref {ref}). How can I help?",
    faq: "Hi {name}, this is {staff} from Shri Gurukeshav Projects. Thank you for your question (ref {ref}). Here's our answer:",
  },
};
