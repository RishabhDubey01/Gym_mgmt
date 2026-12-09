interface ModulePlaceholderProps {
  title: string
}

export function ModulePlaceholder({ title }: ModulePlaceholderProps) {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="max-w-prose text-sm text-muted-foreground">
        This module is part of the Gym Management System and will be
        implemented in an upcoming step.
      </p>
    </section>
  )
}
