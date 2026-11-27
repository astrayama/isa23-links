import { lockedLinks } from "@/lib/links";
import { SheetTrigger } from "@/components/sheets";
import { Icon } from "./icons";
import { stagger } from "./stagger";

/** The links Isa shares on request. Ask opens the access sheet (email her, or a passcode). */
export function PrivateList({ i = 15 }: { i?: number }) {
  return (
    <section className="ls-card ls-reveal" style={stagger(i)} aria-labelledby="private-title">
      <h2 className="ls-label ls-pv-label" id="private-title">
        Private
      </h2>
      {lockedLinks.map((link) => (
        <div className="ls-pv" key={link.key}>
          <span className="ls-tile" aria-hidden="true">
            <Icon name={link.icon} size={18} />
          </span>
          <div className="ls-grow">
            <div className="ls-row-title">{link.label}</div>
            <div className="ls-row-line">{link.hint}</div>
          </div>
          <SheetTrigger
            sheet={{ name: "access", link: { key: link.key, label: link.label } }}
            className="ls-ask ls-press"
            ariaLabel={`Ask for access to ${link.label}`}
          >
            Ask <Icon name="lock" size={13} />
          </SheetTrigger>
        </div>
      ))}
      <p className="ls-row-line ls-pv-note">Some links are locked for privacy and safety. Feel free to ask me for access!</p>
    </section>
  );
}
