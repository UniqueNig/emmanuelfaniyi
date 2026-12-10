/**
 * Proposal starting points, in words a client understands. Price and timeline
 * come from the matching service on the portfolio, so changing them in /admin
 * changes new proposals too.
 */
export type ProposalPreset = {
  key: string;
  label: string;
  service: string;
  title: string;
  /** Finishes "…for {client}. " in the opening paragraph. */
  goal: string;
  included: string[];
  /** Portfolio projects shown as similar work, best match first. */
  projects: string[];
};

export const PRESETS: ProposalPreset[] = [
  {
    key: "website",
    label: "Business or event website",
    service: "full-stack-web-development",
    title: "Website design and development",
    goal: "a fast, professional website that explains what you do and makes it easy for people to contact you",
    included: [
      "Design of the key pages for you to approve before I build",
      "A responsive website that works well on phones, tablets and computers",
      "An admin dashboard so your team can edit text and images without a developer",
      "A contact form that sends enquiries to your email",
      "Search engine basics: page titles, descriptions, sitemap and link previews",
      "Launch on your own domain",
    ],
    projects: ["africa-banking-cyber-ai-summit", "recruiter-queen", "fanmid-consult"],
  },
  {
    key: "store",
    label: "Online store",
    service: "full-stack-web-development",
    title: "Online store design and development",
    goal: "an online store where customers can find products, pay and track their orders with ease",
    included: [
      "Design of the key pages for you to approve before I build",
      "Product pages with categories, search and filters",
      "Cart and secure online checkout",
      "Customer accounts with order history",
      "A dashboard to manage products, stock and orders",
      "Search engine basics and launch on your own domain",
    ],
    projects: ["xclusive-glow", "fanmid-commerce", "branmart-marketplace"],
  },
  {
    key: "app",
    label: "Web app with logins or payments",
    service: "full-stack-web-development",
    title: "Web application development",
    goal: "a web app your users can sign in to and rely on every day",
    included: [
      "A plan of the pages, the data and who can do what",
      "Design of the key screens for you to approve before I build",
      "Secure sign-up, login and password recovery",
      "Online payments where your project needs them",
      "An admin dashboard with the right access for each team member",
      "Launch, plus a walkthrough for your team",
    ],
    projects: ["fanfi", "abeokuta-gospel-competition", "tcc-reports"],
  },
  {
    key: "backend",
    label: "Backend or API",
    service: "api-backend-engineering",
    title: "Backend and API development",
    goal: "a secure, well-organised backend that your website or app can build on",
    included: [
      "Database design for your project's data",
      "A documented REST or GraphQL API",
      "Secure login and access rules",
      "Checks on incoming data, and limits against abuse",
      "Deployment to your hosting, with setup notes",
    ],
    projects: ["recruiter-queen", "abeokuta-gospel-competition", "fanfi"],
  },
  {
    key: "ui",
    label: "Turning a design into a working interface",
    service: "ui-engineering",
    title: "User interface development",
    goal: "a polished interface that matches your design on every screen size",
    included: [
      "Your design turned into React components",
      "Layouts for phone, tablet and desktop",
      "Smooth, light animation where it helps",
      "Accessibility and loading speed checks",
      "Clean, reusable code handed over to your team",
    ],
    projects: ["xclusive-glow", "branmart-marketplace", "africa-banking-cyber-ai-summit"],
  },
  {
    key: "consultation",
    label: "Technical consultation",
    service: "technical-consultation",
    title: "Technical consultation",
    goal: "clear, practical answers about your project and what to do next",
    included: [
      "A one-hour call about your project",
      "A review of your code, setup or plan",
      "Written notes with what I recommend and why",
    ],
    projects: [],
  },
];
