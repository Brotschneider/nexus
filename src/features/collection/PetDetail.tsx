import { Heart, Lock, Pencil, Trash2, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ElementBadge, RarityBadge, StageStars } from "@/components/game/Badges";
import { petName } from "@/components/game/PetCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { Amount } from "@/components/ui/Currency";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { PetArt } from "@/game/art/PetArt";
import { ELEMENTS, weakAgainst } from "@/game/elements";
import { MAX_LEVEL, petStats } from "@/game/stats";
import { api } from "@/lib/api";
import type { Ability, PlayerPet, Species } from "@/lib/types";
import { useCatalog } from "@/state/catalog";
import { usePets } from "@/state/pets";
import { useSession } from "@/state/session";
import { toast } from "@/state/toast";

const STAT_LABELS = [
  ["hp", "HP", "#34d399"],
  ["atk", "ATK", "#fb7185"],
  ["def", "DEF", "#60a5fa"],
  ["spd", "SPD", "#facc15"],
] as const;

export function AbilityRow({ ability, locked }: { ability: Ability; locked?: boolean }) {
  const e = ELEMENTS[ability.element];
  return (
    <li className={cn("rounded-xl border border-line bg-abyss/50 p-3.5", locked && "opacity-55")}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <e.icon className="size-4 shrink-0" style={{ color: e.color }} aria-hidden="true" />
          <p className="truncate font-semibold">{ability.name}</p>
          <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-faint">{ability.slot}</span>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-xs tabular-nums text-muted">
          {ability.power > 0 && <span>Power {ability.power}</span>}
          <span>{ability.cooldown > 0 ? `CD ${ability.cooldown}` : "No CD"}</span>
        </div>
      </div>
      <p className="mt-1.5 text-sm text-muted">{ability.description}</p>
      {locked && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-gold">
          <Lock className="size-3.5" /> Unlocks at evolution stage 2
        </p>
      )}
    </li>
  );
}

export function StatBars({ species, level, stage }: { species: Species; level: number; stage: number }) {
  const s = petStats(species, level, stage);
  const max = petStats(species, 50, 3);
  return (
    <div className="space-y-2.5">
      {STAT_LABELS.map(([key, label, color]) => (
        <div key={key} className="grid grid-cols-[2.5rem_1fr_3rem] items-center gap-3 text-sm">
          <span className="font-semibold text-faint">{label}</span>
          <div className="h-2 overflow-hidden rounded-full bg-white/5">
            <div className="h-full rounded-full" style={{ width: `${Math.max(6, (s[key] / max[key]) * 100)}%`, backgroundColor: color }} />
          </div>
          <span className="text-right font-semibold tabular-nums">{s[key]}</span>
        </div>
      ))}
      <p className="pt-1 text-right text-xs text-faint">
        Power <span className="font-semibold tabular-nums text-ink">{s.power}</span>
      </p>
    </div>
  );
}

