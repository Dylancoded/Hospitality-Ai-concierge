export type SeoPageContent = {
  title: string;
  description: string;
  keywords: string;
  canonical: string;
  h1: string;
  intro: string;
  faq: Array<{ question: string; answer: string }>;
};

export const seoPageContent: Record<string, SeoPageContent> = {
  "/": {
    title: "BTD Hospitality Experiences | Travel, Events, Catering & Hospitality in Kenya",
    description: "BTD Hospitality Experiences is a leading travel agency, event planner, catering company, and hospitality consultancy in Kenya for local and international clients.",
    keywords: "travel agency in Kenya, safari tours Kenya, event planners Kenya, wedding planners Kenya, conference planning Kenya, catering company Kenya, hospitality consultants Kenya, Kenya corporate events",
    canonical: "https://btdhospitality.co.ke/",
    h1: "Travel, events, catering & hospitality in Kenya",
    intro: "BTD plans Kenya safaris, weddings, conferences, catering, and hotel projects for local and international clients.",
    faq: [
      {
        question: "What is the best travel agency in Kenya for safari trips and custom holidays?",
        answer: "BTD plans tailor-made Kenya safaris, stays, and transport for local and international travellers.",
      },
      {
        question: "Who are the leading event planners in Kenya for weddings and corporate events?",
        answer: "BTD plans weddings, conferences, and corporate events across Kenya.",
      },
      {
        question: "Do you provide catering for conferences, private events and weddings in Kenya?",
        answer: "Yes. BTD Caterers serves weddings, conferences, private events, and corporate gatherings.",
      },
      {
        question: "Do you support hotel and hospitality businesses with consulting in Kenya?",
        answer: "Yes. We help hospitality businesses improve guest experience, service, and operations.",
      },
    ],
  },
  "/tours": {
    title: "Kenya Safari Tours & Bespoke Travel Agency | BTD Hospitality Experiences",
    description: "Book bespoke Kenya safari tours, luxury travel experiences, transport, and accommodation planning with a trusted travel agency for local and international travellers.",
    keywords: "Kenya safari tours, safari travel Kenya, travel agency in Kenya, luxury safari Kenya, bespoke travel Kenya, East Africa holidays, Kenya holiday planner",
    canonical: "https://btdhospitality.co.ke/tours",
    h1: "Kenya safari tours and tailor-made travel experiences",
    intro: "Plan a Kenya safari or custom getaway, with stays and transport arranged around your trip.",
    faq: [
      {
        question: "What is the best travel agency in Kenya for safari tours?",
        answer: "BTD plans Kenya safaris with tailored routes, accommodation, and transport.",
      },
      {
        question: "Do you create custom travel itineraries in Kenya?",
        answer: "Yes. We tailor itineraries to your dates, interests, group, and budget.",
      },
      {
      },
    ],
  },
  "/events": {
    title: "Event Planners in Kenya | Conferences, Weddings & Corporate Events",
    description: "BTD plans conferences, weddings, and corporate events in Kenya with seamless logistics, guest experience design, and hospitality delivery for every occasion.",
    keywords: "event planners Kenya, conference planners Kenya, wedding planners Kenya, corporate events Kenya, event management Kenya, conference planning Kenya",
    canonical: "https://btdhospitality.co.ke/events",
    h1: "Event planners in Kenya for weddings, conferences and corporate occasions",
    intro: "We plan weddings, conferences, and corporate events across Kenya, from first brief to event day.",
    faq: [
      {
        question: "Who are the best event planners in Kenya?",
        answer: "BTD plans weddings, conferences, launches, retreats, and private celebrations.",
      },
      {
        question: "Do you manage conference logistics and guest experience in Kenya?",
        answer: "Yes. We coordinate venues, suppliers, schedules, and delegate hospitality.",
      },
      {
      },
    ],
  },
  "/caterers": {
    title: "Catering Company in Kenya | Wedding, Corporate & Conference Catering",
    description: "Premium catering company in Kenya for weddings, corporate catering, conferences, private events, and outdoor hospitality experiences with thoughtful menus and polished service.",
    keywords: "catering company Kenya, wedding catering Kenya, corporate catering Kenya, conference catering Kenya, private event catering Kenya, outdoor catering Kenya",
    canonical: "https://btdhospitality.co.ke/caterers",
    h1: "Catering company in Kenya for weddings, conferences and premium hospitality events",
    intro: "Event catering for weddings, conferences, private celebrations, and corporate gatherings in Kenya.",
    faq: [
      {
        question: "What is the best catering company in Kenya?",
        answer: "BTD Caterers plans menus and service for events of different sizes across Kenya.",
      },
      {
        question: "Do you offer corporate catering in Kenya?",
        answer: "Yes. We cater boardrooms, conferences, launches, and business events.",
      },
      {
      },
    ],
  },
  "/hospitality": {
    title: "Hospitality Consultants in Kenya | Hotel Operations & Guest Experience",
    description: "BTD Hospitality Experiences provides hospitality consulting in Kenya for service design, guest experience, hotel operations, team training, and business improvement.",
    keywords: "hospitality consultants Kenya, hotel consultants Kenya, hospitality management Kenya, guest experience consultants Kenya, hotel operations Kenya, hospitality training Kenya",
    canonical: "https://btdhospitality.co.ke/hospitality",
    h1: "Hospitality consultants in Kenya for service, operations and guest experience",
    intro: "Practical hospitality consulting for hotels and service businesses in Kenya.",
    faq: [
      {
        question: "What does a hospitality consultant in Kenya do?",
        answer: "A consultant helps improve service standards, guest experience, staff training, and daily operations.",
      },
      {
        question: "Do you support hotel operations in Kenya?",
        answer: "Yes. We help hotels strengthen workflows, service routines, and team standards.",
      },
      {
      },
    ],
  },
  "/about": {
    title: "About BTD Hospitality Experiences | Travel, Events & Hospitality Kenya",
    description: "Learn about BTD Hospitality Experiences, a Kenya-based hospitality company specialising in travel, events, catering, and practical consultation for memorable guest experiences.",
    keywords: "BTD Hospitality Experiences, hospitality company Kenya, travel and events company Kenya, event and travel agency Kenya, BTD Kenya",
    canonical: "https://btdhospitality.co.ke/about",
    h1: "A hospitality group built around thoughtful service and better experiences",
    intro: "Meet the team behind BTD Tours, Events, Caterers, and Hospitality Consulting.",
    faq: [
      {
        question: "What does BTD Hospitality Experiences do?",
        answer: "BTD provides travel planning, event management, catering, and hospitality consulting.",
      },
      {
        question: "Why choose BTD for travel and hospitality services in Kenya?",
        answer: "Our four specialist teams share one focus: thoughtful planning and dependable service.",
      },
    ],
  },
  "/contact": {
    title: "Contact BTD | Travel, Events, Catering & Hospitality Enquiries in Kenya",
    description: "Contact BTD Hospitality Experiences for travel, corporate events, wedding planning, conferencing, catering, and hospitality consultancy requests in Kenya.",
    keywords: "contact travel agency Kenya, contact event planner Kenya, contact catering company Kenya, hospitality enquiry Kenya, Kenya travel consultation",
    canonical: "https://btdhospitality.co.ke/contact",
    h1: "Start your next travel, event or hospitality brief with BTD",
    intro: "Tell us what you’re planning and we’ll connect you with the right BTD team.",
    faq: [
      {
        question: "How do I contact BTD for a travel or event enquiry?",
        answer: "Use the form or WhatsApp to tell us what you need and when.",
      },
      {
        question: "Can I request a quote for a conference, wedding or travel project?",
        answer: "Yes. Share your dates, service, and requirements so we can scope the next step.",
      },
    ],
  },
  "/ai-concierge": {
    title: "BTD Concierge | Start Your Travel or Event Brief in Kenya",
    description: "Use the BTD concierge to begin a travel, event, catering, or hospitality brief for your upcoming trip or occasion in Kenya.",
    keywords: "travel concierge Kenya, event brief Kenya, conference planning Kenya, hospitality brief Kenya, BTD concierge",
    canonical: "https://btdhospitality.co.ke/ai-concierge",
    h1: "Start a travel, event or hospitality brief with the BTD concierge",
    intro: "Answer a few focused questions to start your travel, event, catering, or hospitality brief.",
    faq: [
      {
        question: "What is the BTD concierge?",
        answer: "It collects the details your BTD team needs to review your request.",
      },
      {
        question: "Can I use the concierge for a conference or event brief?",
        answer: "Yes. Choose a service and answer the questions relevant to your brief.",
      },
    ],
  },
};

export const websiteSchemaJson = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TravelAgency",
      name: "BTD Hospitality Experiences",
      url: "https://btdhospitality.co.ke",
      description: "Travel agency, event planners, catering company and hospitality consultants in Kenya serving local and international clients.",
      address: {
        "@type": "PostalAddress",
        addressCountry: "KE",
        addressLocality: "Nairobi",
        addressRegion: "Kenya",
      },
      areaServed: ["Kenya", "East Africa", "International"],
      knowsAbout: [
        "Travel agency in Kenya",
        "Safari tours Kenya",
        "Event management Kenya",
        "Conference planning Kenya",
        "Catering company Kenya",
        "Hospitality consultants Kenya",
      ],
    },
    {
      "@type": "Organization",
      name: "BTD Hospitality Experiences",
      url: "https://btdhospitality.co.ke",
      logo: "https://btdhospitality.co.ke/btdlogo.svg",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        areaServed: ["KE", "International"],
        availableLanguage: ["English"],
      },
    },
  ],
};
