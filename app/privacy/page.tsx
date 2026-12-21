import LegalPage, { LegalSection } from "@/components/shared/legal-page"
import { CONTACT_EMAIL } from "@/data/contact"
import { getPageMetadata } from "@/lib/seo"
import Link from "next/link"

export const metadata = getPageMetadata("privacy")

// Keep this true: update it, and the date, whenever we store or share something new
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updatedOn="21 December 2026"
      intro={
        <>
          DropSpot helps you save places in Hyderabad on your own map. We keep
          only what we need to do that. We don&apos;t sell your data, show ads
          or track you on other websites. What you may and may not do on
          DropSpot is in our <Link href="/terms">terms</Link>.
        </>
      }
    >
      <LegalSection title="If you don't log in">
        <p>
          Your spots, the places you add, lists, favourite vibes, home and theme
          stay in your browser. We don&apos;t receive them.
        </p>
      </LegalSection>

      <LegalSection title="Notifications">
        <p>
          Notifications are off until you turn them on, with or without an
          account. We then keep the address your browser gives us for this
          device, the keys that let only your browser read our messages, and
          which kinds you want. If you&apos;re logged in, we also keep that the
          device is yours, so we can tell you about your own suggestions and
          feedback. Logging out removes that link.
        </p>
        <p>
          Food ideas go out a few times a week, with the same words for
          everyone. We don&apos;t use your spots or location to choose them.
        </p>
        <p>
          Turn them off in <Link href="/settings">Settings</Link>, or in your
          browser, and we delete the address. If you turn them off in your
          browser, we delete it the next time we try to send something.
        </p>
      </LegalSection>

      <LegalSection title="If you log in">
        <p>We keep:</p>
        <ul>
          <li>
            <strong>Your email address,</strong> to log you in.
          </li>
          <li>
            <strong>Your name and picture,</strong> from Google if you log in
            with it, or the ones you add yourself. Both are optional. They show
            on your profile, and our team sees your name with feedback and
            reviews you send.
          </li>
          <li>
            <strong>Your spots, lists and favourite vibes,</strong> so you can
            see them on every device. This includes anything you saved in this
            browser before logging in.
          </li>
          <li>
            <strong>Places you add,</strong> with their name, pin, and the link
            and note if you add them. Only you can see them, and they&apos;re
            deleted when you remove the spot.
          </li>
          <li>
            <strong>Places you suggest to DropSpot,</strong> if you choose to:
            the name, pin, area and link, but never your note. Our team sees
            them, not who sent them, and we email you if one is added. Once
            added, it&apos;s DropSpot&apos;s place, shown to everyone.
          </li>
          <li>
            <strong>Feedback you send,</strong> with its title, description,
            anything else you add and the browser you used. Everyone logged in
            sees your reports on the Feedback board, without your name. Our team
            sees your name, email and browser, to look into it and email you
            when it moves.
          </li>
          <li>
            <strong>Reviews you write,</strong> with your answer, the dishes you
            pick or type, your tip and the date. Everyone can read them, even
            without an account. They show your first name and, if you picked one
            of our pictures, that picture. Turn that off when you write it, and
            it says &quot;A DropSpot user&quot;. Never your email or Google
            photo. Our team sees your name and email, to deal with spam. We may
            share totals in our posts, such as how many people love a dish, but
            never who.
          </li>
          <li>
            <strong>Reviews you report,</strong> and the reason. We don&apos;t
            tell anyone who reported a review.
          </li>
          <li>
            <strong>Your email choices,</strong> such as whether to email you
            when a place you suggested is added or a report moves. Change them
            in Settings.
          </li>
          <li>
            <strong>Your home, if you set one,</strong> rounded to about 100 m
            so it doesn&apos;t pinpoint your door. We use it only to show how
            far places are from it.
          </li>
          <li>
            <strong>Login details,</strong> such as the time, your IP address,
            your browser type and, with Google, the key that confirms your
            login. We use these to keep your account secure.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Logging in with Google">
        <p>
          Google gives us your name, email address and profile photo. We use
          them only to log you in and show your profile. We never see your
          Google password, and we don&apos;t ask for your contacts, emails or
          files.
        </p>
      </LegalSection>

      <LegalSection title="Adding a spot">
        <p>
          When you search the map in &quot;Add a spot&quot;, the words you type
          go to our server, which asks Geoapify or, if it&apos;s busy,
          LocationIQ. They receive only those words, not who you are or where
          you are. Using &quot;Use my location&quot; there only moves the pin in
          your browser.
        </p>
      </LegalSection>

      <LegalSection title="Your location">
        <p>
          You can set your home on your profile. It&apos;s rounded to about 100
          m before it&apos;s saved, in your browser and, if you&apos;re logged
          in, in your account. Remove it there at any time.
        </p>
        <p>
          If you tap &quot;Use my location&quot; or &quot;Distances&quot;, your
          browser asks whether to share where you are. We use it only in your
          browser, to show how far places are. It isn&apos;t stored or sent to
          us, and it&apos;s forgotten when you close or refresh the page. If you
          tap &quot;Directions&quot;, Google Maps opens with your location as
          the starting point. The same goes for your home when distances are
          measured from it.
        </p>
      </LegalSection>

      <LegalSection title="Counting visits">
        <p>
          We count which pages and places people open, so we know what&apos;s
          useful. Our hosting company, Vercel, does this without cookies. For
          each view it records the page, the time, the website you came from,
          your rough location (such as your city) and your type of device and
          browser. To count one person&apos;s views together, it uses a code
          made from your visit, which it throws away after 24 hours.
        </p>
        <p>
          It isn&apos;t linked to your account, and we don&apos;t include what
          you search for or the places you add yourself.
        </p>
      </LegalSection>

      <LegalSection title="When something breaks">
        <p>
          If you see an error screen, your browser tells us the page, what went
          wrong and your browser&apos;s type and version, so we can fix it. It
          reaches our team by email. We don&apos;t add who you are, and we
          remove email addresses from the message.
        </p>
      </LegalSection>

      <LegalSection title="If you help run DropSpot">
        <p>
          If we invite you to our team, we keep your email address and role, and
          a record of when you were invited, changed role or removed. We also
          keep a history of every change you make to a place, with your account
          and the time, so changes can be checked and undone. We email you when
          your access changes, when a place you added goes live, and, for
          editors, when a new place needs checking. When you search for a
          place&apos;s position, the words you type are sent to OpenStreetMap.
          If you tap &quot;I&apos;m here now&quot; and save, where you&apos;re
          standing becomes the place&apos;s position, which everyone can see.
        </p>
      </LegalSection>

      <LegalSection title="Companies that help us run DropSpot">
        <ul>
          <li>
            <strong>Neon</strong> stores accounts and saved spots in Singapore,
            and handles logging in.
          </li>
          <li>
            <strong>Resend</strong> sends our emails, such as login codes, so it
            receives your email address and the email&apos;s content. It also
            delivers our error reports to our team.
          </li>
          <li>
            <strong>Google</strong> confirms who you are, if you log in with
            Google. It also opens when you tap &quot;Open in Google Maps&quot;.
          </li>
          <li>
            <strong>CARTO</strong> provides the map, so it receives your IP
            address and the area of the map you look at.
          </li>
          <li>
            <strong>Geoapify</strong> and <strong>LocationIQ</strong> search the
            map when you add a spot. They receive only the words you type.
          </li>
          <li>
            <strong>Your browser&apos;s maker,</strong> such as Google, Apple,
            Mozilla or Microsoft, delivers our notifications if you turn them
            on. The messages are encrypted, so it can&apos;t read them.
          </li>
          <li>
            <strong>Vercel</strong> hosts DropSpot, so it receives your IP
            address when you open it, as every website&apos;s host does. It also
            counts visits for us.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          We use cookies only to log you in and keep you logged in. We
          don&apos;t use advertising or tracking cookies.
        </p>
      </LegalSection>

      <LegalSection title="Deleting your data">
        <ul>
          <li>
            To remove your spots, the places you added and suggested, lists,
            favourite vibes and home, open{" "}
            <Link href="/settings">Settings</Link> and choose &quot;Clear my
            data&quot;. It keeps your feedback and reviews, which aren&apos;t
            part of your map.
          </li>
          <li>
            To delete one review, open the place, choose &quot;Edit&quot; on
            your review, then &quot;Delete my review&quot;.
          </li>
          <li>
            To get a copy of everything we keep, choose &quot;Download my
            data&quot; in Settings.
          </li>
          <li>
            To delete your whole account, choose &quot;Delete my account&quot;
            in Settings. It deletes your login and everything saved in it at
            once, including your feedback and reviews. Places you suggested that
            are already on DropSpot stay.
          </li>
          <li>
            To correct your data, email us from the address you log in with.
          </li>
          <li>Backups may keep deleted data for a short time.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Changes and questions">
        <p>
          If this policy changes, we&apos;ll update this page and the date at
          the top. For anything else, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="break-words">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  )
}
