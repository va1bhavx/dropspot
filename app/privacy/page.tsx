import { getPageMetadata } from "@/lib/seo"
import Link from "next/link"

const CONTACT_EMAIL = "hello.codethat@gmail.com"

export const metadata = getPageMetadata("privacy")

interface PrivacySectionProps {
  title: string
  children: React.ReactNode
}

function PrivacySection({ title, children }: PrivacySectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-medium">{title}</h2>
      {children}
    </section>
  )
}

// Keep this true: update it, and the date, whenever we store or share something new
export default function PrivacyPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-5 py-10 text-base leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
      <header className="flex flex-col gap-3">
        <Link href="/explore" className="self-start text-sm">
          Back to DropSpot
        </Link>
        <h1 className="text-2xl font-medium">Privacy policy</h1>
        <p className="text-sm text-muted-foreground">
          Last updated: 19 December 2026
        </p>
        <p>
          DropSpot helps you save places in Hyderabad on your own map. We keep
          only what we need to do that. We don&apos;t sell your data, show ads
          or track you on other websites.
        </p>
      </header>

      <PrivacySection title="If you don't log in">
        <p>
          Your spots, lists, favourite vibes, home and theme stay in your
          browser. We don&apos;t receive them.
        </p>
      </PrivacySection>

      <PrivacySection title="If you log in">
        <p>We keep:</p>
        <ul>
          <li>
            <strong>Your email address,</strong> to log you in.
          </li>
          <li>
            <strong>Your name and photo,</strong> if you log in with Google, to
            show on your profile.
          </li>
          <li>
            <strong>Your spots, lists and favourite vibes,</strong> so you can
            see them on every device. This includes anything you saved in this
            browser before logging in.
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
      </PrivacySection>

      <PrivacySection title="Logging in with Google">
        <p>
          Google gives us your name, email address and profile photo. We use
          them only to log you in and show your profile. We never see your
          Google password, and we don&apos;t ask for your contacts, emails or
          files.
        </p>
      </PrivacySection>

      <PrivacySection title="Links and screenshots">
        <p>
          &quot;Add a spot&quot; isn&apos;t finished yet. The links and
          screenshots you choose there stay on your device and aren&apos;t sent
          to us.
        </p>
      </PrivacySection>

      <PrivacySection title="Your location">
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
      </PrivacySection>

      <PrivacySection title="If you help run DropSpot">
        <p>
          If we invite you to our team, we keep your email address and role, and
          a record of when you were invited, changed role or removed. We also
          keep a history of every change you make to a place, with your account
          and the time, so changes can be checked and undone. We email you when
          your access changes, when a place you added goes live, and, for
          editors, when a new place needs checking. When you search for a
          place&apos;s position, the words you type are sent to OpenStreetMap.
        </p>
      </PrivacySection>

      <PrivacySection title="Companies that help us run DropSpot">
        <ul>
          <li>
            <strong>Neon</strong> stores accounts and saved spots in Singapore,
            and handles logging in.
          </li>
          <li>
            <strong>Resend</strong> sends our emails, such as login codes, so it
            receives your email address and the email&apos;s content.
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
            <strong>Our hosting company</strong> receives your IP address when
            you open DropSpot, as every website&apos;s host does.
          </li>
        </ul>
      </PrivacySection>

      <PrivacySection title="Cookies">
        <p>
          We use cookies only to log you in and keep you logged in. We
          don&apos;t use advertising or tracking cookies.
        </p>
      </PrivacySection>

      <PrivacySection title="Deleting your data">
        <ul>
          <li>
            To remove your spots, lists, favourite vibes and home, open{" "}
            <Link href="/profile">your profile</Link> and choose &quot;Clear my
            data&quot;.
          </li>
          <li>
            To delete your whole account, or get a copy or correction of your
            data, email us from the address you log in with.
          </li>
          <li>Backups may keep deleted data for a short time.</li>
        </ul>
      </PrivacySection>

      <PrivacySection title="Changes and questions">
        <p>
          If this policy changes, we&apos;ll update this page and the date at
          the top. For anything else, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="break-words">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </PrivacySection>
    </main>
  )
}
