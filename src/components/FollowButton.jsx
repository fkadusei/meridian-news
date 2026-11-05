import { Check, Plus } from 'lucide-react';

export default function FollowButton({ active = false, onToggle, label = 'Follow', compact = false, className = '' }) {
  return (
    <button
      type="button"
      className={`follow-button ${active ? 'is-following' : ''} ${compact ? 'is-compact' : ''} ${className}`}
      onClick={(event) => {
        event.stopPropagation();
        onToggle?.();
      }}
      aria-pressed={active}
      title={active ? `Unfollow ${label}` : `Follow ${label}`}
    >
      {active ? <Check size={11} /> : <Plus size={11} />}
      <span>{active ? 'Following' : compact ? 'Follow' : `Follow ${label}`}</span>
    </button>
  );
}
