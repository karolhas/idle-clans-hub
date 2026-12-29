"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { IconType } from "react-icons";
import { FaShieldAlt, FaSkull, FaTimes } from "react-icons/fa";
import { useModalDismiss } from "@/hooks/useModalDismiss";
import type { Requirements } from "@/utils/bosses/bossData";

interface EncyclopediaWindowProps {
  icon: IconType;
  subtitle: string;
  /** Name shown when there is no saved data about the boss or raid. */
  name: string;
  data?: { name: string; displayName: string };
  onClose: () => void;
  children: ReactNode;
}

/** Frame shared by the boss and raid windows. */
export function EncyclopediaWindow({
  icon: Icon,
  subtitle,
  name,
  data,
  onClose,
  children,
}: EncyclopediaWindowProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  useModalDismiss(modalRef, onClose);

  useEffect(() => {
    document.body.classList.add("modal-open");
    return () => document.body.classList.remove("modal-open");
  }, []);

  const title = data?.displayName ?? name;

  return createPortal(
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center z-[9999] p-4 animate-in fade-in duration-200">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal={true}
        aria-label={title}
        className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col border-4 border-slate-700"
      >
        <div className="px-6 py-4 border-b-4 border-slate-700 flex justify-between items-center bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-teal-600/20 rounded-xl border border-teal-500/30">
              <Icon className="w-6 h-6 text-teal-400" />
            </div>
            {data && (
              <Image
                src={`/gameimages/${data.name}.png`}
                alt={title}
                width={48}
                height={48}
                className="rounded-lg border-2 border-teal-500/50 shadow-lg flex-shrink-0"
              />
            )}
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-teal-400 tracking-tight">
                {title}
              </h2>
              <p className="text-sm text-slate-300 font-medium flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                {subtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-teal-100 transition-all duration-200 p-2 rounded-xl hover:bg-teal-600/20 group border border-teal-500/20"
            aria-label="Close"
          >
            <FaTimes className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
        </div>

        <div className="wiki-content overflow-y-auto custom-scrollbar">
          {data ? (
            children
          ) : (
            <p className="p-6 text-center text-slate-300">
              There is no information about {name} yet.
            </p>
          )}
        </div>

        <div className="border-t border-slate-700 p-2 bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur">
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-4 w-full">
              <div className="h-px bg-gradient-to-r from-transparent via-teal-500 to-transparent flex-1"></div>
              <span className="text-teal-400 text-sm font-medium px-4">
                Data Source
              </span>
              <div className="h-px bg-gradient-to-r from-transparent via-teal-500 to-transparent flex-1"></div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <FaSkull className="w-5 h-5 text-teal-400" />
              <span className="text-slate-300 text-sm">Data from</span>
              <a
                href="https://idleclans.wiki/w/Main_Page"
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-400 hover:text-teal-300 text-sm underline transition-colors"
              >
                Idle Clans Wiki
              </a>
              <FaShieldAlt className="w-5 h-5 text-teal-400" />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface SectionProps {
  icon: IconType;
  title: string;
  children: ReactNode;
}

export function Section({ icon: Icon, title, children }: SectionProps) {
  return (
    <div className="wiki-section">
      <h3 className="text-lg font-semibold text-teal-400 mb-4 flex items-center gap-2">
        <Icon className="w-4 h-4" />
        {title}
      </h3>
      {children}
    </div>
  );
}

interface InfoRowProps {
  icon: IconType;
  iconColor: string;
  label: string;
  value: ReactNode;
}

export function InfoRow({ icon: Icon, iconColor, label, value }: InfoRowProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Icon className={`w-4 h-4 ${iconColor}`} />
        <span className="text-sm text-slate-300">{label}</span>
      </div>
      <span className="text-teal-400 font-bold text-sm">{value}</span>
    </div>
  );
}

/** "valleyOfGodsKills" becomes "valley Of Gods Kills"; styles make it uppercase. */
const getRequirementLabel = (key: string) => key.replace(/([A-Z])/g, " $1");

export function RequirementsSection({
  title,
  requirements,
}: {
  title: string;
  requirements?: Requirements;
}) {
  const modes = [
    { label: "Normal Mode", counts: Object.entries(requirements?.normal ?? {}) },
    { label: "Ironman Mode", counts: Object.entries(requirements?.ironman ?? {}) },
  ].filter(({ counts }) => counts.length > 0);

  if (modes.length === 0) return null;

  return (
    <Section icon={FaShieldAlt} title={title}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modes.map(({ label, counts }) => (
          <div key={label} className="bg-slate-800/50 rounded-lg p-3">
            <div className="requirement-label mb-3 text-center font-semibold">
              {label}
            </div>
            <div className="space-y-2">
              {counts.map(([key, count]) => (
                <div key={key} className="flex justify-between items-center py-1">
                  <span className="requirement-label">
                    {getRequirementLabel(key)}
                  </span>
                  <span className="requirement-value text-sm">
                    {count.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
