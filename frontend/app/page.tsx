import Image from "next/image";
import en from "../messages/en.json";
import fi from "../messages/fi.json";
import { ChatPanel } from "../components/chat-panel";
import { HtmxLoader } from "../components/htmx-loader";
import { LanguageToggle } from "../components/language-toggle";
import { RevealObserver } from "../components/reveal-observer";
import { TextPair } from "../components/text-pair";
import { IconCode, IconNodes, IconSpark } from "../components/icons";
import type { CSSProperties } from "react";

const interests = [
  { icon: <IconCode />, en: en.interests.items[0], fi: fi.interests.items[0] },
  { icon: <IconSpark />, en: en.interests.items[1], fi: fi.interests.items[1] },
  { icon: <IconNodes />, en: en.interests.items[2], fi: fi.interests.items[2] },
];

export default function Home() {
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Jade Pitkänen, home">
          JP<span>.</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#about"><TextPair en={en.nav.about} fi={fi.nav.about} /></a>
          <a href="#projects"><TextPair en={en.nav.projects} fi={fi.nav.projects} /></a>
          <a href="#interests"><TextPair en={en.nav.interests} fi={fi.nav.interests} /></a>
        </nav>
        <LanguageToggle />
      </header>

      <main id="top">
        <section className="hero section-wrap" id="about">
          <div className="hero-copy reveal">
            <p className="eyebrow"><span className="eyebrow-dot" /><TextPair en={en.hero.kicker} fi={fi.hero.kicker} /></p>
            <h1>
              <TextPair en="Learning is fun." fi="Oppiminen on hauskaa." as="span" />
              <span className="accent-line"><TextPair en="Developing is life." fi="Kehitys on elämää." as="span" /></span>
            </h1>
            <p className="hero-name"><TextPair en={en.hero.name} fi={fi.hero.name} /></p>
            <p className="hero-role"><TextPair en={en.hero.role} fi={fi.hero.role} /></p>
            <p className="hero-about"><TextPair en={en.hero.about} fi={fi.hero.about} /></p>
            <div className="contact-links">
              {en.contacts.map((contact, index) => {
                const finnishContact = fi.contacts[index];
                return (
                  <a
                    className="contact-link"
                    href={contact.href}
                    key={contact.label}
                    target={contact.external ? "_blank" : undefined}
                    rel={contact.external ? "noreferrer" : undefined}
                  >
                    <span><TextPair en={contact.label} fi={finnishContact.label} /></span>
                    <span className="contact-arrow" aria-hidden="true">↗</span>
                  </a>
                );
              })}
            </div>
            <a className="scroll-cue" href="#projects">
              <span className="scroll-line" aria-hidden="true" />
              <TextPair en="Scroll to explore" fi="Vieritä ja tutustu" />
            </a>
          </div>

          <div className="hero-visual reveal">
            <div className="portrait-frame">
              <Image
                src="/images/jade_in_tampere.jpg"
                alt={en.hero.portraitAlt}
                width={720}
                height={900}
                unoptimized
                className="portrait-image"
              />
              <div className="portrait-caption">
                <span><TextPair en="Image: Me and my dog walking through Tampere." fi="Kuva: Minä ja koirani kävelyllä Tampereella." /></span>
              </div>
            </div>
            <span className="orbit orbit-one" aria-hidden="true" />
            <span className="orbit orbit-two" aria-hidden="true" />
            <span className="visual-note">FI <span>·</span> EN</span>
          </div>
        </section>

        <section className="projects-section section-wrap" id="projects">
          <div className="section-heading reveal">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /><TextPair en={en.projects.kicker} fi={fi.projects.kicker} /></p>
              <h2><TextPair en={en.projects.heading} fi={fi.projects.heading} /></h2>
            </div>
            <p className="section-intro"><TextPair en={en.projects.intro} fi={fi.projects.intro} /></p>
          </div>
          <div
            className="project-region"
            id="project-grid"
            data-error-en={en.projects.error}
            data-error-fi={fi.projects.error}
          >
            <p className="fragment-note"><TextPair en={en.projects.loading} fi={fi.projects.loading} /></p>
          </div>
        </section>

        <section className="interests-section section-wrap" id="interests">
          <div className="section-heading reveal">
            <div>
              <p className="eyebrow"><span className="eyebrow-dot" /><TextPair en={en.interests.kicker} fi={fi.interests.kicker} /></p>
              <h2><TextPair en={en.interests.heading} fi={fi.interests.heading} /></h2>
            </div>
            <p className="section-intro"><TextPair en={en.interests.intro} fi={fi.interests.intro} /></p>
          </div>

          <div className="interest-grid">
            {interests.map((interest, index) => (
              <article className="interest-card reveal" key={interest.en.title} style={{ "--card-index": index } as CSSProperties}>
                <div className="interest-icon">{interest.icon}</div>
                <span className="interest-number">0{index + 1}</span>
                <h3><TextPair en={interest.en.title} fi={interest.fi.title} /></h3>
                <p><TextPair en={interest.en.body} fi={interest.fi.body} /></p>
              </article>
            ))}
          </div>

          <div className="future-block reveal">
            <div className="future-heading">
              <p className="eyebrow"><span className="eyebrow-dot" /><TextPair en={en.interests.futureKicker} fi={fi.interests.futureKicker} /></p>
              <h3><TextPair en={en.interests.futureHeading} fi={fi.interests.futureHeading} /></h3>
            </div>
            <div className="future-list">
              {en.interests.future.map((project, index) => (
                <article className="future-item" key={project.title}>
                  <span className="future-index">0{index + 1}</span>
                  <div>
                    <h4><TextPair en={project.title} fi={fi.interests.future[index].title} /></h4>
                    <p><TextPair en={project.body} fi={fi.interests.future[index].body} /></p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer section-wrap">
        <a className="wordmark" href="#top" aria-label="Jade Pitkänen, back to top">JP<span>.</span></a>
        <p><TextPair en={en.footer} fi={fi.footer} /></p>
        <a className="back-top" href="#top"><TextPair en="Back to top" fi="Takaisin ylös" /> ↑</a>
      </footer>

      <ChatPanel en={en.chat} fi={fi.chat} />
      <RevealObserver />
      <HtmxLoader />
    </>
  );
}
