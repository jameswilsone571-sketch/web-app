import { RotateCcw, LogOut } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useRef, type CSSProperties } from 'react';
import { LogoMark, Wordmark } from './components/Brand';
import { TabBar, ToastHost } from './components/Layout';
import { ConnectionOverlay, MatchOverlay, ReportSheet } from './components/overlays';
import { BlurDetailScreen, BlurTab } from './screens/Blur';
import { ChatScreen, InboxScreen } from './screens/Chat';
import { CommunityTab, EventScreen } from './screens/Community';
import { DailyScreen, PlayTogetherScreen, QuizScreen } from './screens/Compatibility';
import { ConnectionScreen } from './screens/Connection';
import { ConnectWebScreen } from './screens/ConnectWeb';
import { CreatorScreen } from './screens/Creators';
import { Discover } from './screens/Discover';
import { EditProfileScreen } from './screens/EditProfile';
import { GameScreen } from './screens/Games';
import { LegalScreen } from './screens/Legal';
import { Likes } from './screens/Likes';
import { LoreScreen } from './screens/Lore';
import { MemberScreen, ProfilePreview } from './screens/MemberProfile';
import { Onboarding, Welcome } from './screens/Onboarding';
import { OnRepeatScreen } from './screens/OnRepeat';
import { IdealScreen, PersonalityPreviewScreen, PersonalityScreen } from './screens/Personality';
import { PlusScreen } from './screens/Plus';
import { ProfileTab } from './screens/Profile';
import { SafetyScreen, VerifyScreen } from './screens/Safety';
import { SettingsScreen } from './screens/Settings';
import { AppProvider, useApp } from './store/app';
import { NavProvider, useNav, type Route } from './store/nav';

function RouteView({ route }: { route: Route }) {
  switch (route.name) {
    case 'member':
      return <MemberScreen id={route.id} />;
    case 'chat':
      return <ChatScreen chatKey={route.key} />;
    case 'inbox':
      return <InboxScreen />;
    case 'blurDetail':
      return <BlurDetailScreen id={route.id} />;
    case 'connection':
      return <ConnectionScreen id={route.id} />;
    case 'game':
      return <GameScreen id={route.id} game={route.game} />;
    case 'ideal':
      return <IdealScreen />;
    case 'personality':
      return <PersonalityScreen step={route.step} />;
    case 'personalityPreview':
      return <PersonalityPreviewScreen />;
    case 'lore':
      return <LoreScreen target={route.target} />;
    case 'onRepeat':
      return <OnRepeatScreen />;
    case 'editProfile':
      return <EditProfileScreen />;
    case 'profilePreview':
      return <ProfilePreview />;
    case 'event':
      return <EventScreen id={route.id} />;
    case 'creator':
      return <CreatorScreen id={route.id} />;
    case 'connectWeb':
      return <ConnectWebScreen />;
    case 'daily':
      return <DailyScreen />;
    case 'quiz':
      return <QuizScreen />;
    case 'playTogether':
      return <PlayTogetherScreen />;
    case 'plus':
      return <PlusScreen />;
    case 'settings':
      return <SettingsScreen section={route.section} />;
    case 'safety':
      return <SafetyScreen />;
    case 'legal':
      return <LegalScreen doc={route.doc} />;
    case 'verify':
      return <VerifyScreen />;
  }
}

/** Covered layers stay mounted (keeping scroll and drafts) but are hidden once the new screen has slid in. */
const layer = (covered: boolean): CSSProperties => ({ visibility: covered ? 'hidden' : 'visible', transition: covered ? 'visibility 0s linear 0.3s' : 'none' });

function TabView() {
  const { tab } = useNav();
  switch (tab) {
    case 'discover':
      return <Discover />;
    case 'likes':
      return <Likes />;
    case 'blur':
      return <BlurTab />;
    case 'community':
      return <CommunityTab />;
    case 'profile':
      return <ProfileTab />;
  }
}

function Phone() {
  const { state, setOverlay, openReport } = useApp();
  const nav = useNav();
  const covered = nav.stack.length > 0;

  // Leaving the signed-in app (log out, delete, new sign-up) clears anything stacked on top.
  const auth = useRef(state.auth);
  useEffect(() => {
    if (auth.current !== state.auth) {
      auth.current = state.auth;
      if (state.auth !== 'in') {
        nav.reset('discover');
        setOverlay(null);
        openReport(null);
      }
    }
  }, [state.auth, nav, setOverlay, openReport]);

  return (
    <div className="phone" data-theme={state.theme}>
      <div className="absolute inset-0 flex flex-col" inert={covered} style={layer(covered)}>
        {state.auth === 'out' ? (
          <Welcome />
        ) : state.auth === 'onboarding' ? (
          <Onboarding />
        ) : (
          <>
            <motion.main key={nav.tab} className="min-h-0 flex-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
              <TabView />
            </motion.main>
            <TabBar />
          </>
        )}
      </div>

      <AnimatePresence initial={false}>
        {nav.stack.map((entry, i) => {
          const under = i < nav.stack.length - 1;
          return (
            <motion.div key={entry.key} className="absolute inset-0 z-20" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', ease: [0.32, 0.72, 0, 1], duration: 0.28 }}>
              <div className="h-full bg-cream" inert={under} style={layer(under)}>
                <RouteView route={entry.route} />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      <MatchOverlay />
      <ConnectionOverlay />
      <ReportSheet />
      <ToastHost />
    </div>
  );
}

/** Wide screens only: a little context and shortcuts for testing the prototype. */
function Aside() {
  const { actions } = useApp();
  const nav = useNav();
  return (
    <aside className="hidden w-[280px] shrink-0 lg:block">
      <div className="flex items-center gap-2.5">
        <LogoMark size={40} />
        <Wordmark className="text-[36px] leading-none" />
      </div>
      <p className="mt-5 font-serif text-[30px] leading-[1.08]">
        More than a match. <em className="text-berry">A real connection.</em>
      </p>
      <p className="mt-4 text-[13.5px] leading-relaxed text-ink-2">
        <strong>Discover</strong> is standard dating. <strong>Behind the Blur</strong> is a separate, optional personality-first space. <strong>Community</strong> has events and Known Users.
      </p>
      <p className="mt-3 text-[12px] leading-relaxed text-mute">Interactive prototype · fictional people and events · data stays in this browser tab.</p>
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => {
            actions.logOut();
            nav.reset('discover');
          }}
          className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[12.5px] font-bold text-berry shadow-card"
        >
          <LogOut className="size-3.5 shrink-0" /> <span className="whitespace-nowrap">Welcome screen</span>
        </button>
        <button
          type="button"
          onClick={() => {
            actions.resetDemo();
            nav.reset('discover');
          }}
          className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[12.5px] font-bold text-berry shadow-card"
        >
          <RotateCcw className="size-3.5 shrink-0" /> <span className="whitespace-nowrap">Reset demo</span>
        </button>
      </div>
    </aside>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <NavProvider>
          <div className="stage-bg flex h-dvh items-center justify-center gap-16 overflow-clip">
            <Aside />
            <Phone />
          </div>
        </NavProvider>
      </AppProvider>
    </MotionConfig>
  );
}
