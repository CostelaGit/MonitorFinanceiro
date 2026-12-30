import { Archive, ArchiveRestore, Pencil, Trash2 } from "lucide-react";
import {
  deleteAssetAction,
  deleteSnapshotAction,
  setAssetActiveAction,
  updateAssetAction,
  updateSnapshotAction,
} from "@/app/patrimonio/actions";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { iconButtonClass } from "@/components/ui/styles";
import { centsToInputValue, formatCentsToBRL } from "@/lib/currency";
import { formatDateBR } from "@/lib/date";
import {
  ASSET_CLASS_COLORS,
  ASSET_CLASS_LABELS,
  type AssetRecord,
  type AssetSnapshotRecord,
} from "@/lib/net-worth/types";
import { AssetForm } from "./asset-form";
import { SnapshotForm } from "./snapshot-form";

interface AssetListProps {
  assets: AssetRecord[];
  snapshots: AssetSnapshotRecord[];
  latestSnapshotByAsset: Record<string, AssetSnapshotRecord>;
}

export function AssetList({
  assets,
  snapshots,
  latestSnapshotByAsset,
}: AssetListProps) {
  if (assets.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Nenhum ativo cadastrado ainda. Crie seu primeiro ativo ou reserva ao
        lado.
      </p>
    );
  }

  const snapshotsByAsset = new Map<string, AssetSnapshotRecord[]>();
  for (const snap of snapshots) {
    const list = snapshotsByAsset.get(snap.asset_id) ?? [];
    list.push(snap);
    snapshotsByAsset.set(snap.asset_id, list);
  }

  return (
    <div className="space-y-4">
      {assets.map((asset) => {
        const latest = latestSnapshotByAsset[asset.id];
        const history = snapshotsByAsset.get(asset.id) ?? [];

        return (
          <article
            key={asset.id}
            className={`rounded-xl border border-slate-200 p-4 dark:border-slate-800 ${
              asset.is_active ? "" : "opacity-65"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: ASSET_CLASS_COLORS[asset.asset_class],
                    }}
                    aria-hidden="true"
                  />
                  <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                    {asset.name}
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {ASSET_CLASS_LABELS[asset.asset_class]}
                  </span>
                  {!asset.is_active && (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                      Arquivado
                    </span>
                  )}
                </div>
                {asset.notes && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {asset.notes}
                  </p>
                )}
                <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {latest
                    ? `${formatCentsToBRL(latest.balance_cents)} `
                    : "Sem saldo registrado"}
                  {latest && (
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      (em {formatDateBR(latest.recorded_on)})
                    </span>
                  )}
                </p>
              </div>

              <div className="flex shrink-0 items-center">
                <form
                  action={setAssetActiveAction.bind(
                    null,
                    asset.id,
                    !asset.is_active
                  )}
                >
                  <button
                    type="submit"
                    className={iconButtonClass}
                    aria-label={
                      asset.is_active ? "Arquivar ativo" : "Reativar ativo"
                    }
                    title={asset.is_active ? "Arquivar" : "Reativar"}
                  >
                    {asset.is_active ? (
                      <Archive className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </form>
                <form action={deleteAssetAction.bind(null, asset.id)}>
                  <ConfirmSubmitButton
                    message={`Excluir o ativo "${asset.name}" e todo o histórico de snapshots?`}
                    className={iconButtonClass}
                    ariaLabel={`Excluir ativo ${asset.name}`}
                    title="Excluir ativo"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </ConfirmSubmitButton>
                </form>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {history.length > 0 && (
                <details>
                  <summary className="cursor-pointer text-xs font-medium text-teal-700 hover:underline dark:text-teal-400">
                    Histórico de snapshots ({history.length})
                  </summary>
                  <ul className="mt-2 divide-y divide-slate-200 rounded-lg border border-slate-200 px-3 dark:divide-slate-800 dark:border-slate-800">
                    {history.map((snap) => (
                      <li key={snap.id} className="py-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-medium text-slate-700 dark:text-slate-200">
                              {formatDateBR(snap.recorded_on)}
                            </span>
                            {snap.contribution_cents > 0 && (
                              <span className="ml-2 text-emerald-700 dark:text-emerald-400">
                                (+{formatCentsToBRL(snap.contribution_cents)} aporte)
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                              {formatCentsToBRL(snap.balance_cents)}
                            </span>
                            <form
                              action={deleteSnapshotAction.bind(null, snap.id)}
                            >
                              <ConfirmSubmitButton
                                message="Excluir este snapshot?"
                                className={iconButtonClass}
                                ariaLabel="Excluir snapshot"
                                title="Excluir snapshot"
                              >
                                <Trash2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </ConfirmSubmitButton>
                            </form>
                          </div>
                        </div>
                        <details className="mt-1">
                          <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-teal-700 hover:underline dark:text-teal-400">
                            <Pencil className="h-3 w-3" aria-hidden="true" />{" "}
                            Editar snapshot
                          </summary>
                          <div className="mt-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                            <SnapshotForm
                              action={updateSnapshotAction.bind(null, snap.id)}
                              assets={assets}
                              lockAsset
                              idPrefix={`edit-snap-${snap.id}`}
                              submitLabel="Atualizar snapshot"
                              defaults={{
                                assetId: snap.asset_id,
                                recordedOn: snap.recorded_on,
                                balance: centsToInputValue(snap.balance_cents),
                                contribution: centsToInputValue(
                                  snap.contribution_cents
                                ),
                              }}
                            />
                          </div>
                        </details>
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              <details>
                <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-medium text-slate-600 hover:underline dark:text-slate-400">
                  <Pencil className="h-3 w-3" aria-hidden="true" /> Editar ativo
                </summary>
                <div className="mt-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <AssetForm
                    action={updateAssetAction.bind(null, asset.id)}
                    idPrefix={`edit-asset-${asset.id}`}
                    submitLabel="Salvar alterações"
                    defaults={{
                      name: asset.name,
                      assetClass: asset.asset_class,
                      notes: asset.notes ?? "",
                    }}
                  />
                </div>
              </details>
            </div>
          </article>
        );
      })}
    </div>
  );
}
