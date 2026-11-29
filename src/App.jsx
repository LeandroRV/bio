import { useCallback, useMemo, useState } from 'react';
import { createGuestbook } from './guestbook.js';
import { AmbientBackground } from './components/AmbientBackground.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { Hero } from './components/Hero.jsx';
import { StackCard } from './components/StackCard.jsx';
import { Socials } from './components/Socials.jsx';
import { ContactCard } from './components/ContactCard.jsx';
import { ContactSheet } from './components/ContactSheet.jsx';
import { Guestbook } from './components/Guestbook.jsx';

export default function App({ store }) {
  const guestbook = useMemo(() => createGuestbook({ store }), [store]);
  const [contactOpen, setContactOpen] = useState(false);
  const closeContact = useCallback(() => setContactOpen(false), []);

  return (
    <>
      <AmbientBackground />
      <div className="mx-auto max-w-5xl px-4 pt-4 pb-16 sm:px-6 sm:pt-6">
        <header className="flex justify-end">
          <ThemeToggle />
        </header>
        <main
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-6"
          aria-label="Apresentação profissional de Leandro Ribeiro Vieira"
        >
          <Hero className="md:col-span-4" />
          <StackCard className="md:col-span-2" />
          <Socials store={store} className="md:col-span-4" />
          <ContactCard onOpen={() => setContactOpen(true)} className="md:col-span-2" />
          <Guestbook guestbook={guestbook} className="md:col-span-6" />
        </main>
      </div>
      <ContactSheet open={contactOpen} onClose={closeContact} store={store} />
    </>
  );
}
