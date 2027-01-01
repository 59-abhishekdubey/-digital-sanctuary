import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { SanctuaryProvider } from './context/SanctuaryContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppShell } from './components/layout/AppShell';
import { useHashRoute } from './hooks/useHashRoute';
import { useSanctuary, useTheme } from './hooks/useSanctuary';
import HomeDashboard from './screens/HomeDashboard';
import RefugeScreen from './screens/RefugeScreen';
import CheckInScreen from './screens/CheckInScreen';
import CbtStudioScreen from './screens/CbtStudioScreen';
import JournalScreen from './screens/JournalScreen';
import InsightsScreen from './screens/InsightsScreen';
import CalmToolkitScreen from './screens/CalmToolkitScreen';
import CareGardenScreen from './screens/CareGardenScreen';
import SafetyHubScreen from './screens/SafetyHubScreen';
import SettingsVaultScreen from './screens/SettingsVaultScreen';
import VaultLockScreen from './screens/VaultLockScreen';

function SanctuaryRouter() {
  const { isLocked } = useSanctuary();
  const { prefersReducedMotion } = useTheme();
  const { route, navigate } = useHashRoute();

  let content;
  if (isLocked) {
    content = <VaultLockScreen />;
  } else if (route === 'refuge') {
    // Refuge Mode renders completely full-screen: zero nav chrome, zero Dewdrops, zero tracking.
    content = <RefugeScreen navigate={navigate} />;
  } else {
    let screen;
    switch (route) {
      case 'check-in':
        screen = <CheckInScreen navigate={navigate} />;
        break;
      case 'cbt':
        screen = <CbtStudioScreen navigate={navigate} />;
        break;
      case 'journal':
        screen = <JournalScreen navigate={navigate} />;
        break;
      case 'insights':
        screen = <InsightsScreen navigate={navigate} />;
        break;
      case 'calm':
        screen = <CalmToolkitScreen navigate={navigate} />;
        break;
      case 'care':
        screen = <CareGardenScreen navigate={navigate} />;
        break;
      case 'safety':
        screen = <SafetyHubScreen navigate={navigate} />;
        break;
      case 'settings':
        screen = <SettingsVaultScreen navigate={navigate} />;
        break;
      case 'home':
      default:
        screen = <HomeDashboard navigate={navigate} />;
        break;
    }

    content = (
      <AppShell route={route} navigate={navigate}>
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 320, damping: 30, mass: 0.85 }
            }
          >
            {screen}
          </motion.div>
        </AnimatePresence>
      </AppShell>
    );
  }

  return (
    <MotionConfig reducedMotion={prefersReducedMotion ? 'always' : 'user'}>
      {content}
    </MotionConfig>
  );
}

function App() {
  return (
    <SanctuaryProvider>
      <ThemeProvider>
        <SanctuaryRouter />
      </ThemeProvider>
    </SanctuaryProvider>
  );
}

export default App;
