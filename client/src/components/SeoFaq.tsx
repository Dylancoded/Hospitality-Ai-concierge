type FaqItem = {
  question: string;
  answer: string;
};

export function SeoFaq({ items }: { items: FaqItem[] }) {
  if (!items.length) return null;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(item => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <section className="content-shell faq-section" aria-label="Frequently asked questions">
        <div className="section-heading">
          <p className="eyebrow eyebrow-magenta">Common search questions</p>
          <h2>Frequently asked questions</h2>
        </div>
        <div className="faq-list">
          {items.map(item => (
            <details key={item.question} className="faq-item">
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
