interface SectionHeaderProps {
    title: string;
    subtitle?: string;
}

export function SectionHeader({ title, subtitle }: SectionHeaderProps) {
    return (
        <div className="px-5">
            <h2 className="text-xl font-bold">{title}</h2>
            {subtitle ? (
                <p className="mt-0.5 text-sm text-muted-foreground">
                    {subtitle}
                </p>
            ) : null}
        </div>
    );
}
