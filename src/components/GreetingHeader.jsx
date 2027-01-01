import { useMemo } from 'react';
import { getGreeting } from '../utils/date';

function GreetingHeader({ name }) {
  const greeting = useMemo(() => getGreeting(), []);

  return (
    <div className="text-left">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-sanctuary-text sm:text-4xl">
        {greeting} {name}
      </h1>
      <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-sanctuary-muted sm:text-base">
        A quiet corner that belongs solely to you. Wander slowly, tap what fits, and skip the rest.
      </p>
    </div>
  );
}

export default GreetingHeader;
