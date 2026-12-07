import Link from 'next/link';
import type { Metadata } from 'next';
import { LegalList, LegalPage, LegalSection } from '@/components/legal';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How SipCircle handles member and café partner data in Jaipur.',
  alternates: { canonical: '/legal/privacy' },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="24 November 2026"
      intro="This policy explains what SipCircle collects, why we need it, who we share it with, and the choices you have. It is a pre-launch draft and will be finalised with legal review before launch."
    >
      <LegalSection title="1. Data we collect">
        <LegalList
          items={[
            'Account data: name, mobile number, optional email, profile photo and neighbourhood.',
            'Membership data: plan, credits, transaction history, redemption history and expiry dates.',
            'Payment data: payment status, amount, provider references and refunds. Card and UPI credentials are handled by the payment provider, never stored by us.',
            'Location data: approximate or precise location only if you grant permission, used to sort cafés by distance. You can use search without granting it.',
            'Café partner data: owner details, business documents, menu, bank settlement details and staff accounts.',
            'Usage and device data: app version, device type, log and security events needed to operate and protect the service.',
          ]}
        />
      </LegalSection>

      <LegalSection title="2. Why we use it">
        <LegalList
          items={[
            'To create and secure your account and verify your mobile number.',
            'To sell memberships, activate credits and process payments and refunds.',
            'To generate and validate single-use redemption codes and prevent duplicate or fraudulent redemptions.',
            'To show nearby cafés and relevant membership drinks.',
            'To calculate café settlements and provide partner reporting.',
            'To send transactional notifications (membership activation, redemption, low credits, expiry) and, with consent, launch or offer messages.',
            'To meet legal, tax and accounting obligations and to investigate abuse.',
          ]}
        />
      </LegalSection>

      <LegalSection title="3. Who can see what">
        <LegalList
          items={[
            'Café staff see the member name, the eligible drink, the redemption code and the café payout for a confirmed redemption. They do not get access to your payment history or other cafés’ data.',
            'Café owners see their own café’s redemptions, masked member contact details and their settlements. They cannot access another café’s financial data.',
            'SipCircle administrators access platform data for support, verification, fraud review, settlements and legal compliance, with audit logging.',
            'Payment providers process payment data under their own terms and applicable RBI requirements.',
            'We do not sell personal data or share it for third-party advertising.',
          ]}
        />
      </LegalSection>

      <LegalSection title="4. Service providers">
        <p>
          We use infrastructure and service providers for hosting, databases, notifications, mapping, file storage and
          payments. They process data on our instructions and under contractual confidentiality and security
          obligations. Where data is processed outside India, we take steps required by applicable law.
        </p>
      </LegalSection>

      <LegalSection title="5. Cookies and analytics">
        <p>
          This website uses only the cookies and storage needed for core functionality, security and basic aggregate
          measurement. We do not run third-party advertising trackers. If we add analytics or marketing tools later, we
          will update this policy and provide choices where required.
        </p>
      </LegalSection>

      <LegalSection title="6. Retention">
        <LegalList
          items={[
            'Account and membership records are retained while your account is active, and for the period required for tax, accounting and dispute resolution afterwards.',
            'Redemption and settlement records are retained to keep café payouts and audit trails accurate.',
            'OTP challenges expire quickly and are stored in hashed form.',
            'You may ask us to delete your account; we will delete or anonymise data that we are not legally required to keep.',
          ]}
        />
      </LegalSection>

      <LegalSection title="7. Security">
        <p>
          We use hashed OTPs and passwords, short-lived access tokens, role-based access control, server-side
          validation, rate limiting, signed payment webhooks, audit logs and atomic database transactions. Redemption
          codes are stored hashed and expire within minutes. No system is perfectly secure, but we design so that the
          mobile app can never directly modify credits.
        </p>
      </LegalSection>

      <LegalSection title="8. Your choices and rights">
        <LegalList
          items={[
            'Access and update your profile in the app or by contacting us.',
            'Withdraw location permission from your device settings at any time.',
            'Opt out of marketing messages while still receiving essential transactional messages.',
            'Request a copy, correction or deletion of your data, subject to legal retention requirements.',
            'Raise a grievance with our team at hello@sipcircle.in. We aim to acknowledge privacy requests within a reasonable period and resolve them within the timelines required by applicable law.',
          ]}
        />
      </LegalSection>

      <LegalSection title="9. Children">
        <p>
          SipCircle is not intended for anyone under 18. We do not knowingly collect data from children. If you believe
          a minor has created an account, contact us and we will investigate.
        </p>
      </LegalSection>

      <LegalSection title="10. Changes and contact">
        <p>
          We may update this policy as the product changes. Material updates will be notified in the app or by SMS
          where appropriate. For privacy questions, write to hello@sipcircle.in or use the{' '}
          <Link href="/contact" className="link-underline">contact form</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
