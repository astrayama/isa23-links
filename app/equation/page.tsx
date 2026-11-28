import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BackLink, PageHeader } from "@/components/live-sky/page-header";
import { stagger } from "@/components/live-sky/stagger";

export const metadata: Metadata = {
  title: "0 = 1 = ∞ — an essay",
  description:
    "Nothing, one and everything as the same ground: an essay on 0 = 1 = ∞, from the Upanishads and Sadhguru to Schrödinger and John Wheeler.",
  alternates: { canonical: "/equation" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "0 = 1 = ∞",
  datePublished: "2026-11-27",
  author: { "@type": "Person", name: "isa23" },
};

/** A cited source, opened in a new tab. */
function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function EquationPage() {
  return (
    <main className="ls-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BackLink label="Home" />
      <PageHeader label="An essay" title="0 = 1 = ∞">
        <time dateTime="2026-11-27">Nov 27, 2026</time>
      </PageHeader>

      <article className="ls-card ls-prose ls-reveal" style={stagger(2)}>
        <p>
          More than 2,500 years ago, an Indian scripture wrote down something that reads like a math
          problem. Here it is in{" "}
          <Source href="https://sacred-texts.com/hin/sbe15/sbe15079.htm">
            Max Müller’s 1884 translation of the Brihadaranyaka Upanishad
          </Source>
          :
        </p>
        <blockquote>
          <p>
            That is full, this is full. This full proceeds from that full. On grasping the fulness of
            this full there is left that full.
          </p>
        </blockquote>
        <p>
          Müller wrote notes into the verse to say what each word points to. Here they are pulled out,
          with my own words beside them:
        </p>
        <p className="ls-prose-eq">
          <strong>That</strong> = the invisible Brahman = the unmanifest, the zero, Shiva
        </p>
        <p className="ls-prose-eq">
          <strong>This</strong> = the visible Brahman = everything you can see and touch, the infinity,
          Shakti
        </p>
        <p>
          The same verse is chanted to open the Isha Upanishad. In plain words: take the whole away
          from the whole, and the whole is still there. It reads like ∞ − ∞ = ∞.
        </p>
        <p>
          My version is <strong>0 = 1 = ∞</strong>. It doesn’t make sense at first glance, because
          nothing, one, and everything can’t all be the same thing. I’ve come to think they can. The
          lines we draw between them may say more about how we look than about what’s actually there.
        </p>

        <h2>Where this came from</h2>
        <p>
          Nobody handed me this equation. I came to it on my own, over years of my spiritual journey.
          Some of it showed up in meditation. Some came on shroom trips, and some during psychosis.
          Most of it came from the small insights of ordinary days. Only later did I find out how many
          others had landed somewhere close, from yogis to a few physicists.
        </p>

        <h2>Zero: that which is not</h2>
        <p>
          In the yogic tradition I learned from Sadhguru, the word Shiva{" "}
          <Source href="https://isha.sadhguru.org/us/en/wisdom/article/who-is-shiva-meaning">
            literally means “that which is not.”
          </Source>{" "}
          He describes Shiva as the nothingness that everything comes out of and goes back into.
          Buddhism has its own version in emptiness, the teaching that nothing has a fixed, separate
          self of its own.
        </p>
        <p>
          Neither tradition means a blank. Zero here is a void full of possibility, the unmanifest
          ground that holds everything before it becomes anything.
        </p>

        <h2>One: the boundary</h2>
        <p>
          One is individuality. It’s you as one person, and it’s also you as one face in a crowd. One
          is what makes you unique: the edges of your being, the line where you stop and everything
          else starts.
        </p>
        <p>
          Most of us spend our whole lives here, inside those boundaries. We guard them. And we’re
          scared of what sits on either side of them: dissolving into nothing, or getting swallowed by
          something too big to hold.
        </p>

        <h2>Infinity: fullness from fullness</h2>
        <p>
          If Shiva is the zero, Shakti is the infinity. Sadhguru calls{" "}
          <Source href="https://www.freepressjournal.in/spirituality/guiding-light-by-sadhguru-the-first-act-of-creation-was-that-of-shakti">
            Shakti the first act of creation
          </Source>
          , the energy that plays in Shiva’s stillness until it breaks open into everything that
          exists.
        </p>
        <p>
          Vedanta gets there from another direction. Its core teaching is Atman = Brahman: your
          individual self and the infinite self are the same. Erwin Schrödinger, one of the founders of
          quantum mechanics, took this seriously enough to{" "}
          <Source href="https://iai.tv/articles/schroedinger-and-the-conscious-universe-auid-2192">
            jokingly call it “the second Schrödinger equation.”
          </Source>{" "}
          In the epilogue to <em>What Is Life?</em> he wrote that{" "}
          <Source href="https://www.cts.cuni.cz/~havel/work/schroe94.html">
            “consciousness is a singular of which the plural is unknown.”
          </Source>
        </p>
        <p>
          The universe itself may be infinite too. It’s still expanding, and{" "}
          <Source href="https://science.nasa.gov/mission/wmap/wmap-overview/">
            measurements show space is almost perfectly flat
          </Source>
          , which fits a cosmos that goes on forever. We can only ever see a finite slice of it, so{" "}
          <Source href="https://www.discovermagazine.com/does-the-universe-go-on-forever-41345">
            nobody can say for sure
          </Source>
          .
        </p>

        <h2>Where the physics comes in</h2>
        <p>
          Physics has a few strange hints in this direction, and the clearest one is about the “one”.
          In quantum physics, a particle can sit in several possible states at once until it gets
          measured. John Wheeler, the physicist who popularized the term “black hole,” spent his later
          years on what that might mean. He decided the person doing the looking helps make reality
          happen, and he wanted to cross out the word “observer” and write “participator” instead. In
          his words:{" "}
          <Source href="https://quantamagazine.org/john-wheeler-saw-the-tear-in-reality-20240925">
            “In some strange sense the universe is a participatory universe.”
          </Source>
        </p>
        <p>
          That’s my equation in physics language. The 1, one person looking out from inside their own
          boundaries, turns out to be part of how the ∞ comes into being. The line between you and
          everything else is thinner than it looks.
        </p>
        <p>
          Quantum entanglement adds to it, with particles staying linked across distance in a way that
          makes “separate” a slippery word. And physicists are still chasing a theorized unified
          quantum field, one field underneath every particle and force.
        </p>
        <p>
          None of this proves the mystics right, and I’m not claiming it does. It rhymes with them,
          though. If everything comes out of one field, then the nothing at the bottom of it all starts
          to look like the source of everything that shows up.
        </p>

        <h2>Holding both</h2>
        <p>
          Buddhism and Vedanta usually get set against each other. Buddhism says there’s no permanent
          self at the bottom of things, only emptiness. Vedanta says the self at the bottom of things
          is everything. Zero versus infinity.
        </p>
        <p>
          I don’t think I have to pick. Dialectical behavior therapy (DBT) is built on the idea that
          two things that look like opposites can both be true at once, and that growth comes from
          holding both. When I give Buddhism and Vedanta that same room, the equation falls into
          place. The emptiness and the fullness are one ground seen from two sides.
        </p>
        <p>
          The one, the individual self with all its boundaries, sits in the middle, where Shiva meets
          Shakti. The Isha Upanishad describes the person who sees this as one who{" "}
          <Source href="https://sacred-texts.com/hin/sbe01/sbe01243.htm">
            “beholds all beings in the Self, and the Self in all beings.”
          </Source>{" "}
          That’s the triquation: <strong>0 = 1 = ∞</strong>.
        </p>

        <h2>Living with it</h2>
        <p>
          You can’t solve <strong>0 = 1 = ∞</strong> the way you’d solve a math problem. You can live
          with it, though. You’re more than your struggles and your story, more even than one mind in
          one body. You’re also the potential that was there before you were born, and the self that’s
          still there when the mind goes quiet.
        </p>
        <p>Our inner emptiness is itself fullness.</p>
      </article>
    </main>
  );
}
