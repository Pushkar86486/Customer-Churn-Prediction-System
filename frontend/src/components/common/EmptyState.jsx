import { Link } from "react-router-dom";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-stoneborder bg-linen px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-md border border-stoneborder bg-parchment text-mutedink">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="font-display text-base font-semibold text-olive">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-mutedink">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center rounded-md bg-oxide px-4 py-2 text-sm font-semibold text-linen hover:bg-oxide-hover"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
