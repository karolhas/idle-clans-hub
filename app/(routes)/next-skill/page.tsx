import NextSkill from "@/components/next-skill/NextSkill";
import PageHeader from "@/components/ui/PageHeader";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function NextSkillPage({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const sp = (await searchParams) ?? {};
  const rawPlayer = Array.isArray(sp.player) ? sp.player[0] : sp.player;
  const player = typeof rawPlayer === "string" ? rawPlayer : "";

  return (
    <>
      <PageHeader title="What's my next skill?">
        The skill closest to its next level, and what is missing for the next
        completionist cape.
      </PageHeader>
      <NextSkill initialPlayer={player} />
    </>
  );
}
