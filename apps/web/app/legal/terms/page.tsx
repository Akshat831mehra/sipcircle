import Link from 'next/link';
import type { Metadata } from 'next';
import { LegalList, LegalPage, LegalSection } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Terms of use',
  description: 'SipCircle membership and platform terms for members and café partners in Jaipur.',
  alternates: { canonical: '/legal/terms' },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updated="24 November 2026"
      intro="These terms govern the SipCircle membership platform in Jaipur. They are a pre-launch draft for product review and will be finalised, with appropriate legal review, before memberships or café payouts go live."
    >
      <LegalSection title="1. Who we are">
        <p>
          SipCircle (“SipCircle”, “we”, “us”) operates a multi-café coffee membership platform for Jaipur, Rajasthan.
          The platform includes a member app, this website, a planned café console, a redemption system and a
          central admin console.
        </p>
        <p>
          Our contact address for notices is hello@sipcircle.in. Our current service area is limited to Jaipur; plans
          for other cities are not part of these terms.
        </p>
      </LegalSection>

      <LegalSection title="2. Pre-launch and preview content">
        <p>
          This build is a preview environment. Café profiles, menus, reviews, ratings and member activity displayed on
          this website may be fictional seed data. A café is only a confirmed SipCircle partner when it is shown as
          verified inside the production app. Do not treat preview content as a representation that a particular café
          has signed an agreement with us.
        </p>
      </LegalSection>

      <LegalSection title="3. Eligibility and accounts">
        <LegalList
          items={[
            'You must be at least 18 years old and legally able to enter into a contract.',
            'Membership is for personal use. You may not resell credits, share an account for commercial redemption, or operate a redemption service for others.',
            'You must provide a valid Indian mobile number for OTP authentication and keep your profile information accurate.',
            'We may suspend or close accounts involved in fraud, abuse, duplicate redemption attempts or harassment of café staff.',
          ]}
        />
      </LegalSection>

      <LegalSection title="4. Memberships, credits and validity">
        <LegalList
          items={[
            'A membership is a one-time monthly payment for a defined number of coffee credits, shown before purchase.',
            'Credits are valid for the plan period displayed in the app (usually 30 days) and do not roll over.',
            'Credits are not cash, are not transferable, and cannot be exchanged for food, merchandise or cash.',
            'Plan prices, credit counts, validity periods and features may change for future cycles. The terms at the time of your purchase apply to that cycle.',
            'SipCircle does not promise unlimited coffee or guaranteed availability of any particular café or drink.',
          ]}
        />
      </LegalSection>

      <LegalSection title="5. Redemption">
        <LegalList
          items={[
            'A redemption is completed only when café staff scan a valid, unexpired, single-use QR generated in your app and our server confirms it.',
            'One credit is deducted for one eligible coffee, subject to the café’s membership menu and availability.',
            'QR codes expire quickly and are single-use. Screenshots, shared codes and second scans will be rejected.',
            'Café staff may ask to see the redemption confirmation and may refuse a redemption if the drink is unavailable or the membership is invalid.',
            'Food, desserts, extra drinks and premium upgrades are paid directly to the café and are not part of the credit.',
            'Credits cannot be applied retroactively to a purchase you already paid for.',
          ]}
        />
      </LegalSection>

      <LegalSection title="6. Payments and auto-renewal">
        <LegalList
          items={[
            'Payments are processed by Razorpay or another authorised payment provider. We never store raw card details.',
            'Auto-renewal is opt-in. It only activates if you explicitly turn it on, and you can turn it off before the next renewal.',
            'If a renewal fails, your membership will not activate and existing credits will continue until their stated expiry.',
            'Applicable taxes are included or shown at checkout as required by law.',
          ]}
        />
      </LegalSection>

      <LegalSection title="7. Cancellation and refunds">
        <p>
          You can cancel at any time. Cancellation stops future renewals; your current cycle remains usable until its
          expiry date. Refunds are governed by our{' '}
          <Link href="/legal/refunds" className="link-underline">Cancellation and refund policy</Link>.
        </p>
      </LegalSection>

      <LegalSection title="8. Cafés are independent businesses">
        <p>
          Participating cafés are independent businesses. They control their premises, opening hours, menu, service
          and food safety. SipCircle verifies documentation and menu eligibility but does not operate the cafés. Any
          issue with a drink, food, hygiene or service should be raised with café staff and with us so we can review
          the partnership.
        </p>
      </LegalSection>

      <LegalSection title="9. Café partner terms">
        <LegalList
          items={[
            'Partner cafés must provide accurate business, FSSAI and menu information and keep it updated.',
            'Cafés must honour confirmed redemptions for eligible drinks and follow the agreed redemption process.',
            'Cafés may not alter membership prices, credit counts or platform-controlled reimbursement rates.',
            'Café payouts are calculated per confirmed redemption at the rate agreed during onboarding, and are made available to partner cafés before payout.',
            'Suspected fraud, duplicate redemptions or staff misuse may lead to withholding of settlements and suspension, pending review.',
            'Cafés must not misrepresent SipCircle membership or collect member payments for credits.',
          ]}
        />
      </LegalSection>

      <LegalSection title="10. Acceptable use">
        <LegalList
          items={[
            'Do not attempt to reverse engineer, scrape, overload or circumvent the platform.',
            'Do not generate or share redemption codes except for a genuine visit and eligible drink.',
            'Do not use another person’s account or phone number without consent.',
            'Do not upload unlawful, misleading or infringing content.',
          ]}
        />
      </LegalSection>

      <LegalSection title="11. Liability and consumer rights">
        <p>
          Nothing in these terms limits rights available to you under applicable Indian consumer protection law. To
          the extent permitted by law, SipCircle is not liable for indirect or consequential loss arising from café
          services, and our aggregate liability for a membership claim is limited to the amount you paid for the cycle
          in question. We maintain processes for genuine service failures and failed redemptions.
        </p>
      </LegalSection>

      <LegalSection title="12. Changes, suspension and governing law">
        <p>
          We may update these terms as the product evolves and will provide notice of material changes. We may suspend
          the platform for maintenance or security reasons. These terms are governed by the laws of India, with courts
          in Jaipur, Rajasthan having jurisdiction, subject to applicable consumer forum rights.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
