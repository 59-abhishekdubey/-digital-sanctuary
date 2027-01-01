import { useState } from 'react';
import { Phone, Plus, Trash2, ExternalLink } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { SanctuaryIcon } from '../components/ui/SanctuaryIcon';
import { CRISIS_RESOURCES } from '../data/crisisResources';
import { SAFETY_PRESET_CHIPS } from '../data/reflectionDeck';
import { useSanctuary } from '../hooks/useSanctuary';
import { createId } from '../utils/ids';

const SECTIONS = [
  {
    key: 'warningSigns',
    title: 'My Early Warning Signs',
    hint: 'Tap shifts that signal you could use extra care.',
  },
  {
    key: 'copingTools',
    title: 'Tools That Steady Me',
    hint: 'Tap gentle resets you can reach for right away.',
  },
  {
    key: 'safeSpaces',
    title: 'Safe Places & Comforting Spots',
    hint: 'Tap rooms or environments that feel calming.',
  },
  {
    key: 'reasonsToStay',
    title: 'Anchors That Matter To Me',
    hint: 'Tap small joys, people, or future moments worth holding onto.',
  },
];

export default function SafetyHubScreen() {
  const { state, updateSafetyPlan } = useSanctuary();
  const plan = state.safetyPlan;

  const [openCustomKey, setOpenCustomKey] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [showContactForm, setShowContactForm] = useState(false);
  const [contact, setContact] = useState({ name: '', relationship: '', phone: '' });

  const togglePreset = (key, label) => {
    const current = plan[key] || [];
    const exists = current.includes(label);
    const next = exists ? current.filter((item) => item !== label) : [...current, label];
    updateSafetyPlan({ [key]: next });
  };

  const addCustomItem = (key) => {
    const val = (drafts[key] || '').trim();
    if (!val) return;
    const current = plan[key] || [];
    if (!current.includes(val)) {
      updateSafetyPlan({ [key]: [...current, val] });
    }
    setDrafts((prev) => ({ ...prev, [key]: '' }));
    setOpenCustomKey(null);
  };

  const addContact = (event) => {
    event.preventDefault();
    if (!contact.name.trim()) return;
    const next = [
      ...(plan.trustedContacts || []),
      {
        id: createId('cnt'),
        name: contact.name.trim(),
        relationship: contact.relationship.trim(),
        phone: contact.phone.trim(),
      },
    ];
    updateSafetyPlan({ trustedContacts: next });
    setContact({ name: '', relationship: '', phone: '' });
    setShowContactForm(false);
  };

  const removeContact = (id) => {
    updateSafetyPlan({
      trustedContacts: (plan.trustedContacts || []).filter((c) => c.id !== id),
    });
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-sanctuary-text">
          Safe Harbor
        </h1>
        <p className="mt-1 text-sm text-sanctuary-muted">
          Tap preset chips to shape your personal safety plan with zero typing. Everything stays privately on this device.
        </p>
      </header>

      <div className="rounded-[20px] border border-sanctuary-crisis/35 bg-sanctuary-crisis/10 p-4 text-sm leading-relaxed text-sanctuary-text">
        <strong>Not a substitute for professional care:</strong> If you feel unsafe or in crisis, please connect directly with a trusted person or one of the free, confidential 24/7 helplines below.
      </div>

      {/* Verified Helplines */}
      <Card className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-sanctuary-text">
          24/7 Crisis & Mental Health Helplines
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {CRISIS_RESOURCES.map((item) => (
            <div
              key={`${item.region}-${item.name}`}
              className="flex flex-col justify-between gap-3 rounded-2xl surface-well p-4"
            >
              <div>
                <Badge tone={item.primary ? 'crisis' : 'neutral'}>{item.region}</Badge>
                <h3 className="mt-2 font-display text-base font-semibold text-sanctuary-text">
                  {item.name}
                </h3>
                <p className="mt-0.5 text-xs text-sanctuary-muted">{item.hours}</p>
                <p className="mt-1 text-xs leading-relaxed text-sanctuary-muted">
                  {item.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {item.tel && (
                  <a
                    href={item.tel}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-sanctuary-crisis px-3.5 py-1.5 text-xs font-semibold text-sanctuary-crisis-text hover:brightness-105"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Call {item.number}</span>
                  </a>
                )}
                {item.altTel && (
                  <a
                    href={item.altTel}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-sanctuary-surface px-3 py-1.5 text-xs font-medium text-sanctuary-text"
                  >
                    <span>Alt: {item.altNumber}</span>
                  </a>
                )}
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-sanctuary-surface px-3 py-1.5 text-xs font-medium text-sanctuary-text"
                  >
                    <span>Visit Directory</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tap-to-Select Safety Plan Chip Builder */}
      <div className="grid gap-4 md:grid-cols-2">
        {SECTIONS.map((sec) => {
          const selected = plan[sec.key] || [];
          const presets = SAFETY_PRESET_CHIPS[sec.key] || [];
          const customExtras = selected.filter((item) => !presets.includes(item));

          return (
            <Card key={sec.key} className="space-y-4">
              <div>
                <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold text-sanctuary-text">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sanctuary-accent-soft text-sanctuary-accent">
                    <SanctuaryIcon name={sec.key} className="h-4 w-4" />
                  </span>
                  <span>{sec.title}</span>
                </h2>
                <p className="mt-1 text-xs text-sanctuary-muted">{sec.hint}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {presets.map((chip) => {
                  const active = selected.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      aria-pressed={active}
                      onClick={() => togglePreset(sec.key, chip)}
                      className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                        active
                          ? 'bg-sanctuary-accent text-sanctuary-accent-text shadow-soft'
                          : 'surface-well text-sanctuary-text hover:bg-sanctuary-elevated'
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
                {customExtras.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    aria-pressed="true"
                    onClick={() => togglePreset(sec.key, chip)}
                    className="min-h-[38px] rounded-xl bg-sanctuary-accent-soft px-3 py-1.5 text-xs font-medium text-sanctuary-accent"
                  >
                    {chip} ×
                  </button>
                ))}
              </div>

              <div className="border-t border-sanctuary-border/60 pt-2.5">
                {openCustomKey !== sec.key ? (
                  <button
                    type="button"
                    onClick={() => setOpenCustomKey(sec.key)}
                    className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-sanctuary-accent underline underline-offset-4"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add custom label</span>
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <label htmlFor={`safety-${sec.key}`} className="sr-only">
                      {sec.title}
                    </label>
                    <input
                      id={`safety-${sec.key}`}
                      type="text"
                      value={drafts[sec.key] || ''}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [sec.key]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomItem(sec.key);
                        }
                      }}
                      placeholder="Short label..."
                      className="min-h-[38px] flex-1 rounded-xl surface-well px-3 text-xs text-sanctuary-text"
                    />
                    <Button
                      size="sm"
                      aria-label={`Add item to ${sec.title}`}
                      onClick={() => addCustomItem(sec.key)}
                    >
                      Add
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setOpenCustomKey(null)}>
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Trusted Contacts */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-sanctuary-text">
              Trusted Contacts
            </h2>
            <p className="text-xs text-sanctuary-muted">
              People you feel safe calling or texting. Appears inside the 1-tap crisis sheet too.
            </p>
          </div>
          {!showContactForm && (
            <Button size="sm" variant="secondary" onClick={() => setShowContactForm(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add contact</span>
            </Button>
          )}
        </div>

        {(plan.trustedContacts || []).length > 0 && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {plan.trustedContacts.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl surface-well px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-sanctuary-text">
                    {c.name}
                    {c.relationship && (
                      <span className="ml-1.5 text-xs font-normal text-sanctuary-muted">
                        ({c.relationship})
                      </span>
                    )}
                  </p>
                  {c.phone && (
                    <a
                      href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}
                      className="text-xs text-sanctuary-accent underline"
                    >
                      {c.phone}
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeContact(c.id)}
                  aria-label={`Remove contact ${c.name}`}
                  className="p-1.5 text-sanctuary-muted hover:text-sanctuary-crisis"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}

        {showContactForm && (
          <form onSubmit={addContact} className="grid gap-2 border-t border-sanctuary-border/60 pt-3 sm:grid-cols-4">
            <input
              type="text"
              aria-label="Contact name"
              value={contact.name}
              onChange={(e) => setContact((p) => ({ ...p, name: e.target.value }))}
              placeholder="Name"
              className="min-h-[42px] rounded-xl surface-well px-3 text-sm text-sanctuary-text"
            />
            <input
              type="text"
              aria-label="Relationship"
              value={contact.relationship}
              onChange={(e) => setContact((p) => ({ ...p, relationship: e.target.value }))}
              placeholder="Relationship"
              className="min-h-[42px] rounded-xl surface-well px-3 text-sm text-sanctuary-text"
            />
            <input
              type="tel"
              aria-label="Phone number"
              value={contact.phone}
              onChange={(e) => setContact((p) => ({ ...p, phone: e.target.value }))}
              placeholder="Phone number"
              className="min-h-[42px] rounded-xl surface-well px-3 text-sm text-sanctuary-text"
            />
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">Save</Button>
              <Button variant="ghost" onClick={() => setShowContactForm(false)}>Cancel</Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
