const CONTACT = 'hamza_support@qonline.com'; // change to your own address

const pages: Record<string, [string, [string, string][]]> = {
  privacy: ['Privacy Policy', [
    ['Who we are', 'qonline is a demo virtual-queue website made as a university project. The hospitals, doctors and patients in it are fictional.'],
    ['What we collect', 'When you register we store your name, email, phone number, date of birth and a password. If you choose to, you can also add health details: sex, blood type, height, weight, allergies, conditions, medications, address and an emergency contact. We also store your queue reservations and the delay notices sent to you.'],
    ['Why we collect it', 'To run the service: to create your account, book your place in a queue, show your dashboard and warn you when an emergency delays your visit. Health details are also there so the hospital you book with can prepare for your visit.'],
    ['How it is protected', 'Passwords are stored hashed, and health details are encrypted in the database. The site should be used over HTTPS. This is a student project, so no security guarantee can be given.'],
    ['Who can see it', 'Staff of a hospital can see the name, phone, age, time, treatment and the health details you entered of people in that hospital’s queue, so they can prepare for the visit. They only see people who booked with their own hospital. Other patients never see your data. We do not sell your data or share it with anyone else.'],
    ['Cookies and storage', 'We keep your login token in your browser’s local storage so you stay logged in. We use no tracking or advertising cookies.'],
    ['Your rights', `You can edit your details on the “My health” page. To have your account and data deleted, or to ask what we hold about you, email ${CONTACT}.`],
    ['Please do not enter real health data', 'This site is a demonstration. Do not enter real medical information.'],
  ]],
  terms: ['Terms of Use', [
    ['About this site', 'qonline is a demonstration project. It is not a real medical service and is not connected to any real hospital.'],
    ['Not for emergencies', 'Do not use qonline in a real emergency. Call your local emergency number instead.'],
    ['Your account', 'Give correct information, keep your password private and do not use another person’s account. Staff accounts are for staff only.'],
    ['Acceptable use', 'Do not try to break, overload or misuse the site, and do not book queue places you do not intend to use.'],
    ['No warranty', 'The site is provided as it is. Queue times and delay estimates are only estimates. The author is not responsible for any loss caused by using it.'],
    ['Changes', 'These terms and the privacy policy may change. Continuing to use the site means you accept the current version.'],
    ['Contact', `Questions: ${CONTACT}.`],
  ]],
};

export default function Legal({ page }: { page: 'privacy' | 'terms' }) {
  const [title, sections] = pages[page];
  return (
    <article className="mx-auto max-w-2xl">
      <a href="#" className="text-teal-700 underline">← Back to qonline</a>
      <h2 className="!text-3xl">{title}</h2>
      <p className="text-sm text-slate-500">Last updated: {new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
      {sections.map(([heading, text]) => <section key={heading}>
        <h3 className="mt-6 font-bold">{heading}</h3>
        <p>{text}</p>
      </section>)}
    </article>
  );
}
