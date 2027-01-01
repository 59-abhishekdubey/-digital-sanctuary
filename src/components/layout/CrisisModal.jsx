import { PhoneIcon, ArrowTopRightOnSquareIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { CRISIS_RESOURCES } from '../../data/crisisResources';
import { useSanctuary } from '../../hooks/useSanctuary';

export function CrisisModal({ open, onClose, onNavigateSafety }) {
  const { state } = useSanctuary();
  const contacts = state.safetyPlan?.trustedContacts || [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Need help right now?"
      subtitle="You do not have to carry a heavy moment alone. Free, confidential human support is available."
      size="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-sanctuary-crisis/30 bg-sanctuary-crisis/10 p-3.5 text-sm leading-relaxed text-sanctuary-text">
          <strong>Important:</strong> Digital Sanctuary is a self-help reflection tool, not a medical service or emergency responder. If you are in immediate danger, call your local emergency number (<strong>112</strong> in India, <strong>911</strong> in US/Canada, <strong>999</strong> in UK) or reach a crisis helpline below.
        </div>

        <div className="grid gap-3">
          {CRISIS_RESOURCES.map((item) => (
            <div
              key={`${item.region}-${item.name}`}
              className="flex flex-col justify-between gap-3 rounded-xl border border-sanctuary-border bg-sanctuary-elevated/50 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={item.primary ? 'crisis' : 'neutral'}>{item.region}</Badge>
                  <span className="font-semibold text-sanctuary-text">{item.name}</span>
                </div>
                <p className="mt-1 text-xs text-sanctuary-muted">{item.hours}</p>
                <p className="mt-1 text-sm text-sanctuary-muted">{item.description}</p>
              </div>
              <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                {item.tel && (
                  <a
                    href={item.tel}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-sanctuary-crisis px-3.5 py-2 text-sm font-semibold text-sanctuary-crisis-text hover:opacity-90"
                  >
                    <PhoneIcon className="h-4 w-4" />
                    <span>{item.number}</span>
                  </a>
                )}
                {item.altTel && (
                  <a
                    href={item.altTel}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-sanctuary-border bg-sanctuary-surface px-3 py-1.5 text-xs font-medium text-sanctuary-text hover:bg-sanctuary-elevated"
                  >
                    <PhoneIcon className="h-3.5 w-3.5" />
                    <span>{item.altNumber}</span>
                  </a>
                )}
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-sanctuary-border bg-sanctuary-surface px-3.5 py-2 text-sm font-medium text-sanctuary-text hover:bg-sanctuary-elevated"
                  >
                    <span>Open Directory</span>
                    <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {contacts.length > 0 && (
          <div className="rounded-xl border border-sanctuary-border bg-sanctuary-surface p-4">
            <h3 className="text-sm font-semibold text-sanctuary-text">Your trusted contacts</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-sanctuary-border bg-sanctuary-elevated px-3 py-2 text-sm"
                >
                  <span className="font-medium text-sanctuary-text">{contact.name}</span>
                  {contact.phone && (
                    <a
                      href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                      className="text-sanctuary-accent underline"
                    >
                      {contact.phone}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-sanctuary-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <Button
            variant="secondary"
            onClick={() => {
              onClose();
              onNavigateSafety?.();
            }}
          >
            <ShieldCheckIcon className="h-4 w-4" />
            <span>Open My Safety Plan</span>
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Return to Sanctuary
          </Button>
        </div>
      </div>
    </Modal>
  );
}
