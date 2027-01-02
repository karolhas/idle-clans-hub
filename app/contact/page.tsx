import type { Metadata } from "next";
import type { IconType } from "react-icons";
import { FaDiscord, FaGithub, FaRedditAlien } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { TbBug, TbBulb, TbDatabase } from "react-icons/tb";
import PageHeader from "@/components/ui/PageHeader";
import ToolLink from "@/components/ui/ToolLink";

const ICON_SIZE = 24;

export const metadata: Metadata = {
  title: "Contact | Idle Clans Hub",
  description:
    "Get in touch with the Idle Clans Hub team. Report bugs, suggest features, or ask questions via GitHub, Discord, X, or Reddit.",
};

const CHANNELS: {
  title: string;
  description: string;
  href: string;
  icon: IconType;
}[] =
  [
    {
      title: "GitHub",
      description: "karolhas",
      href: "https://github.com/karolhas/idle-clans-finder/issues",
      icon: FaGithub,
    },
    {
      title: "Discord",
      description: "hskdaking",
      href: "https://discord.com/users/hskdaking",
      icon: FaDiscord,
    },
    {
      title: "X / Twitter",
      description: "@hskdaking",
      href: "https://x.com/hskdaking",
      icon: FaXTwitter,
    },
    {
      title: "Reddit",
      description: "u/hskdaking",
      href: "https://www.reddit.com/user/hskdaking/",
      icon: FaRedditAlien,
    },
  ];

const REQUESTS: { title: string; description: string; icon: IconType }[] = [
  {
    title: "Something is broken",
    description:
      "Please describe the bug clearly: what you expected to happen, what actually happened, and steps to reproduce it. A screenshot helps. Use GitHub Issues for the fastest response.",
    icon: TbBug,
  },
  {
    title: "You have an idea",
    description:
      "We welcome feature suggestions. Please explain the problem the feature would solve and how it would benefit other users. Submit feature requests on GitHub Issues.",
    icon: TbBulb,
  },
  {
    title: "A number looks wrong",
    description:
      "All data on Idle Clans Hub is sourced from the publicly available Idle Clans API. If data appears incorrect, it may reflect a delay in the API. Persistent inaccuracies should be reported as bugs.",
    icon: TbDatabase,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact">
        Have a question, found a bug, or want to suggest a feature? Reach out
        through any of the channels below.
      </PageHeader>

      <div className="ic-tools">
        {CHANNELS.map(({ icon: Icon, ...channel }) => (
          <ToolLink
            key={channel.title}
            {...channel}
            picture={<Icon size={ICON_SIZE} />}
            isExternal
          />
        ))}
      </div>

      <section className="ic-panel">
        <h2 className="ic-h2">What to write</h2>
        <ul>
          {REQUESTS.map(({ title, description, icon: Icon }) => (
            <li key={title} className="ic-row !items-start !py-4">
              <Icon size={ICON_SIZE} className="text-accent-text" />
              <div className="max-w-[72ch]">
                <h3 className="ic-h3">{title}</h3>
                <p className="ic-soft">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
