import {
  ChatCircle,
  Envelope,
  Link as LinkIcon,
  Phone,
  TelegramLogo,
} from "@phosphor-icons/react";
import type { ContactCardIcon } from "@/types";

interface ContactMethodIconProps {
  icon: ContactCardIcon;
  className?: string;
}

export function ContactMethodIcon({ icon, className }: ContactMethodIconProps) {
  switch (icon) {
    case "email":
      return <Envelope className={className} weight="fill" />;
    case "telegram":
      return <TelegramLogo className={className} weight="fill" />;
    case "phone":
      return <Phone className={className} weight="fill" />;
    case "max":
      return <ChatCircle className={className} weight="fill" />;
    case "link":
    default:
      return <LinkIcon className={className} weight="bold" />;
  }
}
