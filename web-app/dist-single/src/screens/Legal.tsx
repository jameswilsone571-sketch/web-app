import { Screen, Scroll, TopBar } from '../components/Layout';

const DOCS = {
  terms: {
    title: 'Terms & Conditions',
    sections: [
      ['Who can use WEB', 'You must be 18 or over. One person, one account. Be yourself: no impersonation or fake profiles.'],
      ['Your content', 'You keep ownership of what you post. You give WEB permission to show it inside the app according to your visibility settings.'],
      ['Respect', 'No harassment, hate speech, discrimination, non-consensual sharing or commercial solicitation. Breaking the Community Guidelines can lead to removal.'],
      ['Subscriptions', 'WEB Plus is optional. Matching and messaging stay free. Prices shown in this prototype are placeholders and no payment is taken.'],
      ['Ending your account', 'You can delete your account at any time from Profile → Delete account.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      ['What we collect', 'Profile details you choose to add, activity such as likes and messages, and safety reports. In this prototype everything stays in your browser session and is cleared when the tab closes.'],
      ['Sensitive information', 'Gender, sexuality and similar details are special category data under UK GDPR. They are only shown if you choose, and can be edited or removed at any time.'],
      ['Photos behind the blur', 'Behind the Blur photos are only shared after both people agree to reveal.'],
      ['Instagram', 'Connect Your Web is optional. We never ask for your password and never access your account. You upload your own export and can delete it.'],
      ['Your rights', 'Access, correct, download or delete your data at any time. Contact: privacy@web.example (placeholder).'],
    ],
  },
  guidelines: {
    title: 'Community Guidelines',
    sections: [
      ['Consent comes first', 'Ask before you share, reveal, send or meet. “Not yet” is a complete answer.'],
      ['Every identity belongs', 'Trans women and non-binary people are part of this community. Misgendering and exclusionary comments are not tolerated.'],
      ['Keep it kind', 'No body shaming, femme or butch bashing, racism, ableism or biphobia.'],
      ['Be real', 'Use recent photos of yourself. No catfishing, scams or selling.'],
      ['Meet safely', 'First dates in public, tell a friend, sort your own travel, and leave whenever you want.'],
      ['Speak up', 'Report anything that worries you. Reports are private.'],
    ],
  },
} as const;

export function LegalContent({ doc }: { doc: keyof typeof DOCS }) {
  return (
    <div className="space-y-4 pb-4">
      <p className="rounded-2xl bg-peach-soft px-3 py-2 text-[12px] font-medium text-[#8a2b09]">Draft wording for the prototype — a solicitor should review before launch.</p>
      {DOCS[doc].sections.map(([h, body]) => (
        <section key={h}>
          <h3 className="text-[14px] font-bold">{h}</h3>
          <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{body}</p>
        </section>
      ))}
    </div>
  );
}

export function LegalScreen({ doc }: { doc: keyof typeof DOCS }) {
  return (
    <Screen>
      <TopBar title={DOCS[doc].title} />
      <Scroll className="px-5 pt-2 pb-8">
        <LegalContent doc={doc} />
      </Scroll>
    </Screen>
  );
}
