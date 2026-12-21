import LegalPage, { LegalSection } from "@/components/shared/legal-page"
import { CONTACT_EMAIL } from "@/data/contact"
import { getPageMetadata } from "@/lib/seo"
import Link from "next/link"

export const metadata = getPageMetadata("terms")

// Keep this short and plain. Change the date whenever the wording changes.
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updatedOn="21 December 2026"
      intro={
        <>
          These are the rules for using DropSpot. By using it, you agree to
          them. How we look after your data is in our{" "}
          <Link href="/privacy">privacy policy</Link>.
        </>
      }
    >
      <LegalSection title="What DropSpot is">
        <ul>
          <li>
            DropSpot is a free map of places in Hyderabad, where you can save
            spots, make lists and add places of your own.
          </li>
          <li>
            We may change, add or remove features, or stop DropSpot. If we stop
            it, we&apos;ll tell logged-in users first, so you can download your
            data.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Your account">
        <ul>
          <li>
            You don&apos;t need an account. If you make one, it&apos;s for you
            alone. Keep your email account safe, because it&apos;s how you log
            in.
          </li>
          <li>
            You must be 18 or older, or use DropSpot with a parent&apos;s or
            guardian&apos;s permission.
          </li>
          <li>
            You can delete your account at any time in{" "}
            <Link href="/settings">Settings</Link>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="What you send us">
        <p>
          This covers places you add, places you suggest to DropSpot, feedback
          and reviews.
        </p>
        <ul>
          <li>Only send what you&apos;re allowed to share.</li>
          <li>
            Don&apos;t send anything illegal, hateful, misleading or spam, and
            nothing personal about other people, such as their phone number or
            address.
          </li>
          <li>
            <strong>Feedback is seen by everyone logged in,</strong> without
            your name. Don&apos;t put personal details in it.
          </li>
          <li>
            What you send stays yours. You let us use your suggestions, feedback
            and reviews to run and improve DropSpot. We may also share totals
            from reviews, such as a place&apos;s favourite dish, in our posts,
            but never your name or words unless you agree.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Suggestions">
        <ul>
          <li>
            Our team checks every place you suggest. We may add it, change its
            details, or decide not to add it, and we don&apos;t always say why.
          </li>
          <li>
            Once a place is added, it&apos;s DropSpot&apos;s place, shown to
            everyone. It stays on DropSpot even if you delete your account.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Reviews">
        <ul>
          <li>
            <strong>Everyone can read reviews,</strong> even without an account.
            You choose whether yours shows your first name.
          </li>
          <li>
            Only review places you&apos;ve been to, and say what you really
            think. Don&apos;t review your own business or a competitor&apos;s,
            and don&apos;t take money or gifts for a review.
          </li>
          <li>
            We don&apos;t hide a review for being negative. We hide spam, abuse,
            personal details and reviews of the wrong place.
          </li>
          <li>
            Reviews are people&apos;s own opinions, not ours. Ones from our team
            say so, and don&apos;t count in the score.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Places and distances">
        <ul>
          <li>
            Opening hours, prices and details change. Check before you go. We
            aren&apos;t responsible for the places themselves, and listing a
            place doesn&apos;t mean we&apos;re linked to it.
          </li>
          <li>
            Distances are in a straight line, not the route you&apos;d take.
            Directions open in Google Maps, which has its own terms.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="What we may remove">
        <ul>
          <li>
            We may hide or remove anything that breaks these rules, such as
            feedback with personal details.
          </li>
          <li>If someone keeps breaking them, we may close their account.</li>
        </ul>
      </LegalSection>

      <LegalSection title="No guarantees">
        <p>
          We work to keep DropSpot correct and running, but we offer it as it
          is, without promises that it will always work or be right. As far as
          the law allows, we aren&apos;t responsible for losses from using it.
        </p>
      </LegalSection>

      <LegalSection title="Changes and questions">
        <p>
          If these terms change, we&apos;ll update this page and the date at the
          top. These terms follow the laws of India. For anything else, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="break-words">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  )
}
