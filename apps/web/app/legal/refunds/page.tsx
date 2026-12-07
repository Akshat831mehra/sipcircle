import Link from 'next/link';
import type { Metadata } from 'next';
import { LegalList, LegalPage, LegalSection } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Cancellation and refund policy',
  description: 'How SipCircle memberships, cancellations, auto-renewal and refunds work in Jaipur.',
  alternates: { canonical: '/legal/refunds' },
};

export default function RefundsPage() {
  return (
    <LegalPage
      title="Cancellation & refunds"
      updated="24 November 2026"
      intro="We want the membership rules to be boring and clear. This policy explains cancelling, auto-renewal, unused credits and how refunds are handled. It is a pre-launch draft pending legal review."
    >
      <LegalSection title="1. Cancelling your membership">
        <LegalList
          items={[
            'You can cancel from the membership screen in the app at any time.',
            'Cancellation stops the next renewal. Your current paid cycle stays active until its expiry date, including any remaining credits.',
            'If you cancel mid-cycle, you keep access for the remainder of the cycle. We do not immediately switch off your credits.',
            'Auto-renewal is off by default. If you enabled it, turning it off before the renewal date prevents the next charge.',
          ]}
        />
      </LegalSection>

      <LegalSection title="2. Unused credits">
        <p>
          Credits are a time-limited membership benefit, not stored cash. Unused credits expire at the end of the
          cycle shown in your app and are not refundable, except where required by applicable law or where SipCircle
          has failed to provide the service. We show your expiry date and remaining credits clearly so there are no
          surprises.
        </p>
      </LegalSection>

      <LegalSection title="3. When we do refund">
        <LegalList
          items={[
            'Duplicate or erroneous charges: refunded in full to the original payment method.',
            'Payment captured but membership not activated: refunded or activated promptly once verified.',
            'A technical fault that prevents redemption for a sustained period and cannot be fixed: we may extend the cycle, restore credits or issue a proportionate refund.',
            'A material change or discontinuation of the service by SipCircle: a pro-rata refund for the unused portion, unless an equivalent alternative is agreed with you.',
            'Where a café leaves the network: your credits remain usable at other participating cafés. A café closure alone does not automatically trigger a cash refund.',
          ]}
        />
      </LegalSection>

      <LegalSection title="4. What is not refundable">
        <LegalList
          items={[
            'Credits already redeemed or used.',
            'Change of mind after the cycle has started, where credits remain available across the network.',
            'Failure to use credits before expiry where the expiry date was clearly displayed.',
            'Food, desserts, extra drinks or upgrades purchased directly from a café. Those transactions are between you and the café.',
          ]}
        />
      </LegalSection>

      <LegalSection title="5. Raising a refund request">
        <p>
          Write to <a href="mailto:hello@sipcircle.in" className="link-underline">hello@sipcircle.in</a> or use the{' '}
          <Link href="/contact" className="link-underline">contact form</Link> with your registered phone number, payment
          reference and a short description. We aim to acknowledge requests within two working days and decide within
          seven working days. Approved refunds are processed to the original payment method; banks and payment
          providers typically take a further 5–10 working days to reflect the amount.
        </p>
      </LegalSection>

      <LegalSection title="6. Failed payments and renewals">
        <p>
          If a renewal payment fails, no credits are granted and your membership will not renew. Any existing cycle is
          unaffected until its original expiry. You can pay again manually from the app. We never retry a payment
          silently after a failure.
        </p>
      </LegalSection>

      <LegalSection title="7. Your statutory rights">
        <p>
          Nothing in this policy limits rights you have under applicable Indian consumer protection law. If you believe
          a charge is unfair or a service was not delivered, contact us first so we can resolve it. You may also use
          the consumer grievance mechanisms available to you.
        </p>
      </LegalSection>

      <LegalSection title="8. Café partner settlements">
        <p>
          This page covers member refunds. Café partner payouts for confirmed redemptions are governed by the partner
          agreement and the settlement rules provided to partner cafés. If a member refund reverses a membership,
          credits are cancelled; payouts already settled for genuine redemptions are not clawed back in the ordinary
          course.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
