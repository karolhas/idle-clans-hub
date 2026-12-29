//hooks
import Image from 'next/image';
import { useState } from 'react';
import { BossWindow } from '../modals/BossWindow';
import { RaidWindow } from '../modals/RaidWindow';

interface BossRowProps {
    name: string;
    kills: number;
    getBossColor: (kills: number) => string;
    formatBossName: (name: string) => string;
    isRaid?: boolean;
    isClanBoss?: boolean;
}

export function BossRow({
    name,
    kills,
    getBossColor,
    formatBossName,
    isRaid = false,
    isClanBoss = false,
}: BossRowProps) {
    const [isWindowOpen, setIsWindowOpen] = useState(false);
    const displayName = formatBossName(name);
    const unit = name === 'BloodmoonMassacre' ? 'wave' : 'kill';

    const closeWindow = () => setIsWindowOpen(false);

    return (
        <>
            <div 
                className="bg-white/5 rounded-lg p-2 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all duration-200 group cursor-pointer"
                onClick={() => setIsWindowOpen(true)}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Image
                                src={`/pvmstats/${name.toLowerCase().replace(/_/g, '')}.png`}
                                alt={displayName}
                                width={28}
                                height={28}
                                className="rounded-md border border-white/20 group-hover:scale-110 transition-transform duration-200"
                                priority
                            />
                        </div>
                        <div>
                            <span className="text-white font-medium text-xs group-hover:text-emerald-300 transition-colors">
                                {displayName}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <span className={`text-sm font-bold ${getBossColor(kills)}`}>
                            {kills.toLocaleString()}
                        </span>
                        <span className="text-xs text-gray-400">
                            {kills === 1 ? unit : `${unit}s`}
                        </span>
                    </div>
                </div>
            </div>

            {isWindowOpen && isRaid && (
                <RaidWindow name={displayName} onClose={closeWindow} />
            )}

            {isWindowOpen && !isRaid && (
                <BossWindow
                    name={displayName}
                    subtitle={isClanBoss ? 'Clan Boss Encyclopedia' : 'Boss Encyclopedia'}
                    onClose={closeWindow}
                />
            )}
        </>
    );
}
