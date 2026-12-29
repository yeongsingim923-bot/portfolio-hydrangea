import "../css/sections/Contact.css";
import { contactData } from "../data/contactData";
import type { Contact as ContactItem } from "../data/contactData";
import Footer from "../components/Footer";
import { asset } from "../data/asset";
import useStarted from "../hooks/UseStarted";

// 화살표 모양
const ICONS = {
    down: "M12 5v14M6 13l6 6 6-6",
    upRight: "M7 17L17 7M8 7h9v9",
    right: "M5 12h14M13 6l6 6-6 6",
};

/* 연락처 한 줄 */
function ContactRow({ label, text, href, icon, fileName }: ContactItem) {
    const content = (
        <>
            <span className="contact-label">{label}</span>
            <span className="contact-text">{text}</span>
            <span className="contact-arrow">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={ICONS[icon]} />
                </svg>
            </span>
        </>
    );

    if (!href) return <span className="contact-row is-disabled" aria-disabled="true">{content}</span>;

    return(
        <a
            className="contact-row"
            href={href}
            download={fileName}
            target={icon === "upRight" ? "_blank" : undefined}
            rel={icon === "upRight" ? "noreferrer" : undefined}
        >
            {content}
        </a>
    )
}

function Contact() {
    const { sectionRef, started } = useStarted();

    return(
        <section
            id="contact"
            ref={sectionRef}
            className={`section contact ${started ? "is-started" : ""}`}
        >
            <div className="inner contact-inner">
                <div className="contact-top">
                    <h2 className="contact-title">CONTACT</h2>
                    <p className="contact-thanks">Thank you for<br />scrolling this far.</p>
                </div>

                <ul className="contact-list">
                    {contactData.map((item) => (
                        <li key={item.label} className="contact-item">
                            <ContactRow {...item} />
                        </li>
                    ))}
                </ul>

                {/* 꽃 */}
                <img
                    className="contact-flowers"
                    src={asset("images/sections/contact/flowers.png")}
                    alt=""
                />
            </div>

            <Footer />
        </section>
    )
}

export default Contact
