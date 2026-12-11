# Mindtrip integration findings

Research date: 2026-08-29.

Mindtrip’s official homepage presents the product as a consumer travel-planning experience with Get started, Start chatting, Log in, and a separate “for Business” entry point. Its public navigation includes a Resources help area and a “Book a demo” link under Business. The public site did not expose a developer/API reference, webhook documentation, or a public embeddable widget in the accessible content.

Mindtrip’s official Business page could not be text-extracted in the browser and rendered blank in the available preview, so no API contract, authentication format, webhook support, or request-management operations were verified from that page. Do not implement an assumed Mindtrip API or scrape the consumer site. The safe next step is to obtain a Mindtrip Business partnership/API agreement or official developer documentation, then integrate server-side through the documented auth and endpoints. Until that is available, keep Firebase as the system of record and use the existing BTD Concierge backend as the request-management layer.

Official sources reviewed:

- https://mindtrip.ai/
- https://mindtrip.ai/business
