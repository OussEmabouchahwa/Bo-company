import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SERVICES, findOffer, type Service } from "./offers";
import { Invalid, text, type State } from "./parse";
import { requireAdmin } from "./session";

/**
 * Wraps every other action: session first, then the work, then fresh pages.
 * The work returns the message to show, or a page to open. A refused value becomes the message under the form.
 */
export function guarded(work: (fd: FormData) => Promise<string | { go: string } | void>) {
  return async (_: State, fd: FormData): Promise<State> => {
    await requireAdmin();
    let done;
    try {
      done = await work(fd);
    } catch (e) {
      if (e instanceof Invalid) return { error: e.message };
      throw e;
    }
    revalidatePath("/admin/(panel)", "layout");
    if (typeof done === "object") redirect(done.go);
    return { ok: done ?? "Enregistré" };
  };
}

/** "video:reel", or "creative:" for a made-to-measure job. */
export function readOffer(fd: FormData) {
  const [service, name = ""] = text(fd, "offer", 60).split(":");
  const row = findOffer(service, name);
  if (!SERVICES.includes(service as Service) || (name && !row)) throw new Invalid("Choisissez une formule de la liste.");
  return { service, name, price: row ? row.price * 100 : null };
}
