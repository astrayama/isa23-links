import type { Metadata } from "next";
import { Icon } from "@/components/live-sky/icons";
import { BackLink, PageHeader } from "@/components/live-sky/page-header";
import { stagger } from "@/components/live-sky/stagger";

export const metadata: Metadata = {
  title: "The Architecture of Life — a book",
  description:
    "A book reimagining society through the seven chakras: weaving spiritual wisdom, neuroscience, and systems theory into a blueprint for collective transformation.",
  alternates: { canonical: "/unpublished-book" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Book",
  name: "The Architecture of Life",
  author: { "@type": "Person", name: "isa23" },
  description:
    "Reimagining society through the seven chakras — a blueprint for collective transformation drawing on spiritual wisdom, neuroscience, and systems theory.",
};

const lead =
  "What if the key to healing our fractured world lies not in another policy or protest, but in reimagining the very architecture of life itself?";

const paragraphs = [
  "In this bold, illuminating book, you'll journey through the seven chakras—not just as symbols of personal growth, but as a living map for collective transformation. Drawing on spiritual wisdom, neuroscience, systems theory, and courageous real-world reforms, the author weaves a new vision for humanity—one where ending suffering and unlocking human potential go hand in hand.",
  "Each chapter tackles the deepest imbalances and toughest wounds of modern civilization, from economic insecurity and cultural trauma to the crises of powerlessness, disconnection, and meaning. With clarity and practical hope, you'll discover how these challenges mirror the energy centers within us—and how the tools for healing ourselves are also the tools for healing society.",
  "You won't find empty platitudes or impossible utopias here. Instead, you'll find a pragmatic blueprint for change—rooted in Universal Basic Services, trauma-informed communities, radical participatory governance, and a reawakening of empathy and agency at every level. Along the way, you'll meet the thinkers, reformers, and everyday heroes already forging this path.",
];

export default function UnpublishedBookPage() {
  return (
    <main className="ls-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BackLink />
      <PageHeader label="The book I'm writing" title="The Architecture of Life">
        {lead}
      </PageHeader>

      <article className="ls-card ls-prose ls-reveal" style={stagger(2)}>
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p>
          <strong>The Architecture of Life</strong> is a passionate call to action and an invitation to
          possibility. It is a book for seekers, builders, dreamers, and doers—anyone willing to imagine a
          world where dignity, creativity, and compassion are not the exception, but the rule. This is the
          handbook for those ready to become the architects of a flourishing future. Will you answer the call?
        </p>
      </article>

      <section className="ls-card ls-reveal" style={stagger(3)} aria-labelledby="lab-title">
        <h2 className="ls-label ls-pv-label" id="lab-title">
          The companion lab
        </h2>
        <a className="ls-pv ls-pv--link" href="https://life-architecture-labs.lovable.app" target="_blank" rel="noopener noreferrer">
          <span className="ls-tile" aria-hidden="true">
            <Icon name="globe" size={18} />
          </span>
          <span className="ls-grow">
            <span className="ls-row-title">Reimagining the Architecture of Life</span>
            <span className="ls-row-line">life-architecture-labs.lovable.app</span>
          </span>
          <span className="ls-arrow" aria-hidden="true">
            <Icon name="arrow-up-right" size={15} />
          </span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </section>
    </main>
  );
}
