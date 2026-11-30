import { useEffect, useMemo, useState } from "react";
import { PetCard } from "@/components/game/PetCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { petStats } from "@/game/stats";
import { api } from "@/lib/api";
import { useCatalog } from "@/state/catalog";
import { usePets } from "@/state/pets";
import { useSession } from "@/state/session";
import { toast } from "@/state/toast";

const NO_TEAM: string[] = [];

/** Pick up to three pets for battle. Order = order they enter the fight. */
export function TeamEditor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pets = usePets((s) => s.pets);
  const species = useCatalog((s) => s.species);
  const team = useSession((s) => s.player?.team) ?? NO_TEAM;
  const setPlayer = useSession((s) => s.setPlayer);
  const [selected, setSelected] = useState<string[]>(team);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) setSelected(team);
  }, [open]);

  const sorted = useMemo(
    () =>
      [...(pets ?? [])].sort((a, b) => {
        const sa = species[a.species_id];
        const sb = species[b.species_id];
        return (sb ? petStats(sb, b.level, b.stage).power : 0) - (sa ? petStats(sa, a.level, a.stage).power : 0);
      }),
    [pets, species],
  );

  function toggle(id: string) {
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 3 ? cur : [...cur, id]));
  }

  async function save() {
    setBusy(true);
    try {
      setPlayer(await api.setTeam(selected));
      toast.success("Team saved");
      onClose();
    } catch (e) {
      toast.error("Couldn't save team", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit team" className="sm:max-w-3xl">
      <p className="text-sm text-muted">Choose up to three pets. The first one starts the battle.</p>
      <div className="sticky top-0 z-10 -mx-1 mt-4 grid grid-cols-3 gap-2 bg-panel/95 px-1 py-2 backdrop-blur">
        {[0, 1, 2].map((i) => {
          const pet = pets?.find((p) => p.id === selected[i]);
          return (
            <div key={i} className="flex h-14 items-center gap-2 rounded-xl border border-dashed border-line-strong px-3 text-sm">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-arcane/30 text-xs font-bold">{i + 1}</span>
              <span className="truncate text-muted">{pet ? (pet.nickname ?? species[pet.species_id]?.names[pet.stage - 1]) : "Empty"}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 grid max-h-[50dvh] grid-cols-3 gap-3 overflow-y-auto p-1 sm:grid-cols-4">
        {sorted.map((p) => (
          <PetCard key={p.id} pet={p} compact selected={selected.includes(p.id)} onClick={() => toggle(p.id)} />
        ))}
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={save} loading={busy} disabled={selected.length === 0}>
          Save team ({selected.length}/3)
        </Button>
      </div>
    </Modal>
  );
}
