import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
    name: string;
    image?: string | null;
    className?: string;
}

export function UserAvatar({ name, image, className }: UserAvatarProps) {
    return (
        <Avatar className={cn("size-10", className)}>
            {image ? <AvatarImage src={image} alt={name} /> : null}
            <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
    );
}