export function PetDetail({ pet, onClose, inTeam }: { pet: PlayerPet | null; onClose: () => void; inTeam: boolean }) {
  const species = useCatalog((s) => (pet ? s.species[pet.species_id] : undefined));
  const abilities = useCatalog((s) => s.catalog?.abilities);
  const rarities = useCatalog((s) => s.catalog?.rarities);
  const updatePetLocal = usePets((s) => s.updatePet);
  const removePet = usePets((s) => s.removePet);
  const player = useSession((s) => s.player);
  const setPlayer = useSession((s) => s.setPlayer);
  const [renaming, setRenaming] = useState(false);
  const [nick, setNick] = useState("");
  const [confirmRelease, setConfirmRelease] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  if (!pet || !species || !abilities) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const e = ELEMENTS[species.element];
  const name = petName(pet, species.names);
  const essenceGain = (rarities?.find((r) => r.id === species.rarity)?.essence_value ?? 0) * pet.stage + Math.floor(pet.level / 2);
  const isAvatar = player?.profile.avatar_species === species.id;

  async function run<T>(key: string, fn: () => Promise<T>, after: (r: T) => void) {
    setBusy(key);
    try {
      after(await fn());
    } catch (err) {
      toast.error("Something went wrong", (err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  function saveNick(ev: FormEvent) {
    ev.preventDefault();
    void run("nick", () => api.updatePet(pet!.id, nick.trim() || null, null), (p) => {
      updatePetLocal(p);
      setRenaming(false);
    });
  }

  return (
    <Modal open={Boolean(pet)} onClose={onClose} className="sm:max-w-3xl" title={name}>
      <div className="grid gap-6 md:grid-cols-[minmax(0,15rem)_1fr]">
        <div>
          <div className="relative mx-auto aspect-square w-full max-w-60 rounded-2xl" style={{ background: `radial-gradient(circle at 50% 60%, ${e.color}38, transparent 70%)` }}>
            <PetArt species={species.id} element={species.element} stage={pet.stage} className="size-full animate-float" title={name} />
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <RarityBadge rarity={species.rarity} />
            <ElementBadge element={species.element} />
          </div>
          <div className="mt-3 text-center">
            <p className="text-sm text-muted">
              {pet.nickname ? `${species.names[pet.stage - 1]} · ` : ""}
              <span className="capitalize">{species.role}</span>
            </p>
            <div className="mt-1 flex items-center justify-center gap-2 text-sm">
              <StageStars stage={pet.stage} />
              <span className="tabular-nums text-faint">
                Lv {pet.level} / {MAX_LEVEL[pet.stage - 1]}
              </span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-1.5">
            {species.names.map((n, i) => (
              <div key={n} className={cn("rounded-xl border p-1 text-center", i + 1 === pet.stage ? "border-arcane/60 bg-arcane/10" : "border-line bg-abyss/40")}>
                <PetArt species={species.id} element={species.element} stage={i + 1} aura={false} silhouette={i + 1 > pet.stage} className="mx-auto size-14" />
                <p className="truncate text-[10px] text-faint">{i + 1 > pet.stage ? "???" : n}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <StatBars species={species} level={pet.level} stage={pet.stage} />
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="rounded-lg bg-success/10 px-2.5 py-1 text-success">
              Strong vs {ELEMENTS[e.strongVs].name}
            </span>
            <span className="rounded-lg bg-danger/10 px-2.5 py-1 text-danger">Weak vs {ELEMENTS[weakAgainst(species.element)].name}</span>
          </div>
          <ul className="space-y-2">
            {species.abilities.map((id, i) => abilities[id] && <AbilityRow key={id} ability={abilities[id]} locked={i === 2 && pet.stage < 2} />)}
          </ul>
          <p className="text-sm italic leading-relaxed text-faint">“{species.lore}”</p>

          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            <Button
              size="sm"
              variant="secondary"
              loading={busy === "fav"}
              icon={<Heart className={cn("size-4", pet.favorite && "fill-rose-400 text-rose-400")} />}
              onClick={() => run("fav", () => api.updatePet(pet.id, pet.nickname, !pet.favorite), updatePetLocal)}
            >
              {pet.favorite ? "Unfavourite" : "Favourite"}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon={<Pencil className="size-4" />}
              onClick={() => {
                setNick(pet.nickname ?? "");
                setRenaming(true);
              }}
            >
              Nickname
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={isAvatar}
              loading={busy === "avatar"}
              icon={<UserRound className="size-4" />}
              onClick={() => run("avatar", () => api.setAvatar(species.id), (s) => {
                setPlayer(s);
                toast.success("Avatar updated");
              })}
            >
              {isAvatar ? "Your avatar" : "Use as avatar"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-danger hover:text-danger"
              disabled={pet.favorite || inTeam}
              title={pet.favorite ? "Favourites can't be released" : inTeam ? "Remove it from your team first" : undefined}
              icon={<Trash2 className="size-4" />}
              onClick={() => setConfirmRelease(true)}
            >
              Release
            </Button>
          </div>
        </div>
      </div>

      <Modal open={renaming} onClose={() => setRenaming(false)} title="Nickname">
        <form onSubmit={saveNick} className="space-y-4">
          <Field label="Nickname" value={nick} maxLength={16} onChange={(ev) => setNick(ev.target.value)} hint="Leave empty to use the species name." autoFocus />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setRenaming(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy === "nick"}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={confirmRelease} onClose={() => setConfirmRelease(false)} title={`Release ${name}?`}>
        <p className="text-muted">
          {name} returns to the rift for good. You receive <Amount kind="essence" amount={essenceGain} className="text-ink" /> to power future evolutions.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmRelease(false)}>
            Keep it
          </Button>
          <Button
            variant="danger"
            loading={busy === "release"}
            onClick={() =>
              run("release", () => api.releasePet(pet.id), (r) => {
                setPlayer(r.state);
                removePet(pet.id);
                setConfirmRelease(false);
                onClose();
                toast.success(`${name} was released`, `+${r.essence} essence`);
              })
            }
          >
            Release
          </Button>
        </div>
      </Modal>
    </Modal>
  );
}
